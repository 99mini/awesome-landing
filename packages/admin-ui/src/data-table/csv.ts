import { columnTitle, type DataTableColumn, type SortValue } from "./data-table";

/** A value written to one CSV cell */
export type CsvValue = SortValue | boolean;

export interface ToCsvOptions {
  /** Column ids left out, usually the table's `hiddenColumns` */
  hiddenColumns?: readonly string[];
  /** Cell separator; `,` by default */
  separator?: string;
}

// 스프레드시트가 수식으로 읽는 첫 글자 (OWASP CSV injection)
const FORMULA = /^[=+\-@\t\r]/;

function text(value: CsvValue): string {
  if (value === null || value === undefined) return "";
  if (value instanceof Date) return Number.isNaN(value.getTime()) ? "" : value.toISOString();
  if (typeof value === "string") return FORMULA.test(value) ? `'${value}` : value;
  return String(value);
}

function quote(cell: string, separator: string) {
  return cell.includes(separator) || /["\r\n]/.test(cell)
    ? `"${cell.replaceAll('"', '""')}"`
    : cell;
}

/**
 * Turns rows into CSV text using the table's column definitions.
 * A column is written when it has `exportValue` or `sortValue`; others (row actions) are left out.
 * The header row uses each column's title. Strings that a spreadsheet would run as a formula get a leading `'`.
 */
export function toCsv<Row>(
  rows: readonly Row[],
  columns: readonly DataTableColumn<Row>[],
  { hiddenColumns = [], separator = "," }: ToCsvOptions = {},
): string {
  const written = columns.flatMap((column) => {
    if (hiddenColumns.includes(column.id)) return [];
    const value = column.exportValue ?? column.sortValue;
    return value ? [{ title: columnTitle(column), value }] : [];
  });
  const line = (cells: string[]) => cells.map((cell) => quote(cell, separator)).join(separator);
  return [
    line(written.map((c) => text(c.title))),
    ...rows.map((row) => line(written.map((c) => text(c.value(row))))),
  ]
    .map((l) => `${l}\r\n`)
    .join("");
}

/** Saves CSV text as a file. Adds a byte order mark so spreadsheet apps read it as UTF-8 */
export function downloadCsv(filename: string, csv: string) {
  const url = URL.createObjectURL(new Blob(["﻿", csv], { type: "text/csv;charset=utf-8" }));
  const link = document.createElement("a");
  link.href = url;
  link.download = filename.endsWith(".csv") ? filename : `${filename}.csv`;
  link.hidden = true;
  document.body.append(link);
  link.click();
  link.remove();
  // 클릭이 다운로드를 시작한 뒤에 풀어 준다
  setTimeout(() => URL.revokeObjectURL(url), 0);
}
