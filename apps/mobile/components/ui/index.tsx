import { actions, theme, type ActionVariant, type Tone } from "@utsavly/shared";
import { useState, type ReactNode } from "react";
import {
  Modal as NativeModal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
  type TextInputProps,
  type TextProps,
  type ViewProps,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

const { color, space, radius, size, font } = theme;
const type = StyleSheet.create({
  display: {
    fontSize: font.display,
    fontWeight: "700",
    fontFamily: Platform.select({
      ios: "Georgia",
      android: "serif",
      web: "Georgia, serif",
    }),
  },
  title: { fontSize: font.title, fontWeight: "600" },
  body: { fontSize: font.body },
  label: { fontSize: font.small, fontWeight: "600", color: color.muted },
  eyebrow: {
    fontSize: font.small,
    fontWeight: "800",
    letterSpacing: 2,
    color: color.action,
  },
});
export function Typography({
  variant = "body",
  style,
  ...props
}: TextProps & { variant?: keyof typeof type }) {
  return (
    <Text
      accessibilityRole={
        variant === "display" || variant === "title" ? "header" : undefined
      }
      {...props}
      style={[styles.ink, type[variant], style]}
    />
  );
}
export function Screen({ children }: { children: ReactNode }) {
  return (
    <SafeAreaView style={styles.page}>
      <ScrollView
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="on-drag"
        automaticallyAdjustKeyboardInsets
      >
        {children}
      </ScrollView>
    </SafeAreaView>
  );
}
export function Surface({ style, ...props }: ViewProps) {
  return <View {...props} style={[styles.surface, style]} />;
}
type ButtonProps = {
  children: string;
  onPress: () => void;
  variant?: ActionVariant;
  disabled?: boolean;
  busy?: boolean;
  selected?: boolean;
  testID?: string;
  accessibilityLabel?: string;
};
export function Button({
  children,
  onPress,
  variant = "primary",
  busy = false,
  disabled = false,
  selected,
  testID,
  accessibilityLabel,
}: ButtonProps) {
  const [focused, setFocused] = useState(false);
  const colors = actions[variant];
  return (
    <Pressable
      testID={testID}
      accessibilityLabel={accessibilityLabel}
      accessibilityRole="button"
      accessibilityState={{ disabled: disabled || busy, busy, selected }}
      disabled={busy || disabled}
      onPress={onPress}
      onFocus={() => setFocused(true)}
      onBlur={() => setFocused(false)}
      style={({ pressed }) => [
        styles.button,
        {
          backgroundColor: colors.background,
          borderColor: variant === "secondary" ? color.control : "transparent",
        },
        pressed && { opacity: 0.8 },
        (disabled || busy) && { opacity: 0.65 },
        focused && styles.focus,
      ]}
    >
      <Text
        style={{
          fontSize: font.body,
          fontWeight: "600",
          textAlign: "center",
          color: colors.foreground,
        }}
      >
        {children}
      </Text>
    </Pressable>
  );
}
export function Chip({
  selected,
  ...props
}: Omit<ButtonProps, "variant"> & { selected: boolean }) {
  return (
    <Button
      {...props}
      selected={selected}
      variant={selected ? "primary" : "secondary"}
    />
  );
}
export function TextField({
  label,
  hint,
  error,
  onFocus,
  onBlur,
  style,
  ...props
}: TextInputProps & { label: string; hint?: string; error?: string }) {
  const [focused, setFocused] = useState(false);
  return (
    <View style={styles.field}>
      <Typography variant="label">{label}</Typography>
      <TextInput
        {...props}
        accessibilityLabel={label}
        accessibilityHint={error ?? hint}
        onFocus={(event) => {
          setFocused(true);
          onFocus?.(event);
        }}
        onBlur={(event) => {
          setFocused(false);
          onBlur?.(event);
        }}
        placeholderTextColor={color.muted}
        style={[
          styles.input,
          style,
          !!error && { borderColor: color.error },
          focused && styles.focus,
        ]}
      />
      {error ? (
        <Notice tone="error">{error}</Notice>
      ) : hint ? (
        <Typography variant="label">{hint}</Typography>
      ) : null}
    </View>
  );
}
export function Notice({
  tone = "info",
  children,
}: {
  tone?: Tone;
  children: string;
}) {
  return (
    <Text
      accessibilityRole={tone === "error" ? "alert" : undefined}
      accessibilityLiveRegion="polite"
      style={[
        styles.notice,
        { color: color[tone], borderLeftColor: color[tone] },
      ]}
    >
      {children}
    </Text>
  );
}
export function Dialog({
  open,
  title,
  onClose,
  children,
}: {
  open: boolean;
  title: string;
  onClose: () => void;
  children: ReactNode;
}) {
  return (
    <NativeModal
      visible={open}
      animationType="none"
      transparent
      onRequestClose={onClose}
    >
      <SafeAreaView style={styles.overlay}>
        <View
          accessibilityViewIsModal
          onAccessibilityEscape={onClose}
          style={styles.sheet}
        >
          <ScrollView
            contentContainerStyle={styles.dialogBody}
            keyboardShouldPersistTaps="handled"
          >
            <Typography variant="title">{title}</Typography>
            {children}
            <Button onPress={onClose}>Close</Button>
          </ScrollView>
        </View>
      </SafeAreaView>
    </NativeModal>
  );
}
const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: color.canvas },
  ink: { color: color.text },
  content: {
    padding: space.lg,
    gap: space.md,
    width: "100%",
    maxWidth: 640,
    alignSelf: "center",
  },
  surface: {
    padding: space.md,
    backgroundColor: color.surface,
    borderRadius: radius.lg,
    borderColor: color.border,
    borderWidth: 1,
    gap: space.sm,
  },
  field: { gap: space.sm },
  button: {
    borderRadius: radius.pill,
    borderWidth: 1,
    minHeight: size.target,
    minWidth: size.target,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: space.md,
    paddingVertical: space.sm,
  },
  input: {
    minHeight: size.target,
    paddingHorizontal: space.md,
    paddingVertical: space.sm,
    fontSize: font.body,
    color: color.text,
    borderWidth: 1,
    borderRadius: radius.md,
    borderColor: color.control,
    backgroundColor: color.canvas,
  },
  focus: { borderColor: color.focus, borderWidth: 2 },
  notice: {
    fontSize: font.small,
    borderLeftWidth: 3,
    paddingHorizontal: space.md,
    paddingVertical: space.sm,
    backgroundColor: color.canvas,
  },
  overlay: {
    flex: 1,
    backgroundColor: "rgba(44,22,29,.45)",
    justifyContent: "center",
    padding: space.md,
  },
  sheet: {
    borderRadius: radius.xl,
    backgroundColor: color.surface,
    maxHeight: "90%",
    maxWidth: 560,
    width: "100%",
    alignSelf: "center",
  },
  dialogBody: { padding: space.lg, gap: space.md },
});
