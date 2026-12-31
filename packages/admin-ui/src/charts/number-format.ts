// 차트의 기본 숫자 형식 — 언어마다 Intl.NumberFormat 을 한 번만 만든다
const formats = new Map<string, Intl.NumberFormat>();

function numberFormat(locale: string | undefined, options?: Intl.NumberFormatOptions) {
  const key = `${locale ?? ""}|${JSON.stringify(options ?? {})}`;
  let format = formats.get(key);
  if (!format) {
    format = new Intl.NumberFormat(locale, options);
    formats.set(key, format);
  }
  return format;
}

/** 자리 구분이 있는 기본 형식 (locale 이 없으면 브라우저 언어) */
export const formatNumber = (locale: string | undefined) => (value: number) =>
  numberFormat(locale).format(value);

/** 도넛의 몫 — 소수 한 자리까지의 백분율 */
export const formatPercent = (locale: string | undefined) => (value: number) =>
  numberFormat(locale, { style: "percent", maximumFractionDigits: 1 }).format(value);
