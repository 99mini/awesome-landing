/** Joins class names, skipping empty values (false, null, undefined, "") */
export function cx(...classes: (string | false | null | undefined)[]) {
  return classes.filter(Boolean).join(" ");
}
