import { AdwShieldIcon, ThemeLogo } from "@/shared/ui";

export default function ShieldBadge() {
  return (
    <div className="relative size-[48px] shrink-0">
      <div className="absolute inset-0 flex items-center justify-center rounded-item bg-fill">
        <ThemeLogo className="h-[24px] w-[24px] rounded-[5px] object-cover" />
      </div>
      <span className="absolute -bottom-[4px] -right-[4px] flex size-[20px] items-center justify-center rounded-full bg-white text-black">
        <AdwShieldIcon size={13} />
      </span>
    </div>
  );
}
