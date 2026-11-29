import type { SelectOption } from "@/shared/ui/Select";
import type { Locale } from "./locale";

export const LOCALE_OPTIONS: SelectOption<Locale>[] = [
  {
    value: "ru",
    label: "Русский",
  },
  {
    value: "en",
    label: "English",
  },
];
