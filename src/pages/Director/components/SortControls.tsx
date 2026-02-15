import { FC } from "react";
import { cn } from "@/utils/helper";

export type SortMode = "date" | "popularity";

interface SortControlsProps {
  active: SortMode;
  onChange: (mode: SortMode) => void;
}

const SortControls: FC<SortControlsProps> = ({ active, onChange }) => {
  const btnBase =
    "sm:text-sm text-xs font-semibold px-4 py-[6px] rounded-full transition-all duration-300";

  return (
    <div className="flex gap-2">
      <button
        type="button"
        className={cn(
          btnBase,
          active === "date"
            ? "bg-primary text-white"
            : "dark:bg-[#1f1f1f] bg-[#e5e5e5] dark:text-gray-300 text-gray-700 hover:opacity-80"
        )}
        onClick={() => onChange("date")}
      >
        Chronological
      </button>
      <button
        type="button"
        className={cn(
          btnBase,
          active === "popularity"
            ? "bg-primary text-white"
            : "dark:bg-[#1f1f1f] bg-[#e5e5e5] dark:text-gray-300 text-gray-700 hover:opacity-80"
        )}
        onClick={() => onChange("popularity")}
      >
        Popularity
      </button>
    </div>
  );
};

export default SortControls;
