"use client";

import { Suspense, useCallback, useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import {
  ChevronLeft,
  ChevronRight,
  MapPin,
  Pizza,
  RotateCcw,
  Search,
  SlidersHorizontal,
} from "lucide-react";
import { menuApi } from "@/lib/api-client";
import { PIZZA_CATEGORIES } from "@/lib/constants";
import type { MenuItem, PaginationMeta } from "@/types";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { MenuCard } from "@/components/menu-card";

type SortOption = "newest" | "popular" | "price_asc" | "price_desc";

function MenuBrowseContent() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const initialSearch = searchParams.get("search") || "";
  const initialCategory = searchParams.get("category") || "";
  const initialLocation = searchParams.get("location") || "";
  const initialSort = (searchParams.get("sort") as SortOption) || "newest";
  const initialPage = Math.max(
    1,
    Number.parseInt(searchParams.get("page") || "1", 10) || 1
  );

  const [searchInput, setSearchInput] = useState(initialSearch);
  const [locationInput, setLocationInput] = useState(initialLocation);
  const [category, setCategory] = useState(initialCategory);
  const [sort, setSort] = useState<SortOption>(initialSort);
  const [page, setPage] = useState(initialPage);

  const [items, setItems] = useState<MenuItem[]>([]);
  const [pagination, setPagination] = useState<PaginationMeta>({
    total: 0,
    page: 1,
    limit: 9,
    totalPages: 1,
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const syncUrl = useCallback(
    (next: {
      search: string;
      category: string;
      location: string;
      sort: SortOption;
      page: number;
    }) => {
      const qs = new URLSearchParams();
      if (next.search.trim()) qs.set("search", next.search.trim());
      if (next.category) qs.set("category", next.category);
      if (next.location.trim()) qs.set("location", next.location.trim());
      if (next.sort && next.sort !== "newest") qs.set("sort", next.sort);
      if (next.page > 1) qs.set("page", String(next.page));
      const str = qs.toString();
      router.replace(str ? `/menu?${str}` : "/menu", { scroll: false });
    },
    [router]
  );

  const fetchMenu = useCallback(
    async (params: {
      search: string;
      category: string;
      location: string;
      sort: SortOption;
      page: number;
    }) => {
      try {
        setLoading(true);
        setError(null);
        const res = await menuApi.getPublicItems({
          search: params.search.trim() || undefined,
          category: params.category || undefined,
          location: params.location.trim() || undefined,
          sort: params.sort,
          page: params.page,
          limit: 9,
        });
        setItems(res.items || []);
        setPagination(
          res.pagination || {
            total: res.items?.length || 0,
            page: params.page,
            limit: 9,
            totalPages: 1,
          }
        );
      } catch (err) {
        setError(err instanceof Error ? err.message : "Failed to load menu items.");
      } finally {
        setLoading(false);
      }
    },
    []
  );

  useEffect(() => {
    const params = {
      search: searchParams.get("search") || "",
      category: searchParams.get("category") || "",
      location: searchParams.get("location") || "",
      sort: ((searchParams.get("sort") as SortOption) || "newest") as SortOption,
      page: Math.max(1, Number.parseInt(searchParams.get("page") || "1", 10) || 1),
    };
    const t = setTimeout(() => {
      setSearchInput(params.search);
      setCategory(params.category);
      setLocationInput(params.location);
      setSort(params.sort);
      setPage(params.page);
      void fetchMenu(params);
    }, 0);
    return () => clearTimeout(t);
  }, [searchParams, fetchMenu]);

  const handleApplyFilters = (e: React.FormEvent) => {
    e.preventDefault();
    syncUrl({
      search: searchInput,
      category,
      location: locationInput,
      sort,
      page: 1,
    });
  };

  const handleCategoryChange = (nextCategory: string) => {
    setCategory(nextCategory);
    syncUrl({
      search: searchInput,
      category: nextCategory,
      location: locationInput,
      sort,
      page: 1,
    });
  };

  const handleSortChange = (nextSort: SortOption) => {
    setSort(nextSort);
    syncUrl({
      search: searchInput,
      category,
      location: locationInput,
      sort: nextSort,
      page: 1,
    });
  };

  const handlePageChange = (nextPage: number) => {
    setPage(nextPage);
    syncUrl({
      search: searchInput,
      category,
      location: locationInput,
      sort,
      page: nextPage,
    });
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleReset = () => {
    setSearchInput("");
    setLocationInput("");
    setCategory("");
    setSort("newest");
    setPage(1);
    router.replace("/menu", { scroll: false });
  };

  const hasActiveFilters = Boolean(
    searchInput.trim() || locationInput.trim() || category || sort !== "newest"
  );

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      {/* Header */}
      <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="text-xs font-bold uppercase tracking-widest text-[#d63626]">
            PizzaHub Marketplace
          </p>
          <h1 className="mt-1 font-display text-3xl font-bold tracking-tight text-[#1a1614] sm:text-4xl">
            Browse Approved Pizza Menus
          </h1>
          <p className="mt-1 text-sm text-[#6b5e57]">
            Search by name or description, filter by category and location, or
            sort by price.
          </p>
        </div>
        {!loading && !error && (
          <p className="text-sm font-semibold text-[#6b5e57]">
            Showing {items.length} of {pagination.total} items
          </p>
        )}
      </div>

      {/* Advanced Search & Filter Bar */}
      <form
        onSubmit={handleApplyFilters}
        className="mb-8 rounded-2xl border border-[#eadfd3] bg-white p-4 shadow-xs sm:p-5"
      >
        <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-[1.5fr_1fr_1fr_auto]">
          <div className="relative">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#9c8f86]" />
            <Input
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder="Search pizza name or ingredients..."
              className="pl-10"
              aria-label="Search menu items"
            />
          </div>

          <div className="relative">
            <MapPin className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#9c8f86]" />
            <Input
              value={locationInput}
              onChange={(e) => setLocationInput(e.target.value)}
              placeholder="Filter by city or area..."
              className="pl-10"
              aria-label="Filter by location"
            />
          </div>

          <div className="relative">
            <SlidersHorizontal className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#9c8f86]" />
            <select
              value={sort}
              onChange={(e) => handleSortChange(e.target.value as SortOption)}
              aria-label="Sort menu items"
              className="h-11 w-full rounded-xl border border-[#eadfd3] bg-white pl-10 pr-3 text-sm font-medium text-[#1a1614] focus:border-[#d63626] focus:outline-none focus:ring-2 focus:ring-[#d63626]/20"
            >
              <option value="newest">Sort: Newest First</option>
              <option value="popular">Sort: Most Popular</option>
              <option value="price_asc">Price: Low to High</option>
              <option value="price_desc">Price: High to Low</option>
            </select>
          </div>

          <div className="flex gap-2">
            <Button type="submit" variant="primary" className="flex-1 lg:flex-none">
              Search
            </Button>
            {hasActiveFilters && (
              <Button
                type="button"
                variant="outline"
                onClick={handleReset}
                title="Reset all filters"
              >
                <RotateCcw className="h-4 w-4" />
                Reset
              </Button>
            )}
          </div>
        </div>

        {/* Category Pills */}
        <div className="mt-4 flex flex-wrap gap-2 border-t border-[#f3ebe2] pt-4">
          <button
            type="button"
            onClick={() => handleCategoryChange("")}
            className={`cursor-pointer rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
              category === ""
                ? "bg-[#d63626] text-white"
                : "bg-[#f7f0e8] text-[#4c413b] hover:bg-[#efe4d8]"
            }`}
          >
            All Categories
          </button>
          {PIZZA_CATEGORIES.map((cat) => (
            <button
              key={cat.name}
              type="button"
              onClick={() => handleCategoryChange(cat.name)}
              className={`cursor-pointer rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
                category === cat.name
                  ? "bg-[#d63626] text-white"
                  : "bg-[#f7f0e8] text-[#4c413b] hover:bg-[#efe4d8]"
              }`}
            >
              {cat.name}
            </button>
          ))}
        </div>
      </form>

      {/* Results */}
      {loading ? (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <div
              key={i}
              className="space-y-4 rounded-2xl border border-[#eadfd3] bg-white p-4"
            >
              <Skeleton className="aspect-[16/11] w-full" />
              <Skeleton className="h-5 w-2/3" />
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-4 w-1/2" />
            </div>
          ))}
        </div>
      ) : error ? (
        <div className="rounded-2xl border border-red-200 bg-red-50/70 p-10 text-center">
          <p className="font-semibold text-red-700">{error}</p>
          <Button
            variant="outline"
            size="sm"
            className="mt-4"
            onClick={() =>
              fetchMenu({
                search: searchInput,
                category,
                location: locationInput,
                sort,
                page,
              })
            }
          >
            Try Again
          </Button>
        </div>
      ) : items.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-[#dfd0c0] bg-[#fbf5ee] p-12 text-center">
          <Pizza className="mx-auto h-10 w-10 text-[#d63626]/60" />
          <h2 className="mt-3 font-display text-xl font-bold text-[#1a1614]">
            No Matching Pizzas Found
          </h2>
          <p className="mx-auto mt-1 max-w-md text-sm text-[#6b5e57]">
            Try adjusting your search keywords, location, or category filter to
            discover more approved menu items.
          </p>
          {hasActiveFilters && (
            <Button variant="primary" size="sm" className="mt-5" onClick={handleReset}>
              Reset All Filters
            </Button>
          )}
        </div>
      ) : (
        <>
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {items.map((item, idx) => (
              <MenuCard key={item._id} item={item} index={idx} />
            ))}
          </div>

          {/* Pagination */}
          {pagination.totalPages > 1 && (
            <div className="mt-10 flex items-center justify-center gap-2">
              <Button
                variant="outline"
                size="sm"
                disabled={page <= 1}
                onClick={() => handlePageChange(page - 1)}
              >
                <ChevronLeft className="h-4 w-4" />
                Previous
              </Button>
              <span className="px-3 text-sm font-semibold text-[#4c413b]">
                Page {pagination.page} of {pagination.totalPages}
              </span>
              <Button
                variant="outline"
                size="sm"
                disabled={page >= pagination.totalPages}
                onClick={() => handlePageChange(page + 1)}
              >
                Next
                <ChevronRight className="h-4 w-4" />
              </Button>
            </div>
          )}
        </>
      )}
    </div>
  );
}

export default function BrowseMenuPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
          <Skeleton className="mb-6 h-10 w-64" />
          <Skeleton className="mb-8 h-32 w-full" />
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 6 }).map((_, i) => (
              <Skeleton key={i} className="h-80 w-full" />
            ))}
          </div>
        </div>
      }
    >
      <MenuBrowseContent />
    </Suspense>
  );
}
