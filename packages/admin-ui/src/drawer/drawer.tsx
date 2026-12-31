import { useId, useLayoutEffect, useRef, type ReactNode } from "react";
import { cx } from "../lib/cx";
import * as css from "./drawer.css";

export interface DrawerLabels {
  /** Name of the close button */
  close: string;
}

const LABELS: DrawerLabels = { close: "Close" };

export interface DrawerProps {
  /** Whether the panel is shown; always controlled */
  open: boolean;
  /** Called with `false` on Esc, the close button or a press on the backdrop */
  onOpenChange: (open: boolean) => void;
  /** Heading of the panel; also the dialog's accessible name */
  title: ReactNode;
  /** A line under the title; read with it */
  description?: ReactNode;
  /** Body of the panel; it scrolls when long */
  children: ReactNode;
  /** Actions at the bottom, such as Save or Delete */
  footer?: ReactNode;
  /** Edge it slides in from (default `end`: the right in left-to-right text) */
  side?: "start" | "end";
  /** `medium` 480px (default) or `large` 720px for tables and wide forms; never wider than the screen less 32px */
  size?: "medium" | "large";
  labels?: Partial<DrawerLabels>;
  /** Class of the `<dialog>` element */
  className?: string;
  /** Class of the panel inside the dialog, around the heading, body and footer */
  panelClassName?: string;
  /** Class of the scrolling body around `children` */
  bodyClassName?: string;
  /** Class of the bar around `footer` */
  footerClassName?: string;
}

/**
 * A side panel over the page, for a record's details or a short form. Built on the native modal
 * `<dialog>`: focus stays inside, Esc closes it, the page behind is inert and focus returns to the
 * control that opened it.
 */
export function Drawer({
  open,
  onOpenChange,
  title,
  description,
  children,
  footer,
  side = "end",
  size = "medium",
  labels: labelOverrides,
  className,
  panelClassName,
  bodyClassName,
  footerClassName,
}: DrawerProps) {
  const labels = { ...LABELS, ...labelOverrides };
  const ref = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  const descriptionId = useId();
  // 누르기가 배경에서 시작했는지 — 패널 안에서 글자를 끌어 고르다 배경에서 놓아도 닫히지 않게
  const pressedBackdrop = useRef(false);

  // open 값과 네이티브 다이얼로그 상태를 맞춘다 (showModal 이 포커스 가두기 · 뒤 화면 비활성을 맡는다)
  useLayoutEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    else if (!open && dialog.open) dialog.close();
  }, [open]);

  return (
    // oxlint-disable-next-line jsx-a11y/click-events-have-key-events, jsx-a11y/no-noninteractive-element-interactions -- 배경 누르기는 편의, 키보드는 Esc 로 닫는다
    <dialog
      ref={ref}
      data-side={side}
      data-size={size}
      aria-labelledby={titleId}
      aria-describedby={description ? descriptionId : undefined}
      className={cx(css.root, className)}
      // Esc: 브라우저가 스스로 닫기 전에 받아 onOpenChange 로 넘긴다 — 닫는 것은 open 값을 따르는 위 효과의 몫
      // (합성 키 이벤트 · 반복 Esc 처럼 브라우저가 cancel 을 건너뛰는 경우에도 같게)
      onKeyDown={(event) => {
        if (event.key !== "Escape") return;
        event.preventDefault();
        onOpenChange(false);
      }}
      // 그래도 브라우저가 닫았으면(폼의 method="dialog" 등) 알린다
      onClose={() => {
        if (open) onOpenChange(false);
      }}
      // 배경(::backdrop)을 누르면 이벤트 대상이 다이얼로그 자신이다 — 안쪽은 panel 이 다 덮는다.
      // 누르기와 떼기가 모두 배경이어야 닫는다
      onPointerDown={(event) => {
        pressedBackdrop.current = event.target === event.currentTarget;
      }}
      onClick={(event) => {
        if (event.target === event.currentTarget && pressedBackdrop.current) onOpenChange(false);
        pressedBackdrop.current = false;
      }}
    >
      <div className={cx(css.panel, panelClassName)}>
        <div className={css.head}>
          <div className={css.heading}>
            <h2 id={titleId} className={css.title}>
              {title}
            </h2>
            {description && (
              <p id={descriptionId} className={css.description}>
                {description}
              </p>
            )}
          </div>
          <button type="button" className={css.close} onClick={() => onOpenChange(false)}>
            {labels.close}
          </button>
        </div>
        <div className={cx(css.body, bodyClassName)}>{children}</div>
        {footer && <div className={cx(css.footer, footerClassName)}>{footer}</div>}
      </div>
    </dialog>
  );
}
