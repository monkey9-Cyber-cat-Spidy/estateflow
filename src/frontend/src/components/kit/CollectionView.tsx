import { EmptyState } from "@/components/kit/EmptyState";
import { type FilterTab, FilterTabs } from "@/components/kit/FilterTabs";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { cn } from "@/lib/utils";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { type ReactNode, useEffect, useMemo, useState } from "react";

/**
 * CollectionView — the Collection archetype (list/table). Domain-agnostic:
 * columns + rows + optional add action + row click. Used by Orders, Products,
 * Invoices, Listings, Disputes, Expenses… across every app. Pair with FormSheet
 * for create/edit. Money/status cells are rendered by the caller's columns so the
 * suite grammar (gold money, StatusPill) stays consistent.
 *
 * L2 full-management mode (all optional, per the app-orders-l2 spec):
 * `tabs` (page-controlled filter tabs with counts) · `bulkActions` (checkbox
 * column + bulk bar; selection lives here, mutations live in the page) ·
 * `pageSize` (client-side paging + "Showing X of N" footer) · `rowChevron`
 * (hover affordance for row → detail).
 */
export type Column<T> = {
  key: string;
  header: string;
  render: (row: T) => ReactNode;
  align?: "left" | "right";
  hideOnMobile?: boolean;
  className?: string;
  /** Fixed column width (Tailwind class, e.g. "w-32"). Reserve a slot for action
   *  columns so pills/buttons form clean vertical stripes even when some rows have
   *  no action, and tighten money columns so figures anchor to a clean right edge. */
  width?: string;
};

export type CollectionTab = FilterTab;

export type BulkAction<T> = {
  key: string;
  label: string;
  icon?: ReactNode;
  /** "primary" = solid accent (the page's ONE bulk verb); default outline. */
  variant?: "primary" | "outline";
  /** Which selected rows the action applies to (e.g. Mark paid → unpaid only).
   *  The action receives only the applicable rows and disables when none apply. */
  appliesTo?: (row: T) => boolean;
  onClick: (rows: T[]) => void | Promise<void>;
};

export type CollectionViewProps<T extends { id: string | number }> = {
  title: string;
  description?: string;
  columns: Column<T>[];
  rows: T[];
  isLoading?: boolean;
  onRowClick?: (row: T) => void;
  primaryAction?: { label: string; icon?: ReactNode; onClick: () => void };
  emptyTitle?: string;
  emptyDescription?: string;
  emptyIcon?: ReactNode;
  emptyAction?: { label: string; onClick: () => void };
  className?: string;
  /** Filter tabs (controlled by the page — pass `rows` already filtered). */
  tabs?: CollectionTab[];
  activeTab?: string;
  onTabChange?: (value: string) => void;
  /** Presence enables the checkbox column + bulk bar. */
  bulkActions?: BulkAction<T>[];
  /** Idle-state hint, e.g. "Select rows to mark paid or export in bulk". */
  bulkHint?: ReactNode;
  /** Disables bulk buttons while a mutation runs. */
  busy?: boolean;
  /** Presence enables client-side paging + the "Showing X of N" footer. */
  pageSize?: number;
  /** Noun for the footer: "Showing 12 of 1,284 orders". */
  totalNoun?: string;
  /** Hover chevron action column (row → detail affordance). */
  rowChevron?: boolean;
  onSelectionChange?: (ids: Array<T["id"]>) => void;
};

/** Windowed pager: 1 … p−1 p p+1 … last. */
function pageWindow(current: number, count: number): Array<number | "…"> {
  if (count <= 7) return Array.from({ length: count }, (_, i) => i + 1);
  const wanted = [1, current - 1, current, current + 1, count]
    .filter((p) => p >= 1 && p <= count)
    .sort((a, b) => a - b);
  const out: Array<number | "…"> = [];
  let prev = 0;
  for (const p of wanted) {
    if (p === prev) continue;
    if (prev && p - prev > 1) out.push("…");
    out.push(p);
    prev = p;
  }
  return out;
}

export function CollectionView<T extends { id: string | number }>({
  title,
  description,
  columns,
  rows,
  isLoading,
  onRowClick,
  primaryAction,
  emptyTitle = "Nothing here yet",
  emptyDescription,
  emptyIcon,
  emptyAction,
  className,
  tabs,
  activeTab,
  onTabChange,
  bulkActions,
  bulkHint = "Select rows to act on them in bulk",
  busy,
  pageSize,
  totalNoun = "items",
  rowChevron,
  onSelectionChange,
}: CollectionViewProps<T>) {
  const selectable = !!bulkActions?.length;
  const [selected, setSelected] = useState<Set<T["id"]>>(() => new Set());
  const [page, setPage] = useState(1);

  const updateSelection = (next: Set<T["id"]>) => {
    setSelected(next);
    onSelectionChange?.(Array.from(next));
  };

  // Tab change = a different working set: clear selection, restart paging.
  // biome-ignore lint/correctness/useExhaustiveDependencies: reset on tab identity only
  useEffect(() => {
    setSelected(new Set());
    setPage(1);
  }, [activeTab]);

  // Prune selection to rows that still exist (mutations move rows out of a
  // filtered set) and clamp the page when the set shrinks.
  const rowIds = useMemo(() => new Set(rows.map((r) => r.id)), [rows]);
  useEffect(() => {
    setSelected((prev) => {
      if (prev.size === 0) return prev;
      const pruned = new Set([...prev].filter((id) => rowIds.has(id)));
      return pruned.size === prev.size ? prev : pruned;
    });
  }, [rowIds]);
  const pageCount = pageSize
    ? Math.max(1, Math.ceil(rows.length / pageSize))
    : 1;
  useEffect(() => {
    setPage((p) => Math.min(p, pageCount));
  }, [pageCount]);

  const pagedRows = pageSize
    ? rows.slice((page - 1) * pageSize, page * pageSize)
    : rows;
  const selectedRows = useMemo(
    () => rows.filter((r) => selected.has(r.id)),
    [rows, selected],
  );
  const allPageSelected =
    pagedRows.length > 0 && pagedRows.every((r) => selected.has(r.id));
  const somePageSelected = pagedRows.some((r) => selected.has(r.id));

  const togglePage = () => {
    const next = new Set(selected);
    if (allPageSelected) for (const r of pagedRows) next.delete(r.id);
    else for (const r of pagedRows) next.add(r.id);
    updateSelection(next);
  };
  const toggleRow = (row: T) => {
    const next = new Set(selected);
    if (next.has(row.id)) next.delete(row.id);
    else next.add(row.id);
    updateSelection(next);
  };
  const runBulk = async (action: BulkAction<T>) => {
    const applicable = action.appliesTo
      ? selectedRows.filter(action.appliesTo)
      : selectedRows;
    if (applicable.length === 0) return;
    await action.onClick(applicable);
    updateSelection(new Set());
  };

  const hasSelection = selected.size > 0;
  const showTabs =
    tabs && tabs.length > 0 && activeTab !== undefined && onTabChange;
  const showBulkBar = selectable && !isLoading && rows.length > 0;

  return (
    <div className={cn("space-y-6", className)}>
      <header className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl font-semibold tracking-tight text-foreground">
            {title}
          </h1>
          {description && (
            <p className="mt-0.5 text-sm text-muted-foreground">
              {description}
            </p>
          )}
        </div>
        {primaryAction && (
          <Button onClick={primaryAction.onClick} className="gap-1.5">
            {primaryAction.icon}
            {primaryAction.label}
          </Button>
        )}
      </header>

      {showTabs && (
        <FilterTabs
          variant="toolbar"
          tabs={tabs}
          value={activeTab}
          onChange={onTabChange}
          aria-label={`Filter ${totalNoun}`}
        />
      )}

      {showBulkBar && (
        <div className="hidden items-center gap-3 rounded-control border border-primary/20 bg-accent-tint px-4 py-2.5 sm:flex">
          {hasSelection ? (
            <>
              <span className="text-[12.5px] font-semibold text-accent-deep">
                {selected.size} selected
              </span>
              <div className="ml-auto flex items-center gap-2">
                {bulkActions?.map((a) => {
                  const applicable = a.appliesTo
                    ? selectedRows.filter(a.appliesTo).length
                    : selectedRows.length;
                  return (
                    <Button
                      key={a.key}
                      variant={a.variant === "primary" ? "default" : "outline"}
                      disabled={busy || applicable === 0}
                      onClick={() => void runBulk(a)}
                      className="gap-1.5"
                    >
                      {a.icon}
                      {a.label}
                    </Button>
                  );
                })}
                <Button
                  variant="ghost"
                  disabled={busy}
                  onClick={() => updateSelection(new Set())}
                >
                  Clear
                </Button>
              </div>
            </>
          ) : (
            <>
              <Checkbox disabled aria-hidden className="bg-card" />
              <span className="text-[12.5px] text-accent-deep">{bulkHint}</span>
              <div className="pointer-events-none ml-auto flex items-center gap-2 opacity-50">
                {bulkActions?.map((a) => (
                  <Button
                    key={a.key}
                    variant={a.variant === "primary" ? "default" : "outline"}
                    tabIndex={-1}
                    className="gap-1.5"
                  >
                    {a.icon}
                    {a.label}
                  </Button>
                ))}
              </div>
            </>
          )}
        </div>
      )}

      <div className="overflow-hidden rounded-card border border-border bg-card">
        {isLoading ? (
          <div className="space-y-2 p-4">
            {[0, 1, 2, 3].map((i) => (
              <div
                key={i}
                className="h-10 animate-pulse rounded-control bg-muted/60"
              />
            ))}
          </div>
        ) : rows.length === 0 ? (
          <div className="p-10">
            <EmptyState
              title={emptyTitle}
              description={emptyDescription}
              icon={emptyIcon}
              action={emptyAction}
            />
          </div>
        ) : (
          <>
            <Table>
              <TableHeader>
                <TableRow>
                  {selectable && (
                    <TableHead className="hidden w-11 pl-4 sm:table-cell">
                      <Checkbox
                        checked={
                          allPageSelected
                            ? true
                            : somePageSelected
                              ? "indeterminate"
                              : false
                        }
                        onCheckedChange={togglePage}
                        aria-label="Select all rows on this page"
                      />
                    </TableHead>
                  )}
                  {columns.map((c) => (
                    <TableHead
                      key={c.key}
                      className={cn(
                        c.align === "right" && "text-right",
                        c.hideOnMobile && "hidden sm:table-cell",
                        c.width,
                      )}
                    >
                      {c.header}
                    </TableHead>
                  ))}
                  {rowChevron && <TableHead className="w-[52px]" />}
                </TableRow>
              </TableHeader>
              <TableBody>
                {pagedRows.map((row) => (
                  <TableRow
                    key={row.id}
                    onClick={onRowClick ? () => onRowClick(row) : undefined}
                    role={onRowClick ? "button" : undefined}
                    tabIndex={onRowClick ? 0 : undefined}
                    onKeyDown={
                      onRowClick
                        ? (e) => {
                            if (e.key === "Enter" || e.key === " ") {
                              e.preventDefault();
                              onRowClick(row);
                            }
                          }
                        : undefined
                    }
                    className={cn(
                      "group",
                      onRowClick &&
                        "cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset",
                    )}
                  >
                    {selectable && (
                      <TableCell
                        className="hidden w-11 pl-4 sm:table-cell"
                        onClick={(e) => e.stopPropagation()}
                        onKeyDown={(e) => e.stopPropagation()}
                      >
                        <Checkbox
                          checked={selected.has(row.id)}
                          onCheckedChange={() => toggleRow(row)}
                          aria-label="Select row"
                        />
                      </TableCell>
                    )}
                    {columns.map((c) => (
                      <TableCell
                        key={c.key}
                        className={cn(
                          c.align === "right" && "text-right",
                          c.hideOnMobile && "hidden sm:table-cell",
                          c.width,
                          c.className,
                        )}
                      >
                        {c.render(row)}
                      </TableCell>
                    ))}
                    {rowChevron && (
                      <TableCell className="w-[52px] text-right">
                        <ChevronRight
                          className="ml-auto size-4 text-muted-foreground opacity-0 transition-opacity group-hover:opacity-100"
                          aria-hidden
                        />
                      </TableCell>
                    )}
                  </TableRow>
                ))}
              </TableBody>
            </Table>
            {pageSize !== undefined && (
              <div className="flex flex-wrap items-center gap-3 border-t border-border bg-muted/30 px-4 py-2.5">
                <span className="text-[12.5px] text-muted-foreground">
                  Showing{" "}
                  <b className="font-display font-semibold text-foreground">
                    {pagedRows.length}
                  </b>{" "}
                  of{" "}
                  <b className="font-display font-semibold text-foreground">
                    {rows.length.toLocaleString()}
                  </b>{" "}
                  {totalNoun}
                </span>
                {pageCount > 1 && (
                  <nav
                    className="ml-auto flex items-center gap-1"
                    aria-label="Pagination"
                  >
                    <Button
                      variant="ghost"
                      className="h-[30px] px-2"
                      disabled={page === 1}
                      onClick={() => setPage((p) => Math.max(1, p - 1))}
                      aria-label="Previous page"
                    >
                      <ChevronLeft className="size-4" />
                    </Button>
                    {pageWindow(page, pageCount).map((p, i) =>
                      p === "…" ? (
                        <span
                          // biome-ignore lint/suspicious/noArrayIndexKey: ellipses are positional
                          key={`el-${i}`}
                          className="px-0.5 text-muted-foreground/50"
                        >
                          …
                        </span>
                      ) : (
                        <Button
                          key={p}
                          variant={p === page ? "default" : "ghost"}
                          className="h-[30px] min-w-[30px] px-2 font-display"
                          onClick={() => setPage(p)}
                          aria-current={p === page ? "page" : undefined}
                        >
                          {p}
                        </Button>
                      ),
                    )}
                    <Button
                      variant="ghost"
                      className="h-[30px] px-2"
                      disabled={page === pageCount}
                      onClick={() => setPage((p) => Math.min(pageCount, p + 1))}
                      aria-label="Next page"
                    >
                      <ChevronRight className="size-4" />
                    </Button>
                  </nav>
                )}
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
