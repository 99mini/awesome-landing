import {
  useId,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type KeyboardEvent,
  type ReactNode,
} from "react";
import { cx } from "../lib/cx";
import { useOverflows } from "../lib/use-overflows";
import * as hidden from "../lib/visually-hidden.css";
import * as css from "./flow.css";
import { layout } from "./layout";

export type FlowStatus = "done" | "active" | "pending" | "blocked" | "skipped";

export interface FlowNode {
  id: string;
  label: string;
  /** One line under the label, such as the owner or a date */
  description?: string;
  /** Shown as text and as `data-status`; one of the built-in states or your own (name it in `labels.status`) */
  status?: FlowStatus | (string & {});
}

export interface FlowEdge {
  from: string;
  to: string;
  /** Short text on the edge, such as a condition */
  label?: string;
}

export interface FlowViewLabels {
  /** Status text by status; give only the ones to change or add */
  status: Partial<Record<FlowStatus | (string & {}), string>>;
  /** Read after a node, naming the nodes it leads to */
  leadsTo: (labels: string[]) => string;
  /** Read for a node with no outgoing edge */
  end: string;
}

const LABELS: FlowViewLabels = {
  status: {
    done: "Done",
    active: "In progress",
    pending: "Not started",
    blocked: "Blocked",
    skipped: "Skipped",
  },
  leadsTo: (labels) => `Leads to ${labels.join(", ")}`,
  end: "End of flow",
};

export interface FlowViewProps<Node extends FlowNode = FlowNode> {
  /** Accessible name of the flow */
  label: string;
  nodes: readonly Node[];
  edges: readonly FlowEdge[];
  /** Which way the flow runs ("horizontal") */
  direction?: "horizontal" | "vertical";
  /** Makes nodes buttons; arrow keys then move along the edges */
  onNodeSelect?: (node: Node) => void;
  /** Id of the selected node (`aria-pressed`) */
  selectedNode?: string;
  /** @deprecated Use `selectedNode`, the pair of `onNodeSelect`. Removed in 1.0 */
  selected?: string;
  /** Content of a node (label, description and status by default) */
  renderNode?: (node: Node, status: string | undefined) => ReactNode;
  /** Node width in px (176) */
  nodeWidth?: number;
  /** Node height in px (64) */
  nodeHeight?: number;
  /** Text the flow writes itself, including the status names. Pass them to translate */
  labels?: Partial<FlowViewLabels>;
  className?: string;
  nodeClassName?: string;
}

const GAP_RANK = 56;
const GAP_ORDER = 20;
const PAD = 8;
/** Room for edges that loop back, around the nodes */
const LANE = 24;

/**
 * A read-only view of a process: nodes laid out in steps with arrows between them, such as an approval
 * flow or a pipeline. Each node says its status in words and which nodes it leads to, so the flow can be
 * followed without seeing the lines. With `onNodeSelect`, nodes are buttons and the arrow keys follow
 * the edges (along the flow) and move between the nodes of one step (across it).
 */
export function FlowView<Node extends FlowNode = FlowNode>({
  label,
  nodes,
  edges,
  direction = "horizontal",
  onNodeSelect,
  selectedNode,
  selected: oldSelectedNode,
  renderNode,
  nodeWidth = 176,
  nodeHeight = 64,
  labels: labelOverrides,
  className,
  nodeClassName,
}: FlowViewProps<Node>) {
  const selected = selectedNode ?? oldSelectedNode;
  const labels = {
    ...LABELS,
    ...labelOverrides,
    status: { ...LABELS.status, ...labelOverrides?.status },
  };
  const markerId = `${useId()}-arrow`;
  const horizontal = direction === "horizontal";
  const scrollerRef = useRef<HTMLDivElement>(null);
  const scrollable = useOverflows(scrollerRef);
  const listRef = useRef<HTMLUListElement>(null);

  const ids = useMemo(() => nodes.map((n) => n.id), [nodes]);
  const { placed, ranks, breadth, back } = useMemo(() => layout(ids, edges), [ids, edges]);
  const byId = new Map(nodes.map((n) => [n.id, n]));
  const counts: number[] = [];
  for (const p of placed.values()) counts[p.rank] = (counts[p.rank] ?? 0) + 1;

  // rank 는 흐름 방향, order 는 그 가로축. 한 rank 의 노드들은 가운데로 모은다
  const along = horizontal ? nodeWidth : nodeHeight;
  const across = horizontal ? nodeHeight : nodeWidth;
  // 되돌아가는 선이 있으면 흐름 앞뒤와 바깥쪽에 통로를 둔다
  const lead = back.size > 0 ? LANE : 0;
  const position = (id: string) => {
    const p = placed.get(id) ?? { rank: 0, order: 0 };
    const offset = ((breadth - (counts[p.rank] ?? 1)) * (across + GAP_ORDER)) / 2;
    const a = PAD + lead + p.rank * (along + GAP_RANK);
    const b = PAD + offset + p.order * (across + GAP_ORDER);
    return horizontal ? { x: a, y: b } : { x: b, y: a };
  };
  const size = {
    along: PAD * 2 + lead * 2 + ranks * along + Math.max(0, ranks - 1) * GAP_RANK,
    across: PAD * 2 + breadth * across + Math.max(0, breadth - 1) * GAP_ORDER,
  };
  const width = horizontal ? size.along : size.across;
  // 되돌아가는 선이 노드 아래(옆)로 돌아 나갈 자리
  const height = (horizontal ? size.across : size.along) + (horizontal ? lead : 0);
  const fullWidth = width + (horizontal ? 0 : lead);

  const sorted = nodes.toSorted((a, b) => {
    const pa = placed.get(a.id);
    const pb = placed.get(b.id);
    return (pa?.rank ?? 0) - (pb?.rank ?? 0) || (pa?.order ?? 0) - (pb?.order ?? 0);
  });

  const next = (id: string) =>
    edges
      .filter((e) => e.from === id && byId.has(e.to))
      .map((e) => e.to)
      .toSorted((a, b) => (placed.get(a)?.order ?? 0) - (placed.get(b)?.order ?? 0));
  const previous = (id: string) =>
    edges
      .filter((e) => e.to === id && byId.has(e.from))
      .map((e) => e.from)
      .toSorted((a, b) => (placed.get(a)?.order ?? 0) - (placed.get(b)?.order ?? 0));

  // 버튼일 때 Tab 으로 들어오는 노드 하나 (roving tabindex)
  const [cursor, setCursor] = useState<string | undefined>();
  const stop = cursor && byId.has(cursor) ? cursor : (selected ?? sorted[0]?.id);
  const focusNext = useRef<string | null>(null);
  useLayoutEffect(() => {
    const id = focusNext.current;
    if (!id) return;
    focusNext.current = null;
    listRef.current?.querySelector<HTMLElement>(`[data-node="${CSS.escape(id)}"]`)?.focus();
  });

  const onKeyDown = (event: KeyboardEvent<HTMLUListElement>) => {
    const id = (event.target as HTMLElement).dataset.node;
    if (!id || !onNodeSelect) return;
    const p = placed.get(id);
    const sameRank = sorted.filter((n) => placed.get(n.id)?.rank === p?.rank).map((n) => n.id);
    const at = sameRank.indexOf(id);
    const [forward, backward, after, before] = horizontal
      ? ["ArrowRight", "ArrowLeft", "ArrowDown", "ArrowUp"]
      : ["ArrowDown", "ArrowUp", "ArrowRight", "ArrowLeft"];
    const moves: Record<string, string | undefined> = {
      [forward]: next(id)[0],
      [backward]: previous(id)[0],
      [after]: sameRank[at + 1],
      [before]: sameRank[at - 1],
      Home: sorted[0]?.id,
      End: sorted.at(-1)?.id,
    };
    if (!(event.key in moves)) return;
    event.preventDefault();
    const target = moves[event.key];
    if (!target) return;
    setCursor(target);
    focusNext.current = target;
  };

  const edgePath = (from: string, to: string) => {
    const a = position(from);
    const b = position(to);
    if (back.has(`${from}→${to}`)) {
      // 되돌아가는 선: 뒤쪽 틈으로 나와 바깥 통로를 따라가 앞쪽 틈에서 들어간다 — 노드를 가로지르지 않는다
      const gap = LANE / 2;
      if (horizontal) {
        const lane = height - PAD - gap;
        const [sx, sy, tx, ty] = [a.x + nodeWidth, a.y + nodeHeight / 2, b.x, b.y + nodeHeight / 2];
        return `M${sx},${sy}H${sx + gap}V${lane}H${tx - gap}V${ty}H${tx}`;
      }
      const lane = fullWidth - PAD - gap;
      const [sx, sy, tx, ty] = [a.x + nodeWidth / 2, a.y + nodeHeight, b.x + nodeWidth / 2, b.y];
      return `M${sx},${sy}V${sy + gap}H${lane}V${ty - gap}H${tx}V${ty}`;
    }
    if (horizontal) {
      const [x1, y1, x2, y2] = [a.x + nodeWidth, a.y + nodeHeight / 2, b.x, b.y + nodeHeight / 2];
      const c = (x2 - x1) / 2;
      return `M${x1},${y1}C${x1 + c},${y1} ${x2 - c},${y2} ${x2},${y2}`;
    }
    const [x1, y1, x2, y2] = [a.x + nodeWidth / 2, a.y + nodeHeight, b.x + nodeWidth / 2, b.y];
    const c = (y2 - y1) / 2;
    return `M${x1},${y1}C${x1},${y1 + c} ${x2},${y2 - c} ${x2},${y2}`;
  };

  const midpoint = (from: string, to: string) => {
    const a = position(from);
    const b = position(to);
    if (back.has(`${from}→${to}`)) {
      return horizontal
        ? { x: (a.x + b.x + nodeWidth) / 2, y: height - PAD - LANE / 2 }
        : { x: fullWidth - PAD - LANE / 2, y: (a.y + b.y + nodeHeight) / 2 };
    }
    return horizontal
      ? { x: (a.x + nodeWidth + b.x) / 2, y: (a.y + b.y + nodeHeight) / 2 }
      : { x: (a.x + b.x + nodeWidth) / 2, y: (a.y + nodeHeight + b.y) / 2 };
  };

  return (
    // 넘칠 때만 Tab 으로 들어와 화살표로 스크롤할 수 있게 (노드가 버튼이 아니면 안에 포커스할 것이 없다)
    <div
      ref={scrollerRef}
      tabIndex={scrollable ? 0 : undefined}
      role={scrollable ? "region" : undefined}
      aria-label={scrollable ? label : undefined}
      className={cx(css.scroller, className)}
    >
      <div className={css.canvas} style={{ width: fullWidth, height }}>
        <svg aria-hidden="true" width={fullWidth} height={height} className={css.svg}>
          <defs>
            <marker
              id={markerId}
              viewBox="0 0 8 8"
              refX={8}
              refY={4}
              markerWidth={8}
              markerHeight={8}
              orient="auto-start-reverse"
            >
              <path d="M0,0L8,4L0,8Z" fill="currentColor" />
            </marker>
          </defs>
          {edges
            .filter((e) => byId.has(e.from) && byId.has(e.to) && e.from !== e.to)
            .map((e) => (
              <path
                key={`${e.from}→${e.to}`}
                d={edgePath(e.from, e.to)}
                data-status={byId.get(e.from)?.status}
                data-back={back.has(`${e.from}→${e.to}`) || undefined}
                className={css.edge}
                markerEnd={`url(#${markerId})`}
              />
            ))}
          {edges
            .filter((e) => e.label && byId.has(e.from) && byId.has(e.to))
            .map((e) => {
              const m = midpoint(e.from, e.to);
              return (
                <text
                  key={`${e.from}→${e.to}`}
                  x={m.x}
                  y={m.y}
                  textAnchor="middle"
                  dominantBaseline="middle"
                  className={css.edgeLabel}
                >
                  {e.label}
                </text>
              );
            })}
        </svg>
        {/* 노드는 흐름 순서대로 읽힌다 — 선이 보이지 않아도 어디로 이어지는지 말한다 */}
        {/* oxlint-disable-next-line jsx-a11y/no-noninteractive-element-interactions -- 노드 버튼들의 화살표 키를 목록이 한곳에서 받는다 */}
        <ul ref={listRef} aria-label={label} className={css.list} onKeyDown={onKeyDown}>
          {sorted.map((node) => {
            const p = position(node.id);
            const status = node.status ? (labels.status[node.status] ?? node.status) : undefined;
            const targets = next(node.id).map((id) => byId.get(id)?.label ?? id);
            const content = (
              <>
                {renderNode ? (
                  renderNode(node, status)
                ) : (
                  <>
                    <span className={css.nodeLabel}>{node.label}</span>
                    {node.description && (
                      <span className={css.nodeDescription}>{node.description}</span>
                    )}
                    {status && <span className={css.nodeStatus}>{status}</span>}
                  </>
                )}
                <span className={hidden.visuallyHidden}>
                  {`. ${targets.length ? labels.leadsTo(targets) : labels.end}`}
                </span>
              </>
            );
            const box = {
              left: p.x,
              top: p.y,
              width: nodeWidth,
              height: nodeHeight,
            };
            return (
              <li key={node.id} className={css.item} style={box}>
                {onNodeSelect ? (
                  <button
                    type="button"
                    data-node={node.id}
                    data-status={node.status}
                    aria-pressed={selected === undefined ? undefined : selected === node.id}
                    tabIndex={node.id === stop ? 0 : -1}
                    className={cx(css.node, css.nodeButton, nodeClassName)}
                    onFocus={() => setCursor(node.id)}
                    onClick={() => onNodeSelect(node)}
                  >
                    {content}
                  </button>
                ) : (
                  <div data-status={node.status} className={cx(css.node, nodeClassName)}>
                    {content}
                  </div>
                )}
              </li>
            );
          })}
        </ul>
      </div>
    </div>
  );
}
