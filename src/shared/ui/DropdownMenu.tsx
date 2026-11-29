import {
  useLayoutEffect,
  useEffect,
  useRef,
  useState,
  type RefObject,
} from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, motion } from "framer-motion";
import { AdwCheckIcon } from "./gnomeIcons";

export interface DropdownMenuItem {
  id: string;
  label: string;
  icon?: React.ReactNode;
  onClick: () => void | Promise<void>;
  danger?: boolean;
  disabled?: boolean;
  /** persistent highlight for the currently selected option */
  active?: boolean;
}

export interface DropdownMenuProps {
  trigger: React.ReactNode;
  items: DropdownMenuItem[];
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  position?: { x: number; y: number } | null;
  side?: "top" | "bottom";
  align?: "start" | "end";
}

function useFixedStyle(
  menuRef: RefObject<HTMLDivElement | null>,
  isFixed: boolean,
  position: { x: number; y: number } | null | undefined,
  open: boolean,
  side: "top" | "bottom" = "bottom",
  align: "start" | "end" = "start",
): React.CSSProperties {
  const [style, setStyle] = useState<React.CSSProperties>(() =>
    position ? { left: position.x, top: position.y } : {},
  );

  useLayoutEffect(() => {
    if (!isFixed || !position || !menuRef.current) return;
    const rect = menuRef.current.getBoundingClientRect();
    const height = Math.max(rect.height, menuRef.current.scrollHeight);
    let left = align === "end" ? position.x - rect.width : position.x;
    let top = side === "top" ? position.y - height : position.y;
    let maxHeight: number | undefined;

    if (left + rect.width > window.innerWidth - 12) {
      left = window.innerWidth - rect.width - 12;
    }
    if (left < 12) left = 12;

    const spaceBelow = window.innerHeight - position.y - 8;
    const spaceAbove = position.y - 16;
    if (side !== "top" && height > spaceBelow) {
      if (spaceAbove > spaceBelow) {
        maxHeight = Math.min(height, spaceAbove);
        top = position.y - maxHeight - 8;
      } else {
        maxHeight = spaceBelow;
      }
    }
    if (side === "top" && height > spaceAbove + 8) {
      maxHeight = spaceAbove + 8;
      top = 8;
    }
    if (top < 8) top = 8;

    setStyle({ left, top, maxHeight });
  }, [isFixed, position, open, menuRef, side, align]);

  return style;
}

export default function DropdownMenu({
  trigger,
  items,
  open: controlledOpen,
  onOpenChange,
  position,
  side = "bottom",
  align = "start",
}: DropdownMenuProps) {
  const [internalOpen, setInternalOpen] = useState(false);
  const open = controlledOpen ?? internalOpen;
  const setOpen = onOpenChange ?? setInternalOpen;
  const containerRef = useRef<HTMLDivElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);

  const [computedPos, setComputedPos] = useState<{
    x: number;
    y: number;
  } | null>(null);

  useLayoutEffect(() => {
    if (!position && open && containerRef.current) {
      const rect = containerRef.current.getBoundingClientRect();
      const x = align === "end" ? rect.right : rect.left;
      const y = side === "top" ? rect.top - 4 : rect.bottom + 4;
      setComputedPos({ x, y });
    } else if (!open) {
      setComputedPos(null);
    }
  }, [open, position, side, align]);

  const targetPos = position || computedPos;
  const effectiveAlign = position ? "start" : align;
  const isFixed = Boolean(targetPos);
  const fixedStyle = useFixedStyle(
    menuRef,
    isFixed,
    targetPos,
    open,
    side,
    effectiveAlign,
  );

  useEffect(() => {
    if (!open) return;
    const onMouseDown = (e: MouseEvent) => {
      if (
        menuRef.current?.contains(e.target as Node) ||
        containerRef.current?.contains(e.target as Node)
      ) {
        return;
      }
      setOpen(false);
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
      }
    };

    document.addEventListener("mousedown", onMouseDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("mousedown", onMouseDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open, setOpen]);

  const menuContent = (
    <AnimatePresence>
      {open && (
        <motion.div
          key="dropdown-menu"
          ref={menuRef}
          data-dropdown-menu="true"
          initial={{ opacity: 0, scale: 0.96, y: side === "top" ? 2 : -2 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.96, y: side === "top" ? 2 : -2 }}
          transition={{ duration: 0.1, ease: "easeOut" }}
          className={`overflow-y-auto overscroll-contain rounded-[12px] p-[5px] min-w-[176px] border border-black/[0.08] dark:border-white/[0.08] bg-bg-surface dark:bg-[#242424] shadow-[0_8px_24px_rgba(0,0,0,0.16)] dark:shadow-[0_10px_28px_rgba(0,0,0,0.5)] ${
            isFixed
              ? "fixed z-[99999]"
              : side === "top"
                ? "absolute right-0 bottom-full mb-1 z-50"
                : "absolute right-0 top-full mt-1 z-50"
          }`}
          style={isFixed ? fixedStyle : {}}
          onClick={(e) => e.stopPropagation()}
        >
          <div className="flex flex-col gap-[2px]">
            {items.map((item) => (
              <button
                key={item.id}
                type="button"
                disabled={item.disabled}
                onClick={async (e) => {
                  e.stopPropagation();
                  setOpen(false);
                  await item.onClick();
                }}
                className={`group flex w-full h-[34px] items-center gap-[9px] rounded-[7px] px-[10px] text-[13px] font-[450] tracking-[-0.01em] transition-colors border-none bg-transparent text-left cursor-pointer select-none outline-none active:scale-[0.99] ${
                  item.danger
                    ? "text-text-primary hover:bg-[#e01b24]/15 hover:text-[#f66151] dark:hover:bg-[#e01b24]/20 dark:hover:text-[#ff7b6b]"
                    : item.active
                      ? "text-text-primary dark:text-white font-semibold bg-black/10 dark:bg-white/[0.14]"
                      : "text-text-primary hover:bg-black/5 dark:hover:bg-white/[0.08]"
                } disabled:pointer-events-none disabled:opacity-40`}
                aria-current={item.active ? "true" : undefined}
              >
                {item.icon && (
                  <span
                    className={`shrink-0 flex items-center justify-center text-[15px] ${
                      item.danger
                        ? "text-text-secondary group-hover:text-[#f66151] dark:group-hover:text-[#ff7b6b]"
                        : item.active
                          ? "text-text-primary dark:text-white"
                          : "text-text-secondary group-hover:text-text-primary"
                    } transition-colors`}
                  >
                    {item.icon}
                  </span>
                )}
                <span className="truncate flex-1">{item.label}</span>
                {item.active && (
                  <AdwCheckIcon
                    size={15}
                    className="shrink-0 text-text-primary dark:text-white"
                  />
                )}
              </button>
            ))}
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );

  return (
    <div
      ref={containerRef}
      className="relative inline-flex"
      onClick={(e) => {
        if (!position) {
          e.stopPropagation();
          setOpen(!open);
        }
      }}
    >
      {trigger}
      {isFixed && typeof document !== "undefined"
        ? createPortal(menuContent, document.body)
        : menuContent}
    </div>
  );
}
