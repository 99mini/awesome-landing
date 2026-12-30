/** Round tick values covering [min, max], about `count` of them (1, 2, 5 × 10ⁿ steps) */
export function niceTicks(min: number, max: number, count = 5): number[] {
  if (min === max) max = min + 1;
  const rough = (max - min) / count;
  const magnitude = 10 ** Math.floor(Math.log10(rough));
  const error = rough / magnitude;
  const step = (error >= 7.5 ? 10 : error >= 3.5 ? 5 : error >= 1.5 ? 2 : 1) * magnitude;
  const start = Math.floor(min / step) * step;
  const end = Math.ceil(max / step) * step;
  const ticks: number[] = [];
  // 부동소수 오차로 끝 눈금을 놓치지 않게 반 칸 여유
  for (let value = start; value <= end + step / 2; value += step) {
    ticks.push(Number(value.toPrecision(12)));
  }
  return ticks;
}

/** Maps a value in [d0, d1] to [r0, r1] */
export const linear = (d0: number, d1: number, r0: number, r1: number) => (value: number) =>
  d1 === d0 ? r0 : r0 + ((value - d0) / (d1 - d0)) * (r1 - r0);

/** Indexes of at most `max` evenly spread labels out of `count`, always keeping the first and last */
export function spreadIndexes(count: number, max: number): number[] {
  if (count <= max) return Array.from({ length: count }, (_, i) => i);
  const step = Math.ceil((count - 1) / Math.max(1, max - 1));
  const out: number[] = [];
  for (let i = 0; i < count - 1; i += step) out.push(i);
  // 끝 라벨이 앞 라벨과 붙으면 앞 라벨을 뺀다
  if (count - 1 - (out.at(-1) ?? 0) < step * 0.6) out.pop();
  out.push(count - 1);
  return out;
}
