export { formatINR, formatCompactINR, formatShortDate } from "@utsavly/shared";

export function cn(...classes: (string | false | null | undefined)[]): string {
  return classes.filter(Boolean).join(" ");
}
