"use client";

import React from "react";
import { PaginationMeta } from "@/types";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Pagination,
  PaginationContent,
  PaginationItem,
  PaginationNext,
  PaginationPrevious,
} from "@/components/ui/pagination";

const PAGE_SIZES = [5, 10, 20, 50, 100];

interface TablePaginationProps {
  meta: PaginationMeta;
  page: number;
  limit: number;
  onPageChange: (page: number) => void;
  onLimitChange: (limit: number) => void;
}

export function TablePagination({
  meta,
  page,
  limit,
  onPageChange,
  onLimitChange,
}: TablePaginationProps) {
  if (meta.total === 0) return null;

  const start = (meta.page - 1) * limit + 1;
  const end = Math.min(meta.page * limit, meta.total);

  return (
    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 pt-1">
      <div className="flex items-center gap-3 text-xs text-muted-foreground">
        <div className="flex items-center gap-2">
          <span>Rows per page</span>
          <Select
            value={String(limit)}
            onValueChange={(val) => {
              const nextLimit = Number(val ?? 5);
              onLimitChange(nextLimit);
              onPageChange(1);
            }}
          >
            <SelectTrigger size="sm" className="w-[70px]">
              <SelectValue>{limit}</SelectValue>
            </SelectTrigger>
            <SelectContent>
              {PAGE_SIZES.map((size) => (
                <SelectItem key={size} value={String(size)}>
                  {size}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <span className="tabular-nums">
          Showing {start}–{end} of {meta.total}
        </span>
      </div>

      <div className="flex items-center justify-between sm:justify-end gap-3">
        <span className="text-xs text-muted-foreground tabular-nums">
          Page {meta.page} of {meta.totalPages}
        </span>
        <Pagination className="w-auto mx-0">
          <PaginationContent>
            <PaginationItem>
              <PaginationPrevious
                href="#"
                onClick={(e) => {
                  e.preventDefault();
                  if (page > 1) onPageChange(page - 1);
                }}
                aria-disabled={page <= 1}
                className={page <= 1 ? "pointer-events-none opacity-50" : ""}
              />
            </PaginationItem>
            <PaginationItem>
              <PaginationNext
                href="#"
                onClick={(e) => {
                  e.preventDefault();
                  if (page < meta.totalPages) onPageChange(page + 1);
                }}
                aria-disabled={page >= meta.totalPages}
                className={page >= meta.totalPages ? "pointer-events-none opacity-50" : ""}
              />
            </PaginationItem>
          </PaginationContent>
        </Pagination>
      </div>
    </div>
  );
}
