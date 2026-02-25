import React from "react";
import { t } from "@i18n";
import { translateStatLabel } from "./utils";

export default function TopList({ title, items }) {
  return (
    <div className="rounded-xl border border-white/10 bg-white/[0.02] p-4">
      <h4 className="text-sm font-extrabold uppercase tracking-[0.14em] text-white/90">{title}</h4>
      <div className="mt-3 space-y-2">
        {Array.isArray(items) && items.length ? (
          items.slice(0, 8).map((item) => (
            <div
              key={`${title}-${item.label}`}
              className="flex items-center justify-between rounded-lg border border-white/5 bg-black/20 px-3 py-2 text-xs"
            >
              <span className="max-w-[70%] truncate text-slate-300">{translateStatLabel(item.label)}</span>
              <span className="font-bold text-cyan-300">{item.count}</span>
            </div>
          ))
        ) : (
          <div className="rounded-lg border border-dashed border-white/10 px-3 py-2 text-xs text-slate-500">
            {t("Aucune donnée.")}
          </div>
        )}
      </div>
    </div>
  );
}
