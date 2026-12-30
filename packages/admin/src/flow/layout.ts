export interface LayoutEdge {
  from: string;
  to: string;
}

export interface Placed {
  /** Step along the flow (column when horizontal) */
  rank: number;
  /** Position among the nodes of the same rank */
  order: number;
}

/**
 * Layered layout: a node sits one rank after its furthest predecessor (longest path), and nodes in a
 * rank are ordered by the average position of their predecessors to cut down crossings.
 * Edges that close a cycle are left out of the ranking, so a loop back does not push nodes forever.
 */
export function layout(ids: readonly string[], edges: readonly LayoutEdge[]) {
  const known = new Set(ids);
  const valid = edges.filter((e) => known.has(e.from) && known.has(e.to) && e.from !== e.to);

  // 깊이 우선으로 돌며 되돌아가는 선(순환)을 찾는다
  const out = new Map(ids.map((id) => [id, [] as string[]]));
  for (const e of valid) out.get(e.from)?.push(e.to);
  const state = new Map<string, 1 | 2>();
  const back = new Set<string>();
  const visit = (id: string) => {
    state.set(id, 1);
    for (const next of out.get(id) ?? []) {
      if (state.get(next) === 1) back.add(`${id}→${next}`);
      else if (!state.has(next)) visit(next);
    }
    state.set(id, 2);
  };
  for (const id of ids) if (!state.has(id)) visit(id);
  const forward = valid.filter((e) => !back.has(`${e.from}→${e.to}`));

  // 가장 긴 경로로 rank — 위상 순서대로
  const incoming = new Map(ids.map((id) => [id, [] as string[]]));
  for (const e of forward) incoming.get(e.to)?.push(e.from);
  const rank = new Map<string, number>();
  const rankOf = (id: string): number => {
    const done = rank.get(id);
    if (done !== undefined) return done;
    const value = Math.max(-1, ...(incoming.get(id) ?? []).map(rankOf)) + 1;
    rank.set(id, value);
    return value;
  };
  for (const id of ids) rankOf(id);

  const ranks: string[][] = [];
  for (const id of ids) (ranks[rank.get(id) ?? 0] ??= []).push(id);

  const order = new Map<string, number>();
  for (const column of ranks) {
    if (!column) continue;
    // 앞 rank 에서의 평균 위치로 정렬 (같으면 입력 순서)
    const weight = (id: string) => {
      const prev = (incoming.get(id) ?? []).map((p) => order.get(p) ?? 0);
      return prev.length ? prev.reduce((a, b) => a + b, 0) / prev.length : Number.POSITIVE_INFINITY;
    };
    const sorted = column
      .map((id, i) => ({ id, i, w: weight(id) }))
      .toSorted((a, b) => (a.w === b.w ? a.i - b.i : a.w - b.w));
    sorted.forEach(({ id }, i) => order.set(id, i));
  }

  const placed = new Map<string, Placed>(
    ids.map((id) => [id, { rank: rank.get(id) ?? 0, order: order.get(id) ?? 0 }]),
  );
  return {
    placed,
    ranks: ranks.length,
    breadth: Math.max(1, ...ranks.map((column) => column?.length ?? 0)),
    back,
  };
}
