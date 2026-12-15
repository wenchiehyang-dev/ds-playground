import { useEffect, useId, useLayoutEffect, useRef, useState, type KeyboardEvent, type PointerEvent, type ReactNode } from 'react';
import { PanelRightClose, PanelRightOpen } from 'lucide-react';
import { Button } from '../Button/Button';
import { iconProps, type IconComponent } from '../icons';
import styles from './SidePanel.module.css';

export type SidePanelProps = {
  /** Panel title. Also names the collapse button and the resize handle for screen readers. */
  title: string;
  /** Optional lucide icon before the title, e.g. `Sparkles` for an assistant. */
  icon?: IconComponent;
  /** Optional slot next to the title, e.g. a `Badge`. */
  actions?: ReactNode;
  /** Optional ghost icon buttons on the right of the header, before the collapse button, e.g. a "More" menu button. */
  tools?: ReactNode;
  /** Optional row pinned to the bottom that never scrolls, e.g. a chat input. */
  footer?: ReactNode;
  /** Open on first render (uncontrolled). Default true. */
  defaultOpen?: boolean;
  /** Controlled open state. Use with `onOpenChange`; leave out to let the panel manage it. */
  open?: boolean;
  /** Called with the new open state when the user collapses or opens the panel. */
  onOpenChange?: (open: boolean) => void;
  /** Show the resize handle on the left edge. Default true. */
  resizable?: boolean;
  /** The panel content. Scrolls inside the panel; stays mounted while collapsed, so its state survives. */
  children: ReactNode;
};

/** Keyboard step for the resize handle, in px. */
const STEP = 16;

function readPx(el: HTMLElement, name: string) {
  return parseFloat(getComputedStyle(el).getPropertyValue(name)) || 0;
}

/**
 * Right-hand panel for supporting content: an assistant chat, details, filters. Put it in `AppShell`'s `panel`.
 * - **Collapse:** the button next to the title (`aria-expanded`); collapsed, a slim rail (`--size-rail`, 48px) keeps one button to open it again.
 * - **Resize:** drag the handle on the left edge, or focus it and use ←/→ (16px), Home/End (min/max);
 *   double-click resets the width. Widths come from `--size-panel-min/default/max` (240/320/480px) and don't
 *   follow density.
 * - **Scroll:** the content scrolls inside the panel; the `footer` stays at the bottom.
 * Nothing is remembered across reloads, so every review starts from the same state.
 */
export function SidePanel({
  title,
  icon: Icon,
  actions,
  tools,
  footer,
  defaultOpen = true,
  open: openProp,
  onOpenChange,
  resizable = true,
  children,
}: SidePanelProps) {
  const id = useId();
  const ref = useRef<HTMLElement>(null);
  const [openState, setOpenState] = useState(defaultOpen);
  const open = openProp ?? openState;
  const [width, setWidth] = useState<number | null>(null);
  const [limits, setLimits] = useState({ min: 0, def: 0, max: 0 });
  const drag = useRef<{ x: number; width: number } | null>(null);
  // Set when the user toggles: the button they pressed unmounts, so focus moves to the one that replaces it.
  const moveFocus = useRef(false);

  // Widths live in tokens; read them once the panel is in the page.
  useLayoutEffect(() => {
    if (!ref.current) return;
    setLimits({
      min: readPx(ref.current, '--size-panel-min'),
      def: readPx(ref.current, '--size-panel-default'),
      max: readPx(ref.current, '--size-panel-max'),
    });
  }, []);

  useEffect(() => {
    if (!moveFocus.current) return;
    moveFocus.current = false;
    ref.current?.querySelector<HTMLButtonElement>(`button[aria-controls="${CSS.escape(id)}"]`)?.focus();
  }, [open, id]);

  const current = width ?? limits.def;
  const clamp = (w: number) => Math.min(limits.max, Math.max(limits.min, Math.round(w)));

  function setOpen(next: boolean) {
    moveFocus.current = true;
    if (openProp === undefined) setOpenState(next);
    onOpenChange?.(next);
  }

  function onPointerDown(event: PointerEvent<HTMLDivElement>) {
    event.currentTarget.setPointerCapture(event.pointerId);
    drag.current = { x: event.clientX, width: current };
  }

  function onPointerMove(event: PointerEvent<HTMLDivElement>) {
    if (!drag.current) return;
    // The panel sits on the right: dragging the edge left makes it wider.
    setWidth(clamp(drag.current.width + drag.current.x - event.clientX));
  }

  function onPointerUp() {
    drag.current = null;
  }

  function onKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    const next =
      event.key === 'ArrowLeft' ? current + STEP
      : event.key === 'ArrowRight' ? current - STEP
      : event.key === 'Home' ? limits.min
      : event.key === 'End' ? limits.max
      : null;
    if (next === null) return;
    event.preventDefault();
    setWidth(clamp(next));
  }

  if (!open) {
    return (
      <aside ref={ref} className={styles.rail} aria-label={title}>
        <Button
          variant="ghost"
          size="sm"
          icon={PanelRightOpen}
          iconOnly
          aria-label={`Open ${title}`}
          aria-expanded={false}
          aria-controls={id}
          onClick={() => setOpen(true)}
        />
        {/* Content stays mounted while collapsed, so a half-typed message or a scroll position survives. */}
        <div id={id} hidden>{children}</div>
      </aside>
    );
  }

  return (
    <aside ref={ref} className={styles.panel} style={width === null ? undefined : { width }} aria-label={title}>
      {resizable && (
        <div
          className={styles.handle}
          role="separator"
          aria-orientation="vertical"
          aria-label={`Resize ${title}`}
          aria-controls={id}
          aria-valuemin={limits.min}
          aria-valuemax={limits.max}
          aria-valuenow={current}
          tabIndex={0}
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={onPointerUp}
          onPointerCancel={onPointerUp}
          onKeyDown={onKeyDown}
          onDoubleClick={() => setWidth(null)}
        />
      )}
      <div className={styles.head}>
        {Icon && <Icon {...iconProps} className={styles.icon} />}
        <h2 className={styles.title}>{title}</h2>
        {actions && <div className={styles.actions}>{actions}</div>}
        {tools && <div className={[styles.actions, styles.tools].join(' ')}>{tools}</div>}
        <Button
          className={tools ? undefined : styles.toggle}
          variant="ghost"
          size="sm"
          icon={PanelRightClose}
          iconOnly
          aria-label={`Collapse ${title}`}
          aria-expanded
          aria-controls={id}
          onClick={() => setOpen(false)}
        />
      </div>
      <div id={id} className={styles.body}>
        {children}
      </div>
      {footer && <div className={styles.footer}>{footer}</div>}
    </aside>
  );
}
