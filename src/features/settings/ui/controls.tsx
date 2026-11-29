import type { ReactNode } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { getTranslationsForAllLocales } from "@/languages";
import { cn } from "@/shared/lib/utils";

const rowSurface = "px-[16px]";

interface SearchableProps {
  title: string;
  description?: string;
  titleKey?: string;
  descKey?: string;
  searchQuery?: string;
}

function matchesSearch({
  title,
  description,
  titleKey,
  descKey,
  searchQuery,
}: SearchableProps) {
  const q = searchQuery?.toLowerCase().trim();
  if (!q) return true;
  const texts = [title, description ?? ""];
  if (titleKey) texts.push(...getTranslationsForAllLocales(titleKey));
  if (descKey) texts.push(...getTranslationsForAllLocales(descKey));
  return texts.some((text) => text.toLowerCase().includes(q));
}

function RowText({
  title,
  description,
  explained,
}: SearchableProps & { explained?: boolean }) {
  return (
    <div className="flex min-w-0 flex-1 flex-col gap-[3px]">
      <span className="text-pretty text-text-primary text-label font-[500] leading-[18px] tracking-[-0.005em]">
        {title}
      </span>
      {description ? (
        explained ? (
          <span className="relative block text-pretty text-text-secondary text-caption leading-[17px]">
            <AnimatePresence mode="popLayout" initial={false}>
              <motion.span
                key={description}
                className="block"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.16, ease: [0.22, 1, 0.36, 1] }}
              >
                {description}
              </motion.span>
            </AnimatePresence>
          </span>
        ) : (
          <span className="block text-pretty text-text-secondary text-caption leading-[17px]">
            {description}
          </span>
        )
      ) : null}
    </div>
  );
}

interface SettingRowProps extends SearchableProps {
  control?: ReactNode;
  icon?: ReactNode;
  explained?: boolean;
}

export function SettingRow({ control, icon, ...text }: SettingRowProps) {
  if (!matchesSearch(text)) return null;

  return (
    <div
      className={cn(
        rowSurface,
        "flex min-h-[52px] items-center justify-between gap-[14px] py-[10px]",
      )}
    >
      {icon ? (
        <span className="flex shrink-0 self-start pt-[1px] text-text-secondary [&_svg]:h-[18px] [&_svg]:w-[18px]">
          {icon}
        </span>
      ) : null}
      <RowText {...text} />
      {control ? <div className="shrink-0">{control}</div> : null}
    </div>
  );
}

interface SettingBlockProps extends SearchableProps {
  children: ReactNode;
}

export function SettingBlock({ children, ...text }: SettingBlockProps) {
  if (!matchesSearch(text)) return null;

  return (
    <div className={cn(rowSurface, "flex flex-col gap-[12px] py-[10px]")}>
      <RowText {...text} />
      {children}
    </div>
  );
}

export function SettingSection({
  label,
  action,
  children,
}: {
  label?: string;
  action?: ReactNode;
  children: ReactNode;
}) {
  return (
    <section className="flex flex-col [&:has(>[data-settings-card]>div:empty)]:hidden">
      {label ? (
        <div className="flex items-center justify-between gap-[12px] px-[2px] pb-[8px]">
          <h4 className="m-0 text-text-primary text-label font-[600] leading-[20px] tracking-[-0.005em]">
            {label}
          </h4>
          {action ? (
            <div className="mr-[4px] flex shrink-0">{action}</div>
          ) : null}
        </div>
      ) : null}
      <div
        data-settings-card
        className="rounded-[12px] bg-bg-surface dark:bg-[#242424] border border-border-primary/60 dark:border-white/[0.08] shadow-sm overflow-hidden py-[2px]"
      >
        <div className="flex flex-col divide-y divide-border-primary/30 dark:divide-white/[0.05]">
          {children}
        </div>
      </div>
    </section>
  );
}

export { SegmentedControl } from "./SegmentedControl";
