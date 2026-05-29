"use client";

import { Check } from "lucide-react";
import React from "react";

interface Step {
  id: number;
  label: string;
}

interface ProgressiveStepLayoutProps {
  currentStep: number;
  totalSteps: number;
  steps: Step[];
  progressCopy: string;
  children: React.ReactNode;
}

export default function ProgressiveStepLayout({
  currentStep,
  totalSteps,
  steps,
  progressCopy,
  children,
}: ProgressiveStepLayoutProps) {
  return (
    <div className="space-y-6">
      {/* Top Glass Progress Panel */}
      <div className="glass rounded-[28px] p-5 text-left border border-line bg-surface-raised/40">
        <div className="mb-3 flex items-center justify-between text-[11px] uppercase tracking-[0.18em] text-text-subtle font-semibold">
          <span>Brief Status</span>
          <span className="gold-gradient-text font-bold">
            Schritt {currentStep}/{totalSteps}
          </span>
        </div>
        <div className="mb-4 h-2 overflow-hidden rounded-full bg-surface">
          <div
            className="h-full rounded-full gold-gradient-bg transition-all duration-300"
            style={{ width: `${(currentStep / totalSteps) * 100}%` }}
          />
        </div>
        <p className="text-[13px] leading-relaxed text-text-muted">{progressCopy}</p>
      </div>

      {/* Horizontal Steps Badges */}
      <div className="flex flex-wrap items-center gap-3">
        {steps.map((item) => (
          <div key={item.id} className="flex items-center gap-3">
            <div
              className={`flex h-8 min-w-8 items-center justify-center rounded-full px-3 text-[11px] font-bold transition-all ${
                item.id < currentStep
                  ? "bg-accent-emerald text-white"
                  : item.id === currentStep
                  ? "bg-foreground text-background"
                  : "border border-line bg-surface text-text-muted"
              }`}
            >
              {item.id < currentStep ? <Check className="h-3.5 w-3.5" /> : item.id}
            </div>
            <span
              className={`text-[12px] font-semibold ${
                item.id === currentStep ? "text-foreground font-bold" : "text-text-muted"
              }`}
            >
              {item.label}
            </span>
          </div>
        ))}
      </div>

      {/* Children Form Step Body */}
      <div className="mt-4">{children}</div>
    </div>
  );
}
