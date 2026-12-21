import { useId, useLayoutEffect, useRef, type ReactNode } from "react";
import { X } from "lucide-react";
import "./controls.css";

interface ModalProps {
  open: boolean;
  onClose: () => void;
  title?: string;
  subtitle?: string;
  size?: "sm" | "md" | "lg" | "xl";
  sheetOnMobile?: boolean;
  children: ReactNode;
}
const sizes = {
  sm: "max-w-md",
  md: "max-w-lg",
  lg: "max-w-2xl",
  xl: "max-w-4xl",
};

export function Modal(props: ModalProps) {
  return props.open ? <OpenDialog {...props} /> : null;
}
function OpenDialog({
  onClose,
  title,
  subtitle,
  size = "md",
  sheetOnMobile = true,
  children,
}: ModalProps) {
  const ref = useRef<HTMLDialogElement>(null);
  const heading = useId();
  useLayoutEffect(() => {
    const node = ref.current!;
    node.showModal();
    return () => node.close();
  }, []);
  return (
    <dialog
      ref={ref}
      className="ui-dialog"
      aria-label={title ? undefined : "Dialog"}
      aria-labelledby={title ? heading : undefined}
      aria-describedby={subtitle ? heading + "-description" : undefined}
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
      onClick={(e) => {
        if (e.currentTarget === e.target) onClose();
      }}
      onKeyDown={(e) => {
        if (e.key !== "Tab") return;
        const controls = Array.from(
          e.currentTarget.querySelectorAll<HTMLElement>(
            'button:enabled, input:enabled, select:enabled, textarea:enabled, a[href], [tabindex="0"]',
          ),
        ).filter((node) => node.tabIndex >= 0 && node.getClientRects().length);
        const first = controls[0],
          last = controls.at(-1);
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last?.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first?.focus();
        }
      }}
    >
      <div
        className={`ui-sheet ${sizes[size]} ${sheetOnMobile ? "mt-auto rounded-t-2xl sm:my-auto sm:rounded-2xl" : "my-auto rounded-2xl mx-4"}`}
      >
        <div className="flex items-start justify-between px-4 py-3 gap-3 bg-white border-b border-blush">
          <div className="min-w-0">
            {title && (
              <h2
                id={heading}
                className="text-xl font-semibold text-burgundy wrap-anywhere"
              >
                {title}
              </h2>
            )}
            {subtitle && (
              <p id={heading + "-description"} className="text-sm mt-1">
                {subtitle}
              </p>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            className="ui-icon shrink-0"
            aria-label="Close modal"
          >
            <X size={20} aria-hidden="true" />
          </button>
        </div>
        <div className="overflow-y-auto p-4 sm:p-5">{children}</div>
      </div>
    </dialog>
  );
}
