// 날짜는 "YYYY-MM-DD" 문자열로만 다룬다 — 시간대가 끼면 자정 근처에서 하루가 밀린다 (UTC 로 계산)

const DAY = 86_400_000;

export const toUtc = (date: string) => {
  const [y = 0, m = 1, d = 1] = date.split("-").map(Number);
  return Date.UTC(y, m - 1, d);
};

export const fromUtc = (time: number) => new Date(time).toISOString().slice(0, 10);

export const addDays = (date: string, days: number) => fromUtc(toUtc(date) + days * DAY);

/** Same day of the month in another month, clamped to its last day (Jan 31 + 1 month → Feb 28) */
export function addMonths(date: string, months: number) {
  const [y = 0, m = 1, d = 1] = date.split("-").map(Number);
  const first = new Date(Date.UTC(y, m - 1 + months, 1));
  const last = new Date(Date.UTC(first.getUTCFullYear(), first.getUTCMonth() + 1, 0)).getUTCDate();
  first.setUTCDate(Math.min(d, last));
  return fromUtc(first.getTime());
}

/** 0 = Sunday */
export const weekday = (date: string) => new Date(toUtc(date)).getUTCDay();

export const monthOf = (date: string) => date.slice(0, 7);

/** Today in the viewer's time zone */
export function today() {
  const now = new Date();
  return fromUtc(Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()));
}

/** The 42 days (6 weeks) shown for a month, starting on `weekStartsOn` */
export function monthGrid(month: string, weekStartsOn: number) {
  const first = `${month}-01`;
  const start = addDays(first, -((weekday(first) - weekStartsOn + 7) % 7));
  return Array.from({ length: 42 }, (_, i) => addDays(start, i));
}
