"use client";

import Link from "next/link";
import { useToast } from "@/components/feedback/ToastProvider";
import { getToolBySlug } from "@/config/tools";

export interface NextStep {
  label: string;
  toolSlug: string;
}

const STEP =
  "cursor-pointer rounded-[10px] border border-line bg-surface px-[13px] py-2 text-[13px] whitespace-nowrap transition-colors hover:border-accent hover:text-accent";

/**
 * The 「接著可以」 row shown after a tool succeeds.
 *
 * This is what makes QTools a workflow rather than a directory — finishing one
 * tool hands you the next. The prototype repeats this block in four places;
 * here it is one component fed by the registry.
 */
export function NextStepsBar({ steps }: { steps: NextStep[] }) {
  const { toast } = useToast();

  return (
    <div className="mt-[22px]">
      <div className="mb-[9px] text-[12.5px] text-ink-2">接著可以</div>
      <div className="flex flex-wrap gap-2">
        {steps.map((step) => {
          const tool = getToolBySlug(step.toolSlug);
          if (tool?.status === "available") {
            return (
              <Link
                key={step.label}
                href={`/tools/${tool.slug}`}
                className={STEP}
              >
                {step.label}
              </Link>
            );
          }
          return (
            <button
              key={step.label}
              type="button"
              onClick={() => toast(`「${tool?.name ?? step.label}」規劃中`)}
              className={STEP}
            >
              {step.label}
            </button>
          );
        })}
      </div>
    </div>
  );
}
