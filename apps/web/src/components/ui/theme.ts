import { actions, palette, theme } from "@utsavly/shared";

// Map shared defaults to the web palette without changing native colors.
const webColors = new Map<string, string>([
  [palette.burgundy, "berry"],
  [palette.deep, "deep"],
  [palette.hover, "wine"],
  [palette.bright, "pink"],
  [palette.blush, "shell"],
  [palette.ivory, "cream"],
  [palette.white, "paper"],
  [palette.gold, "marigold"],
  [palette.espresso, "ink"],
  [palette.soft, "soft"],
  [palette.rose, "control"],
  [palette.roseText, "muted"],
]);
export function applyTheme(root: HTMLElement) {
  const set = (group: string, name: string, value: string) => {
    const color = webColors.get(value);
    root.style.setProperty(
      "--ui-" + group + "-" + name,
      color ? "var(--color-" + color + ")" : value,
    );
  };
  for (const [group, values] of Object.entries({ ...theme, palette })) {
    for (const [key, value] of Object.entries(values)) {
      set(
        group,
        key,
        typeof value === "string"
          ? value
          : group === "motion"
            ? value + "ms"
            : group === "elevation"
              ? value + "px"
              : value / 16 + "rem",
      );
    }
  }
  for (const [variant, colors] of Object.entries(actions)) {
    set(variant, "bg", colors.background);
    set(variant, "fg", colors.foreground);
  }
}
