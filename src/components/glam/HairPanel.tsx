"use client";

// БЛОК 4 «Причёска» (v1.20.0): пресеты укладок — от свадебных до вечерних.
// «Не менять» — по умолчанию: тогда промпт ведёт себя как раньше (только макияж).
// Тексты промпта живут в makeup.ts (HAIRSTYLES), названия — в i18n (hair.<id>).

import { cn } from "@/lib/utils";
import { HAIRSTYLES } from "@/lib/makeup";
import { hairLabel } from "@/lib/i18n";
import { useLang } from "./AuthGate";

interface HairPanelProps {
  hair: string;
  onChange: (id: string) => void;
}

export function HairPanel({ hair, onChange }: HairPanelProps) {
  const { lang } = useLang();
  return (
    <div className="flex flex-wrap gap-2">
      {HAIRSTYLES.map((h) => (
        <button
          key={h.id}
          type="button"
          onClick={() => onChange(h.id)}
          aria-pressed={hair === h.id}
          data-testid={`hair-${h.id}`}
          className={cn(
            "h-12 rounded-full border px-5 text-xl font-semibold transition-all active:scale-95",
            hair === h.id
              ? "border-transparent bg-gradient-to-r from-[#D4A437] to-[#F6B93B] text-[#043E21] shadow-md shadow-[#032916]/40"
              : "border-[#E9DCC3] bg-[#F8F1E1] text-[#6F4E37] hover:bg-[#FFF8EA]"
          )}
        >
          {hairLabel(lang, h.id)}
        </button>
      ))}
    </div>
  );
}
