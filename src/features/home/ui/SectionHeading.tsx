import type { ReactNode } from "react";

export interface SectionHeadingProps {
  title: string;
  subtitle?: string;
  icon?: ReactNode;
  badge?: ReactNode;
  marginTop?: string;
}

export function SectionHeading({
  title,
  subtitle,
  badge,
  marginTop = "mt-8",
}: SectionHeadingProps) {
  return (
    <div className={`${marginTop} px-6 mb-3 flex items-center justify-between`}>
      <div className="flex flex-col gap-0.5">
        <div className="flex items-center gap-2.5">
          <h2 className="text-text-primary text-[22px] font-bold tracking-tight m-0 leading-tight">
            {title}
          </h2>
          {badge}
        </div>
        {subtitle && (
          <p className="text-[13px] text-text-secondary m-0 mt-0.5 font-normal">
            {subtitle}
          </p>
        )}
      </div>
    </div>
  );
}

export default SectionHeading;
