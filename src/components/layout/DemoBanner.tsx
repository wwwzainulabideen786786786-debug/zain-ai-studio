import React from "react";
import { Info } from "lucide-react";
import { cn } from "@/lib/utils";

export function DemoBanner({
  title,
  description,
  className,
}: {
  title: string;
  description: string;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "mb-5 flex items-start gap-3 rounded-xl border border-amber-400/20 bg-amber-500/[0.07] px-4 py-3 text-xs leading-relaxed text-amber-100/90",
        className
      )}
    >
      <Info className="mt-0.5 h-4 w-4 shrink-0 text-amber-400" />
      <div>
        <span className="font-semibold text-amber-300">{title}: </span>
        <span className="text-amber-100/80">{description}</span>
      </div>
    </div>
  );
}
