import React from "react";
import Button from "./Button.jsx";
import { ChevronLeft, ChevronRight } from "lucide-react";

const Pagination = ({ pagination, onPageChange, loading = false }) => {
  if (!pagination || pagination.totalPages <= 1) return null;

  const { page, totalPages, total } = pagination;

  return (
    <div className="px-5 py-3.5 border-t border-[var(--border-subtle)] bg-[var(--bg-surface)] flex flex-col sm:flex-row items-center justify-between gap-3 text-xs">
      <span className="text-[var(--text-muted)]">
        Page <strong className="text-[var(--text-primary)] font-mono">{page}</strong> of{" "}
        <strong className="text-[var(--text-primary)] font-mono">{totalPages}</strong>{" "}
        <span className="font-mono">({total} total)</span>
      </span>

      <div className="flex items-center gap-2">
        <Button
          variant="outline"
          size="sm"
          disabled={page <= 1 || loading}
          onClick={() => onPageChange(page - 1)}
          icon={ChevronLeft}
        >
          Previous
        </Button>
        <Button
          variant="outline"
          size="sm"
          disabled={page >= totalPages || loading}
          onClick={() => onPageChange(page + 1)}
        >
          <span className="inline-flex items-center gap-1.5 whitespace-nowrap">
            Next
            <ChevronRight className="w-3.5 h-3.5 shrink-0" />
          </span>
        </Button>
      </div>
    </div>
  );
};

export default Pagination;