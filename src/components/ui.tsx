import {
  useEffect,
  useRef,
  useState,
  type ButtonHTMLAttributes,
  type ReactNode,
} from "react";
import { Link } from "react-router-dom";
import { cx } from "../lib/format";
import { useUI } from "../store/ui";
import { IconCheck, IconStar } from "./icons";

type Variant = "primary" | "ghost" | "invert";

interface BtnProps {
  children: ReactNode;
  variant?: Variant;
  to?: string;
  href?: string;
  className?: string;
  size?: "sm" | "md";
  full?: boolean;
  type?: "button" | "submit";
  disabled?: boolean;
  onClick?: () => void;
  "aria-label"?: string;
}

export function Btn({
  children,
  variant = "primary",
  to,
  href,
  className,
  size = "md",
  full,
  type = "button",
  disabled,
  onClick,
  ...rest
}: BtnProps) {
  const classes = cx(
    "btn",
    variant === "primary" && "btn-primary",
    variant === "ghost" && "btn-ghost",
    variant === "invert" && "btn-invert",
    size === "sm" && "px-4! py-2.5! text-[0.6875rem]!",
    full && "w-full",
    className,
  );

  if (to) {
    return (
      <Link to={to} className={classes} onClick={onClick} {...rest}>
        {children}
      </Link>
    );
  }
  if (href) {
    return (
      <a href={href} className={classes} target="_blank" rel="noreferrer" {...rest}>
        {children}
      </a>
    );
  }
  return (
    <button
      type={type}
      className={classes}
      disabled={disabled}
      onClick={onClick}
      {...(rest as ButtonHTMLAttributes<HTMLButtonElement>)}
    >
      {children}
    </button>
  );
}

export function Reveal({
  children,
  delay = 0,
  className,
  as: Tag = "div",
}: {
  children: ReactNode;
  delay?: number;
  className?: string;
  as?: "div" | "li" | "section" | "article";
}) {
  const ref = useRef<HTMLDivElement | null>(null);
  const [shown, setShown] = useState(false);

  useEffect(() => {
    const node = ref.current;
    if (!node) return;
    if (typeof IntersectionObserver === "undefined") {
      setShown(true);
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setShown(true);
            observer.disconnect();
          }
        }
      },
      { rootMargin: "-8% 0px -8% 0px", threshold: 0.05 },
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  return (
    <Tag
      ref={ref as never}
      className={cx("reveal", shown && "is-in", className)}
      style={{ "--reveal-delay": `${delay}ms` } as React.CSSProperties}
    >
      {children}
    </Tag>
  );
}

export function Stars({ rating, count, size = 13 }: { rating: number; count?: number; size?: number }) {
  const rounded = Math.round(rating);
  return (
    <span className="inline-flex items-center gap-1.5">
      <span className="inline-flex items-center gap-0.5">
        {[0, 1, 2, 3, 4].map((i) => (
          <IconStar key={i} size={size} filled={i < rounded} className={i < rounded ? "text-ink" : "text-ink/25"} />
        ))}
      </span>
      <span className="mono text-[11px] text-ink-soft">
        {rating.toFixed(1)}
        {count !== undefined ? ` · ${count}` : ""}
      </span>
    </span>
  );
}

export function Label({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <div className={cx("flex items-center gap-3", className)}>
      <span className="h-2 w-2 bg-lime" aria-hidden />
      <span className="eyebrow text-ink-soft">{children}</span>
    </div>
  );
}

export interface AccordionItem {
  id: string;
  title: string;
  content: ReactNode;
}

export function Accordion({ items, defaultOpen = 0 }: { items: AccordionItem[]; defaultOpen?: number | null }) {
  const [open, setOpen] = useState<number | null>(defaultOpen);
  return (
    <div className="divide-y divide-ink-line border-y border-ink-line">
      {items.map((item, index) => {
        const isOpen = open === index;
        return (
          <div key={item.id}>
            <h3>
              <button
                type="button"
                onClick={() => setOpen(isOpen ? null : index)}
                aria-expanded={isOpen}
                className="flex w-full items-center justify-between gap-4 py-4 text-left text-[13px] font-semibold uppercase tracking-[0.12em]"
              >
                {item.title}
                <span className="relative h-3 w-3 shrink-0">
                  <span className="absolute left-0 top-1/2 h-px w-3 bg-ink" />
                  <span
                    className={cx(
                      "absolute left-1/2 top-0 h-3 w-px bg-ink transition-transform duration-300",
                      isOpen ? "scale-y-0" : "scale-y-100",
                    )}
                  />
                </span>
              </button>
            </h3>
            <div
              className="grid transition-[grid-template-rows] duration-500 ease-[cubic-bezier(0.16,1,0.3,1)]"
              style={{ gridTemplateRows: isOpen ? "1fr" : "0fr" }}
            >
              <div className="overflow-hidden">
                <div className="pb-5 pr-6 text-[13.5px] leading-relaxed text-ink-soft">{item.content}</div>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}

export function Overlay({
  open,
  onClose,
  children,
  side = "right",
  label,
}: {
  open: boolean;
  onClose: () => void;
  children: ReactNode;
  side?: "right" | "left" | "center";
  label: string;
}) {
  useEffect(() => {
    if (!open) return;
    const node = document.activeElement as HTMLElement | null;
    return () => node?.focus?.();
  }, [open]);

  const panel =
    side === "center"
      ? "left-1/2 top-1/2 w-[min(92vw,56rem)] -translate-x-1/2 -translate-y-1/2"
      : side === "left"
        ? "left-0 top-0 h-full w-[min(88vw,22rem)]"
        : "right-0 top-0 h-full w-[min(92vw,26rem)]";

  return (
    <div
      className={cx(
        "fixed inset-0 z-50 transition-opacity duration-300",
        open ? "pointer-events-auto opacity-100" : "pointer-events-none opacity-0",
      )}
      aria-hidden={!open}
    >
      <button
        type="button"
        aria-label={label}
        onClick={onClose}
        className="absolute inset-0 h-full w-full cursor-default bg-ink/45 backdrop-blur-[2px]"
        tabIndex={open ? 0 : -1}
      />
      <div
        role="dialog"
        aria-modal="true"
        aria-label={label}
        className={cx(
          "absolute bg-paper shadow-[0_20px_60px_-20px_rgba(18,17,15,0.45)] transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)]",
          panel,
          side === "right" && (open ? "translate-x-0" : "translate-x-full"),
          side === "left" && (open ? "translate-x-0" : "-translate-x-full"),
          side === "center" && (open ? "scale-100" : "scale-95"),
        )}
      >
        {children}
      </div>
    </div>
  );
}

export function Toasts() {
  const { toasts, dismissToast } = useUI();
  return (
    <div className="pointer-events-none fixed bottom-6 left-1/2 z-[70] flex w-[min(92vw,24rem)] -translate-x-1/2 flex-col gap-2">
      {toasts.map((toast) => (
        <button
          key={toast.id}
          type="button"
          onClick={() => dismissToast(toast.id)}
          className="toast-in pointer-events-auto flex items-center gap-3 rounded-full bg-ink px-5 py-3 text-left text-[12.5px] font-medium text-paper shadow-lg"
        >
          <span className="flex h-5 w-5 items-center justify-center rounded-full bg-lime text-ink">
            <IconCheck size={13} />
          </span>
          {toast.text}
        </button>
      ))}
    </div>
  );
}
