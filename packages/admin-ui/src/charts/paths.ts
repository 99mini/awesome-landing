// 선 · 영역 경로 — CartesianChart 와 Sparkline 이 함께 쓴다

/** A plotted point, or null where the value is missing */
export type Point = readonly [number, number] | null;

/** Line through the points, broken where a value is missing */
export function linePath(points: readonly Point[]) {
  let d = "";
  let pen = false;
  for (const p of points) {
    if (!p) {
      pen = false;
      continue;
    }
    d += `${pen ? "L" : "M"}${p[0]},${p[1]}`;
    pen = true;
  }
  return d;
}

/** Area under each unbroken run of points, down to the baseline */
export function areaPath(points: readonly Point[], base: number) {
  const runs: (readonly [number, number])[][] = [[]];
  for (const p of points) {
    if (p) runs.at(-1)?.push(p);
    else if (runs.at(-1)?.length) runs.push([]);
  }
  return runs
    .filter((run) => run.length > 0)
    .map((run) => {
      const first = run[0] as readonly [number, number];
      const last = run.at(-1) as readonly [number, number];
      return `M${first[0]},${base}${run.map((p) => `L${p[0]},${p[1]}`).join("")}L${last[0]},${base}Z`;
    })
    .join("");
}
