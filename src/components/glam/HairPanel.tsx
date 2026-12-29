"use client";

// БЛОК 4 «Причёски и стрижки» (v1.20.0; два отдела на вкладках с v1.22.0).
// «Не менять» — всегда наверху: сбрасывает блок в поведение «как раньше»
// (тогда промпт ведёт себя как раньше — только макияж).
// Вкладка «Причёски» — укладки без изменения длины (v1.20.0/v1.21.0);
// вкладка «Стрижки» (v1.22.0) — смена длины и формы, модель честно
// укорачивает волосы (страховка «не менять длину» к ним не применяется).
// Тексты промпта живут в makeup.ts (HAIRSTYLES, поле kind), названия —
// в i18n (hair.<id>); вкладки — hair.tabStyles / hair.tabCuts.

import { useState } from "react";
import { cn } from "@/lib/utils";
import { HAIRSTYLES } from "@/lib/makeup";
import { hairLabel } from "@/lib/i18n";
import { useLang } from "./AuthGate";

interface HairPanelProps {
  hair: string;
  onChange: (id: string) => void;
}

type HairTab = "styles" | "cuts";

export function HairPanel({ hair, onChange }: HairPanelProps) {
  const { lang } = useLang();
  // стартовая вкладка — та, где лежит текущий выбор (после возврата на вкладку
  // выбранный пресет не «теряется»)
  const [tab, setTab] = useState<HairTab>(() =>
    HAIRSTYLES.find((h) => h.id === hair)?.kind === "cut" ? "cuts" : "styles"
  );
  const list = HAIRSTYLES.filter(
    (h) => h.id !== "keep" && (tab === "cuts" ? h.kind === "cut" : h.kind !== "cut")
  );
  return (
    <div>
      {/* «Не менять» — всегда видно, на любой вкладке */}
      <div className="flex flex-wrap gap-2">
        {HAIRSTYLES.filter((h) => h.id === "keep").map((h) => (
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

      {/* переключатель отделов (v1.22.0) */}
      <div className="mb-3 mt-3 inline-flex rounded-full border border-[#E9DCC3] bg-[#F8F1E1] p-1">
        {(["styles", "cuts"] as HairTab[]).map((tb) => (
          <button
            key={tb}
            type="button"
            onClick={() => setTab(tb)}
            data-testid={`hairtab-${tb}`}
            aria-pressed={tab === tb}
            className={cn(
              "h-10 rounded-full px-5 text-lg font-semibold transition-all active:scale-95",
              tab === tb
                ? "bg-gradient-to-r from-[#D4A437] to-[#F6B93B] text-[#043E21] shadow shadow-[#032916]/30"
                : "text-[#6F4E37] hover:bg-[#FFF8EA]"
            )}
          >
            {hairLabel(lang, tb === "styles" ? "tabStyles" : "tabCuts")}
          </button>
        ))}
      </div>

      {/* пресеты выбранного отдела */}
      <div className="flex flex-wrap gap-2">
        {list.map((h) => (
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

      {/* честная подсказка под стрижками: длина реально меняется */}
      {tab === "cuts" ? (
        <p className="mt-3 text-sm text-muted-foreground">
          {hairLabel(lang, "cutsHint")}
        </p>
      ) : null}
    </div>
  );
}
