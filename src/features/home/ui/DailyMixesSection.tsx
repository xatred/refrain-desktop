import { memo } from "react";
import ScrollableRow from "@/shared/ui/ScrollableRow";
import { useTranslation } from "@/languages";
import type { DailyMix } from "../hooks/useDailyMixes";
import DailyMixCard from "./DailyMixCard";
import SectionHeading from "./SectionHeading";

export interface DailyMixesSectionProps {
  mixes: DailyMix[];
  headingMarginTop?: string;
}

function DailyMixesSection({
  mixes,
  headingMarginTop = "mt-0",
}: DailyMixesSectionProps) {
  const { t } = useTranslation();
  const visibleMixes = mixes.slice(0, 4);
  if (visibleMixes.length === 0) return null;

  return (
    <section className="flex flex-col">
      <SectionHeading
        title={t("home.dailyMixes") || "Ваши миксы"}
        marginTop={headingMarginTop}
      />

      <ScrollableRow className="flex gap-4 px-6 overflow-x-auto pb-2">
        {visibleMixes.map((mix, index) => (
          <DailyMixCard
            key={`daily-mix-${mix.id}-${index}`}
            mix={mix}
            index={index}
          />
        ))}
      </ScrollableRow>
    </section>
  );
}

export default memo(DailyMixesSection);
