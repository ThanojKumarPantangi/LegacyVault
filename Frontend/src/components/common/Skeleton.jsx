import React from "react";

export const SkeletonBlock = ({ className = "" }) => (
  <div
    className={`animate-pulse rounded-md bg-[var(--bg-subtle)] ${className}`}
    aria-hidden="true"
  />
);

export const CardGridSkeleton = ({ count = 3, cols = "sm:grid-cols-2 lg:grid-cols-3" }) => (
  <div className={`grid grid-cols-1 gap-5 ${cols}`} aria-busy="true" aria-label="Loading items">
    {Array.from({ length: count }).map((_, idx) => (
      <div
        key={idx}
        className="bg-[var(--bg-surface)] border border-[var(--border-subtle)] rounded-xl p-5 space-y-4"
      >
        <div className="flex items-center justify-between">
          <SkeletonBlock className="h-5 w-28" />
          <SkeletonBlock className="h-6 w-14" />
        </div>
        <SkeletonBlock className="h-4 w-3/4" />
        <SkeletonBlock className="h-3.5 w-full" />
        <div className="pt-3 border-t border-[var(--border-subtle)] flex items-center justify-between">
          <SkeletonBlock className="h-3.5 w-20" />
          <SkeletonBlock className="h-5 w-24" />
        </div>
      </div>
    ))}
  </div>
);

export const TableSkeleton = ({ rows = 5 }) => (
  <div
    className="bg-[var(--bg-surface)] border border-[var(--border-subtle)] rounded-xl overflow-hidden"
    aria-busy="true"
    aria-label="Loading table"
  >
    <div className="px-6 py-4 border-b border-[var(--border-subtle)] flex items-center justify-between">
      <SkeletonBlock className="h-4 w-40" />
      <SkeletonBlock className="h-5 w-20" />
    </div>
    <div className="divide-y divide-[var(--border-subtle)]">
      {Array.from({ length: rows }).map((_, idx) => (
        <div key={idx} className="px-6 py-4 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 flex-1">
            <SkeletonBlock className="h-8 w-8 rounded-full shrink-0" />
            <div className="space-y-1.5 flex-1 max-w-xs">
              <SkeletonBlock className="h-3.5 w-36" />
              <SkeletonBlock className="h-3 w-48" />
            </div>
          </div>
          <SkeletonBlock className="h-5 w-20 hidden sm:block" />
          <SkeletonBlock className="h-4 w-28 hidden md:block" />
        </div>
      ))}
    </div>
  </div>
);
