import { useId, useState, type ComponentProps, type ReactNode } from "react";
import { Eye, EyeOff, Lock } from "lucide-react";
import type { ActionVariant, Tone } from "@utsavly/shared";
import { cn } from "../../utils/format";
import "./controls.css";

type ButtonProps = ComponentProps<"button"> & {
  variant?: ActionVariant;
  busy?: boolean;
};
export function Button({
  variant = "primary",
  busy = false,
  disabled,
  type = "button",
  className,
  children,
  ...props
}: ButtonProps) {
  return (
    <button
      {...props}
      type={type}
      disabled={disabled || busy}
      aria-busy={busy}
      data-variant={variant}
      className={cn("ui-button", className)}
    >
      {children}
    </button>
  );
}
export function Chip({
  selected,
  ...props
}: Omit<ButtonProps, "variant"> & { selected: boolean }) {
  return (
    <Button
      {...props}
      className={cn("ui-chip", props.className)}
      aria-pressed={selected}
      variant={selected ? "primary" : "secondary"}
    />
  );
}
export function Surface({ className, ...props }: ComponentProps<"div">) {
  return <div {...props} className={cn("ui-surface", className)} />;
}
export function Notice({
  tone = "info",
  children,
}: {
  tone?: Tone;
  children: ReactNode;
}) {
  return (
    <div
      data-tone={tone}
      className="ui-notice"
      role={tone === "error" ? "alert" : "status"}
    >
      {children}
    </div>
  );
}

type FieldProps = {
  label: string;
  hint?: string;
  error?: string;
  icon?: ReactNode;
  trailing?: ReactNode;
  id?: string;
};
function Field({
  label,
  hint,
  error,
  icon,
  trailing,
  id,
  children,
}: FieldProps & {
  children: (attrs: {
    id: string;
    "aria-invalid": boolean;
    "aria-describedby"?: string;
  }) => ReactNode;
}) {
  const generated = useId();
  const control = id ?? generated;
  const description = error || hint ? control + "-help" : undefined;
  return (
    <div className="ui-field">
      <label htmlFor={control}>{label}</label>
      <div className="ui-control">
        {icon && <span aria-hidden="true">{icon}</span>}
        {children({
          id: control,
          "aria-invalid": !!error,
          "aria-describedby": description,
        })}
        {trailing}
      </div>
      {description && (
        <small id={description} role={error ? "alert" : undefined}>
          {error || hint}
        </small>
      )}
    </div>
  );
}
export function TextField({
  label,
  hint,
  error,
  icon,
  trailing,
  id,
  ...props
}: FieldProps & ComponentProps<"input">) {
  return (
    <Field {...{ label, hint, error, icon, trailing, id }}>
      {(attrs) => <input {...props} {...attrs} />}
    </Field>
  );
}
export function SelectField({
  label,
  hint,
  error,
  icon,
  id,
  ...props
}: Omit<FieldProps, "trailing"> & ComponentProps<"select">) {
  return (
    <Field {...{ label, hint, error, icon, id }}>
      {(attrs) => <select {...props} {...attrs} />}
    </Field>
  );
}
export function PasswordField({
  label,
  ...props
}: Omit<ComponentProps<typeof TextField>, "type" | "icon" | "trailing">) {
  const [visible, setVisible] = useState(false);
  const Toggle = visible ? EyeOff : Eye;
  return (
    <TextField
      {...props}
      label={label}
      type={visible ? "text" : "password"}
      icon={<Lock />}
      trailing={
        <button
          type="button"
          className="ui-icon"
          aria-label={(visible ? "Hide " : "Show ") + label.toLowerCase()}
          onClick={() => setVisible(!visible)}
        >
          <Toggle aria-hidden="true" size={18} />
        </button>
      }
    />
  );
}
