// Platform-independent values. Dimensions use scalable CSS rem on web and dp on native.
export const palette = {
  burgundy: "#762C40",
  deep: "#5A1E2F",
  hover: "#5F2132",
  bright: "#923B53",
  blush: "#E8B7B7",
  ivory: "#FFF7F5",
  white: "#FFFFFF",
  gold: "#D5AA70",
  espresso: "#2C161D",
  soft: "#5C3B44",
  rose: "#8A6872",
  roseText: "#6E5058",
} as const;
export const theme = {
  color: {
    canvas: palette.ivory,
    surface: palette.white,
    text: palette.espresso,
    muted: palette.roseText,
    action: palette.burgundy,
    onAction: palette.ivory,
    hover: palette.hover,
    bright: palette.bright,
    focus: palette.burgundy,
    control: palette.rose,
    border: palette.blush,
    accent: palette.gold,
    success: "#23573C",
    warning: "#754314",
    error: "#952637",
    info: palette.soft,
  },
  space: { xs: 4, sm: 8, md: 16, lg: 24, xl: 32 },
  radius: { sm: 8, md: 12, lg: 16, xl: 24, pill: 9999 },
  font: { label: 12, small: 14, body: 16, title: 20, display: 32 },
  size: { target: 48, icon: 20 },
  motion: { fast: 150, normal: 220 },
  elevation: { card: 4, dialog: 12 },
} as const;
export type Tone = "info" | "success" | "warning" | "error";
export type ActionVariant = "primary" | "secondary" | "quiet" | "danger";
export const actions = {
  primary: { background: theme.color.action, foreground: theme.color.onAction },
  secondary: {
    background: theme.color.surface,
    foreground: theme.color.action,
  },
  quiet: { background: "transparent", foreground: theme.color.action },
  danger: { background: theme.color.error, foreground: theme.color.surface },
} as const satisfies Record<
  ActionVariant,
  { background: string; foreground: string }
>;
