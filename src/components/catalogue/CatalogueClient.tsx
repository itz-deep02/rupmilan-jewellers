"use client";

import { useState, useMemo, useCallback, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import type { ExtendedProduct, FilterState, SortOption } from "@/types";
import { getFilteredProducts, getUniqueFilterValues } from "@/lib/products";
import { useFilters } from "@/hooks/useFilters";
import { useInfiniteScroll } from "@/hooks/useInfiniteScroll";
import CatalogueProductCard from "./CatalogueProductCard";
import FilterSidebar from "./FilterSidebar";
import FilterBottomSheet from "./FilterBottomSheet";
import FilterChips from "./FilterChips";
import CategoryStrip from "./CategoryStrip";
import SortDropdown from "./SortDropdown";
import EmptyState from "./EmptyState";

const ITEMS_PER_PAGE = 12;

interface CatalogueClientProps {
  initialProducts: ExtendedProduct[];
  categoryName?: string;
  categorySlug?: string;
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
  filters,
  sort,
  setFilter,
  setSort,
  clearFilters,
  activeFilterCount,
  originalQuery,
}: CatalogueBodyProps) {
  const [displayedCount, setDisplayedCount] = useState(ITEMS_PER_PAGE);

  const filteredProducts = useMemo(
    () => getFilteredProducts(initialProducts, filters, sort),
    [initialProducts, filters, sort]
  );

  const displayedProducts = useMemo(
    () => filteredProducts.slice(0, displayedCount),
    [filteredProducts, displayedCount]
  );

  const hasMore = displayedCount < filteredProducts.length;

  const loadMore = useCallback(() => {
    setDisplayedCount((prev) => prev + ITEMS_PER_PAGE);
  }, []);

  const sentinelRef = useInfiniteScroll({ onLoadMore: loadMore, hasMore });

  const filterOptions = useMemo(() => getUniqueFilterValues(initialProducts), [initialProducts]);

  const handleFilterRemove = useCallback((key: keyof typeof filters) => {
    setFilter(key, undefined);
    setDisplayedCount(ITEMS_PER_PAGE);
  }, [setFilter]);

  const handleFilterChange = useCallback((key: keyof typeof filters, value: string | undefined) => {
    setFilter(key, value);
    setDisplayedCount(ITEMS_PER_PAGE);
  }, [setFilter]);

  const handleClear = useCallback(() => {
    clearFilters();
    setDisplayedCount(ITEMS_PER_PAGE);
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
        {!categorySlug && !filters.q && (
          <CategoryStrip
            products={initialProducts}
            active={filters.jewelleryType}
            onSelect={(type) => handleFilterChange("jewelleryType", type)}
          />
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

            {/* Infinite scroll sentinel */}
            {hasMore && (
              <div ref={sentinelRef} className="flex justify-center py-8">
                <div className="flex gap-1">
                  {[0, 1, 2].map(i => (
                    <div key={i} className="w-2 h-2 rounded-full bg-brand-gold/40 animate-pulse" style={{ animationDelay: `${i * 150}ms` }} />
                  ))}
                </div>
              </div>
            )}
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
