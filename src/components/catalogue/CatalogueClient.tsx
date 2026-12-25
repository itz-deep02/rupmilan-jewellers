"use client";

import { useState, useMemo, useCallback, Suspense, type MouseEvent } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import type { ExtendedProduct, FilterState, SortOption } from "@/types";
import { getFilteredProducts, getUniqueFilterValues } from "@/lib/products";
import { useFilters } from "@/hooks/useFilters";
import { PER_PAGE, type CategoryLink } from "@/lib/catalogue";
import CatalogueProductCard from "./CatalogueProductCard";
import FilterSidebar from "./FilterSidebar";
import FilterBottomSheet from "./FilterBottomSheet";
import FilterChips from "./FilterChips";
import CategoryStrip from "./CategoryStrip";
import SortDropdown from "./SortDropdown";
import EmptyState from "./EmptyState";

interface CatalogueClientProps {
  initialProducts: ExtendedProduct[];
  categorySlug?: string;
  /** jewelleryType of the category page we are on, if any */
  categoryType?: string;
  categoryLinks?: CategoryLink[];
  totalCount?: number;
  /** address of page 1 of this list, e.g. /catalogue/bangles */
  basePath?: string;
  /** 1-based page of the list this address stands for */
  page?: number;
}

interface CatalogueBodyProps extends CatalogueClientProps {
  filters: FilterState;
  sort: SortOption;
  setFilter: (key: keyof FilterState, value: string | undefined) => void;
  setSort: (value: SortOption) => void;
  clearFilters: () => void;
  activeFilterCount: number;
  originalQuery: string | null;
}

const NO_FILTERS: FilterState = {};
const noop = () => {};

// Reads the URL filters. useSearchParams cannot run while the page is built,
// so this part only renders in the browser.
function CatalogueContent(props: CatalogueClientProps) {
  const filterState = useFilters();
  const searchParams = useSearchParams();
  const originalQuery = searchParams.get("oq") || null;
  return <CatalogueBody {...props} {...filterState} originalQuery={originalQuery} />;
}

// What the built HTML contains (and what search engines read): the same
// catalogue with no filters applied, so the product grid is in the page source.
function CatalogueStatic(props: CatalogueClientProps) {
  return (
    <CatalogueBody
      {...props}
      filters={NO_FILTERS}
      sort="popular"
      setFilter={noop}
      setSort={noop}
      clearFilters={noop}
      activeFilterCount={0}
      originalQuery={null}
    />
  );
}

function CatalogueBody({
  initialProducts,
  categorySlug,
  categoryType,
  categoryLinks = [],
  totalCount = initialProducts.length,
  basePath = "/catalogue",
  page = 1,
  filters,
  sort,
  setFilter,
  setSort,
  clearFilters,
  activeFilterCount,
  originalQuery,
}: CatalogueBodyProps) {
  const [displayedCount, setDisplayedCount] = useState(PER_PAGE);

  const filteredProducts = useMemo(
    () => getFilteredProducts(initialProducts, filters, sort),
    [initialProducts, filters, sort]
  );

  // Page 2, 3 ... only mean something for the plain list. Once a filter or a
  // different sort order is chosen we always start from the first product.
  const plainList = activeFilterCount === 0 && sort === "popular";
  const start = plainList ? (page - 1) * PER_PAGE : 0;
  const end = Math.min(start + displayedCount, filteredProducts.length);

  const displayedProducts = useMemo(
    () => filteredProducts.slice(start, end),
    [filteredProducts, start, end]
  );

  const hasMore = end < filteredProducts.length;
  const nextPageHref = `${basePath}/page/${Math.floor(end / PER_PAGE) + 1}`;

  const loadMore = useCallback((e?: MouseEvent) => {
    e?.preventDefault();
    setDisplayedCount((prev) => prev + PER_PAGE);
  }, []);

  const filterOptions = useMemo(() => getUniqueFilterValues(initialProducts), [initialProducts]);

  const handleFilterRemove = useCallback((key: keyof typeof filters) => {
    setFilter(key, undefined);
    setDisplayedCount(PER_PAGE);
  }, [setFilter]);

  const handleFilterChange = useCallback((key: keyof typeof filters, value: string | undefined) => {
    setFilter(key, value);
    setDisplayedCount(PER_PAGE);
  }, [setFilter]);

  const handleClear = useCallback(() => {
    clearFilters();
    setDisplayedCount(PER_PAGE);
  }, [clearFilters]);

  return (
    <div className="flex gap-6">
      {/* Desktop sidebar */}
      <FilterSidebar
        filters={filters}
        onFilterChange={handleFilterChange}
        onClear={handleClear}
        activeCount={activeFilterCount}
        filterOptions={filterOptions}
        categorySlug={categorySlug}
      />

      {/* Main content */}
      <div className="flex-1 min-w-0">
        {/* Search heading */}
        {filters.q && (
          <div className="mb-5">
            <p className="text-sm font-sans text-brand-muted">
              Search results for{" "}
              <span className="text-brand-heading font-medium">&ldquo;{filters.q}&rdquo;</span>
              {originalQuery && (
                <span> instead of <span className="line-through">&ldquo;{originalQuery}&rdquo;</span></span>
              )}
            </p>
          </div>
        )}

        {/* One-tap categories */}
        {!filters.q && (
          <CategoryStrip
            links={categoryLinks}
            totalCount={totalCount}
            activeType={categoryType || filters.jewelleryType}
          />
        )}

        {plainList && page > 1 && (
          <p className="mb-4 text-sm font-sans text-brand-muted">
            Page {page} &middot;{" "}
            <Link href={basePath} className="text-brand-gold underline underline-offset-2">
              See from the first design
            </Link>
          </p>
        )}

        {/* Toolbar */}
        <div className="flex items-center justify-between mb-5">
          <div className="flex items-center gap-3">
            <FilterBottomSheet
              filters={filters}
              onFilterChange={handleFilterChange}
              onClear={handleClear}
              activeCount={activeFilterCount}
              filterOptions={filterOptions}
              categorySlug={categorySlug}
            />
            <p className="text-xs font-sans text-brand-muted">
              {filteredProducts.length} product{filteredProducts.length !== 1 ? "s" : ""}
            </p>
          </div>
          <SortDropdown value={sort} onChange={setSort} />
        </div>

        {/* Filter chips */}
        <FilterChips filters={filters} onRemove={handleFilterRemove} />

        {/* Product grid */}
        {displayedProducts.length > 0 ? (
          <>
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-3 gap-3 sm:gap-4">
              {displayedProducts.map((product, index) => (
                <CatalogueProductCard key={product.id} product={product} index={index} />
              ))}
            </div>

            {/* Load more: a real link for search engines, loads in place for shoppers */}
            <div className="flex flex-col items-center gap-3 py-8">
              <p className="text-xs font-sans text-brand-muted">
                Showing {end - start} of {filteredProducts.length - start} designs
              </p>
              {hasMore &&
                (plainList ? (
                  <a href={nextPageHref} onClick={loadMore} className="inline-flex items-center justify-center px-7 py-3 rounded-full border border-brand-gold text-brand-gold font-sans text-sm font-medium hover:bg-brand-gold hover:text-white transition-colors">
                    Load more designs
                  </a>
                ) : (
                  <button type="button" onClick={loadMore} className="inline-flex items-center justify-center px-7 py-3 rounded-full border border-brand-gold text-brand-gold font-sans text-sm font-medium hover:bg-brand-gold hover:text-white transition-colors">
                    Load more designs
                  </button>
                ))}
            </div>
          </>
        ) : (
          <EmptyState onClear={handleClear} />
        )}
      </div>
    </div>
  );
}

export default function CatalogueClient(props: CatalogueClientProps) {
  return (
    <Suspense fallback={<CatalogueStatic {...props} />}>
      <CatalogueContent {...props} />
    </Suspense>
  );
}
