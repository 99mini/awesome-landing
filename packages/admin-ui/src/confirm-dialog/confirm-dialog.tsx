import { useId, useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { cx } from "../lib/cx";
import * as css from "./confirm-dialog.css";

export interface ConfirmDialogLabels {
  /** The confirm button; name the action, such as "Refund $120" */
  confirm: string;
  /** The cancel button, focused when the dialog opens */
  cancel: string;
  /** Confirm button text while `onConfirm` is running */
  working: string;
  /** Label of the input when `confirmationText` is set */
  typeToConfirm: (text: string) => string;
}

const LABELS: ConfirmDialogLabels = {
  confirm: "Confirm",
  cancel: "Cancel",
  working: "Working…",
  typeToConfirm: (text) => `Type ${text} to confirm`,
};

export interface ConfirmDialogProps {
  /** Whether the dialog is shown; always controlled */
  open: boolean;
  /** Called with `false` on Cancel, Esc, or after `onConfirm` finishes */
  onOpenChange: (open: boolean) => void;
  /** The question, e.g. "Refund 3 orders?" */
  title: ReactNode;
  /** What will happen; read with the title */
  children?: ReactNode;
  /**
   * Runs the action. Return a promise to keep the dialog open and busy until it settles; it closes
   * when the promise resolves and stays open when it rejects (show the error in `children`).
   */
  onConfirm: () => void | Promise<unknown>;
  /** `danger` for actions that cannot be undone; set as `data-tone` on the confirm button */
  tone?: "danger";
  /** The confirm button turns on only after this exact text is typed */
  confirmationText?: string;
  /** Text the dialog writes itself. Pass them to translate */
  labels?: Partial<ConfirmDialogLabels>;
  /** Class of the `<dialog>` element */
  className?: string;
  /** Class of the panel (`<form>`) inside the dialog, around the question and buttons */
  panelClassName?: string;
}

/**
 * Asks before an action that cannot be undone. A native modal `<dialog>` with
 * `role="alertdialog"`: focus starts on Cancel, Esc cancels, and pressing the backdrop does nothing.
 */
export function ConfirmDialog({
  open,
  onOpenChange,
  title,
  children,
  onConfirm,
  tone,
  confirmationText,
  labels: labelOverrides,
  className,
  panelClassName,
}: ConfirmDialogProps) {
  const labels = { ...LABELS, ...labelOverrides };
  const ref = useRef<HTMLDialogElement>(null);
  const cancelRef = useRef<HTMLButtonElement>(null);
  const titleId = useId();
  const descriptionId = useId();
  const inputId = useId();
  const [busy, setBusy] = useState(false);
  const [typed, setTyped] = useState("");
  // 열 때마다 입력 · 진행 상태를 비운다 (렌더 중에 이전 open 과 비교)
  const [wasOpen, setWasOpen] = useState(open);
  if (open !== wasOpen) {
    setWasOpen(open);
    if (open) {
      setTyped("");
      setBusy(false);
    }
  }

  useLayoutEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (open && !dialog.open) {
      dialog.showModal();
      // 처음 포커스는 안전한 쪽(취소)
      cancelRef.current?.focus();
    } else if (!open && dialog.open) dialog.close();
  }, [open]);

  const cancel = () => {
    if (!busy) onOpenChange(false);
  };

  const matches = confirmationText === undefined || typed === confirmationText;

  const confirm = async () => {
    if (busy || !matches) return;
    const result = onConfirm();
    if (!(result instanceof Promise)) {
      onOpenChange(false);
      return;
    }
    setBusy(true);
    try {
      await result;
      onOpenChange(false);
    } catch {
      // 실패하면 열어 둔다 — 앱이 children 에 오류를 보인다
    } finally {
      setBusy(false);
    }
  };

  return (
    <dialog
      ref={ref}
      role="alertdialog"
      aria-labelledby={titleId}
      aria-describedby={children ? descriptionId : undefined}
      aria-busy={busy || undefined}
      className={cx(css.root, className)}
      // Esc 는 취소 — 브라우저가 스스로 닫기 전에 받아 open 값으로 닫는다
      onKeyDown={(event) => {
        if (event.key !== "Escape") return;
        event.preventDefault();
        cancel();
      }}
      onClose={() => {
        if (open) onOpenChange(false);
      }}
    >
      <form
        className={cx(css.panel, panelClassName)}
        onSubmit={(event) => {
          event.preventDefault();
          void confirm();
        }}
      >
        <h2 id={titleId} className={css.title}>
          {title}
        </h2>
        {children && (
          <div id={descriptionId} className={css.description}>
            {children}
          </div>
        )}
        {confirmationText !== undefined && (
          <div className={css.confirmation}>
            <label htmlFor={inputId}>{labels.typeToConfirm(confirmationText)}</label>
            <input
              id={inputId}
              className={css.input}
              value={typed}
              autoComplete="off"
              spellCheck={false}
              disabled={busy}
              onChange={(event) => setTyped(event.target.value)}
            />
          </div>
        )}
        <div className={css.actions}>
          <button
            ref={cancelRef}
            type="button"
            className={css.button}
            disabled={busy}
            onClick={cancel}
          >
            {labels.cancel}
          </button>
          <button
            type="submit"
            className={css.button}
            data-tone={tone}
            disabled={!matches}
            aria-disabled={busy || undefined}
          >
            {busy ? labels.working : labels.confirm}
          </button>
        </div>
      </form>
    </dialog>
  );
}
