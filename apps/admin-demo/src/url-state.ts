import type { DataTableSort, FilterDefinition, FilterValue, FilterValues } from "@99mini/admin-ui";

/**
 * 주문 화면의 상태를 # 뒤 쿼리로 — `#orders?status=Pending,Paid&total=100..150&sort=-total&page=2`.
 * 쿼리가 없으면 기본 보기, 있으면 필터는 쿼리에 적힌 것이 전부다 (하나도 없으면 `all`).
 */
export interface ListState {
  values: FilterValues;
  sort: DataTableSort | null;
  page: number;
  /** 열어 둔 행의 id */
  open: string | null;
}

// 쉼표는 그대로 둔다 — 주소를 읽기 쉽게 (URLSearchParams 는 어느 쪽이든 풀어 읽는다)
const encode = (v: string) => encodeURIComponent(v).replaceAll("%2C", ",");

const DATE = /^\d{4}-\d{2}-\d{2}$/;
const RANGE = "..";

/** `#orders?a=1` 의 `a=1` — 쿼리가 없으면 null */
export function hashQuery(hash: string): string | null {
  const at = hash.indexOf("?");
  return at === -1 ? null : hash.slice(at + 1);
}

/** `#orders?a=1` 의 `orders` */
export function hashPath(hash: string): string {
  return hash.replace(/^#/, "").split("?")[0] ?? "";
}

function parseValue(filter: FilterDefinition, raw: string): FilterValue | undefined {
  switch (filter.type) {
    case "search":
      return raw || undefined;
    case "select": {
      const allowed = new Set(filter.options.map((o) => o.value));
      if (!filter.multiple) return allowed.has(raw) ? raw : undefined;
      const picked = raw.split(",").filter((v) => allowed.has(v));
      return picked.length > 0 ? picked : undefined;
    }
    case "numberRange": {
      const [min, max] = raw.split(RANGE).map((part) => (part === "" ? NaN : Number(part)));
      const range = {
        ...(Number.isFinite(min) ? { min } : {}),
        ...(Number.isFinite(max) ? { max } : {}),
      };
      return Object.keys(range).length > 0 ? range : undefined;
    }
    case "dateRange": {
      const [start = "", end = ""] = raw.split(RANGE);
      const range = {
        ...(DATE.test(start) ? { start } : {}),
        ...(DATE.test(end) ? { end } : {}),
      };
      return Object.keys(range).length > 0 ? range : undefined;
    }
    default:
      return undefined;
  }
}

function formatValue(value: FilterValue): string {
  if (typeof value === "string") return value;
  if (Array.isArray(value)) return value.join(",");
  if ("min" in value || "max" in value) {
    const { min, max } = value as { min?: number; max?: number };
    return `${min ?? ""}${RANGE}${max ?? ""}`;
  }
  const { start, end } = value as { start?: string; end?: string };
  return `${start ?? ""}${RANGE}${end ?? ""}`;
}

const isSet = (value: FilterValue | undefined): value is FilterValue =>
  value !== undefined &&
  value !== "" &&
  !(Array.isArray(value) && value.length === 0) &&
  !(typeof value === "object" && !Array.isArray(value) && Object.keys(value).length === 0);

export function parseListState(
  query: string | null,
  filters: readonly FilterDefinition[],
  fallback: FilterValues,
): ListState {
  if (query === null) return { values: fallback, sort: null, page: 1, open: null };
  const params = new URLSearchParams(query);
  const values: Record<string, FilterValue> = {};
  for (const filter of filters) {
    const raw = params.get(filter.id);
    const value = raw === null ? undefined : parseValue(filter, raw);
    if (value !== undefined) values[filter.id] = value;
  }
  const sortRaw = params.get("sort") ?? "";
  const column = sortRaw.replace(/^-/, "");
  const page = Number(params.get("page"));
  return {
    values,
    sort: column ? { column, direction: sortRaw.startsWith("-") ? "desc" : "asc" } : null,
    page: Number.isInteger(page) && page > 1 ? page : 1,
    open: params.get("open") || null,
  };
}

/** 기본 보기 그대로면 빈 문자열 */
export function formatListState(
  state: ListState,
  filters: readonly FilterDefinition[],
  isFallback: boolean,
): string {
  const { values, sort, page, open } = state;
  if (isFallback && !sort && page === 1 && !open) return "";
  const parts: string[] = [];
  for (const filter of filters) {
    const value = values[filter.id];
    if (isSet(value)) parts.push(`${filter.id}=${encode(formatValue(value))}`);
  }
  if (parts.length === 0) parts.push("all");
  if (sort) parts.push(`sort=${sort.direction === "desc" ? "-" : ""}${encode(sort.column)}`);
  if (page > 1) parts.push(`page=${page}`);
  if (open) parts.push(`open=${encode(open)}`);
  return parts.join("&");
}
