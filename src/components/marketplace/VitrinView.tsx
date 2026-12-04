"use client";

import React, { useMemo, useState } from "react";
import {
  ArrowUpDown,
  BookOpen,
  CheckCircle2,
  Coffee,
  Cpu,
  FlaskConical,
  Gift,
  Heart,
  LayoutGrid,
  MapPin,
  MessageCircle,
  Recycle,
  RotateCcw,
  Shirt,
  SlidersHorizontal,
  Sparkles,
  X,
} from "lucide-react";
import {
  CAMPUS_HANDOVER_POINTS,
  CATEGORIES,
  PRODUCT_CONDITIONS,
} from "@/lib/constants";
import {
  CampusHandoverPoint,
  ProductCategory,
  ProductCondition,
  ProductItem,
} from "@/types";
import { useApp } from "@/context/AppContext";
import { getConditionConfig, getInitials } from "@/lib/utils";
import {
  formatLocalizedPrice,
  getLocalizedCategoryLabel,
  getLocalizedCategoryShortLabel,
  getLocalizedConditionLabel,
  getLocalizedDepartment,
  getLocalizedHandoverName,
  getLocalizedHandoverZone,
  Language,
} from "@/lib/i18n";

type SortOption = "newest" | "price_asc" | "price_desc" | "free_only";
type PriceTypeFilter = "all" | "paid" | "free" | "borrow";

export function VitrinView() {
  const {
    lang,
    t,
    products,
    currentUser,
    searchQuery,
    setSearchQuery,
    toggleFavoriteProduct,
    setSelectedProduct,
    openAddListingModal,
    setActiveMainTab,
  } = useApp();

  const [selectedCategory, setSelectedCategory] =
    useState<ProductCategory>("all");
  const [sortBy, setSortBy] = useState<SortOption>("newest");
  const [selectedConditions, setSelectedConditions] = useState<
    ProductCondition[]
  >([]);
  const [priceType, setPriceType] = useState<PriceTypeFilter>("all");
  const [selectedHandover, setSelectedHandover] = useState<
    CampusHandoverPoint | "all"
  >("all");
  const [onlyFavorites, setOnlyFavorites] = useState(false);
  const [isFilterDrawerOpen, setIsFilterDrawerOpen] = useState(false);

  const toggleCondition = (cond: ProductCondition) => {
    setSelectedConditions((prev) =>
      prev.includes(cond) ? prev.filter((c) => c !== cond) : [...prev, cond]
    );
  };

  const resetFilters = () => {
    setSelectedCategory("all");
    setSortBy("newest");
    setSelectedConditions([]);
    setPriceType("all");
    setSelectedHandover("all");
    setOnlyFavorites(false);
    setSearchQuery("");
  };

  const activeFilterCount =
    (priceType !== "all" ? 1 : 0) +
    selectedConditions.length +
    (selectedHandover !== "all" ? 1 : 0) +
    (onlyFavorites ? 1 : 0);

  const getCategoryIcon = (iconName: string) => {
    switch (iconName) {
      case "BookOpen":
        return <BookOpen className="w-4 h-4" />;
      case "FlaskConical":
        return <FlaskConical className="w-4 h-4" />;
      case "Cpu":
        return <Cpu className="w-4 h-4" />;
      case "Coffee":
        return <Coffee className="w-4 h-4" />;
      case "Shirt":
        return <Shirt className="w-4 h-4" />;
      default:
        return <LayoutGrid className="w-4 h-4" />;
    }
  };

  const filteredProducts = useMemo(() => {
    let list = [...products];

    if (selectedCategory !== "all") {
      list = list.filter((p) => p.category === selectedCategory);
    }

    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase().trim();
      list = list.filter(
        (p) =>
          p.title.toLowerCase().includes(q) ||
          p.description.toLowerCase().includes(q) ||
          p.sellerDepartment.toLowerCase().includes(q) ||
          p.sellerName.toLowerCase().includes(q) ||
          (p.courseCode && p.courseCode.toLowerCase().includes(q)) ||
          p.handoverPoint.toLowerCase().includes(q)
      );
    }

    if (selectedConditions.length > 0) {
      list = list.filter((p) => selectedConditions.includes(p.condition));
    }

    if (priceType === "borrow") {
      list = list.filter((p) => p.listingType === "borrow");
    } else if (priceType === "free" || sortBy === "free_only") {
      list = list.filter(
        (p) => (p.isFree || p.price === 0) && p.listingType !== "borrow"
      );
    } else if (priceType === "paid") {
      list = list.filter((p) => !p.isFree && p.price > 0);
    }

    if (selectedHandover !== "all") {
      list = list.filter((p) => p.handoverPoint === selectedHandover);
    }

    if (onlyFavorites && currentUser) {
      list = list.filter((p) => p.favoritedBy.includes(currentUser.id));
    }

    if (sortBy === "price_asc") {
      list.sort((a, b) => a.price - b.price);
    } else if (sortBy === "price_desc") {
      list.sort((a, b) => b.price - a.price);
    }

    return list;
  }, [
    products,
    selectedCategory,
    searchQuery,
    selectedConditions,
    priceType,
    selectedHandover,
    onlyFavorites,
    sortBy,
    currentUser,
  ]);

  const freeProductsCount = products.filter(
    (p) => p.isFree || p.price === 0
  ).length;

  return (
    <div className="space-y-6">
      {/* Top Sustainability & Marketplace Hero Banner */}
      <div className="rounded-3xl bg-gradient-to-r from-slate-900 via-slate-800 to-emerald-950 text-white p-6 sm:p-8 shadow-sm border border-slate-800 relative overflow-hidden">
        <div className="absolute -right-12 -bottom-16 w-72 h-72 bg-emerald-500/15 rounded-full blur-2xl pointer-events-none" />
        <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="max-w-2xl space-y-2.5">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 text-xs font-bold px-2.5 py-1 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                <Recycle className="w-3.5 h-3.5" />
                <span>
                  {t("AGU Sümer Kampüsü Vitrin", "AGU Sümer Campus Marketplace")}
                </span>
              </span>
              <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-rose-500/20 text-rose-200 border border-rose-400/30">
                {t("SDG 4: Nitelikli Eğitim", "SDG 4: Quality Education")}
              </span>
              <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-amber-500/20 text-amber-200 border border-amber-400/30">
                {t("SDG 12: Sorumlu Tüketim", "SDG 12: Responsible Consumption")}
              </span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
              {t(
                "Kampüs İçi Ders Kitabı, Lab Ekipmanı ve Yaşam Vitrini",
                "Campus Textbooks, Lab Gear & Student Essentials"
              )}
            </h1>
            <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
              {lang === "en" ? (
                <>
                  Zero shipping hassle!{" "}
                  <strong className="text-white">Make an Offer</strong>,{" "}
                  <strong className="text-white">Ask a Question</strong>, or{" "}
                  <strong className="text-white">Reserve</strong> items for
                  in-person pickup at{" "}
                  <strong className="text-emerald-300">
                    Library Entrance / Çelik Cafe
                  </strong>
                  .
                </>
              ) : (
                <>
                  Kargo beklemek yok! Beğendiğin ürüne{" "}
                  <strong className="text-white">Teklif Ver</strong>,{" "}
                  <strong className="text-white">Soru Sor</strong> veya{" "}
                  <strong className="text-emerald-300">
                    Kütüphane Önü / Çelik Kafe
                  </strong>{" "}
                  için hemen{" "}
                  <strong className="text-white">Ayırt / Rezerve Et</strong>.
                </>
              )}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <div className="px-4 py-3 rounded-2xl bg-white/10 backdrop-blur-sm border border-white/15 text-center">
              <div className="text-xl font-extrabold text-emerald-400">
                {products.length}
              </div>
              <div className="text-[11px] text-slate-300">
                {t("Aktif Vitrin İlanı", "Active Listings")}
              </div>
            </div>
            <div className="px-4 py-3 rounded-2xl bg-emerald-500/20 backdrop-blur-sm border border-emerald-400/30 text-center">
              <div className="text-xl font-extrabold text-emerald-300">
                {freeProductsCount}
              </div>
              <div className="text-[11px] text-emerald-100">
                {t("Ücretsiz / Ödünç Ürün", "Free / Borrow Items")}
              </div>
            </div>
            <button
              type="button"
              onClick={() => setActiveMainTab("wishboard")}
              className="px-4 py-3 rounded-2xl bg-white text-slate-900 hover:bg-emerald-50 font-bold text-xs shadow-sm transition-colors cursor-pointer"
            >
              {t("Aradığını Bulamadın mı?", "Can't find what you need?")}{" "}
              <br />
              <span className="text-emerald-600 font-extrabold">
                📌 {t("İhtiyaç Panosuna Git →", "Go to Wishboard →")}
              </span>
            </button>
          </div>
        </div>
      </div>

      {/* Horizontal Category Pills Bar */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1 no-scrollbar">
        {CATEGORIES.map((cat) => {
          const isSelected = selectedCategory === cat.id;
          const count =
            cat.id === "all"
              ? products.length
              : products.filter((p) => p.category === cat.id).length;
          return (
            <button
              key={cat.id}
              type="button"
              onClick={() => setSelectedCategory(cat.id)}
              className={`flex items-center gap-2 px-4 py-2.5 rounded-2xl text-xs sm:text-sm font-semibold whitespace-nowrap border transition-all cursor-pointer ${
                isSelected
                  ? "bg-slate-900 text-white border-slate-900 shadow-sm"
                  : "bg-white text-slate-700 border-slate-200 hover:border-emerald-400 hover:bg-emerald-50/30"
              }`}
            >
              <span
                className={isSelected ? "text-emerald-400" : "text-emerald-600"}
              >
                {getCategoryIcon(cat.iconName)}
              </span>
              <span>{getLocalizedCategoryLabel(cat.id, lang)}</span>
              <span
                className={`text-[11px] px-1.5 py-0.5 rounded-full font-bold ${
                  isSelected
                    ? "bg-white/20 text-white"
                    : "bg-slate-100 text-slate-600"
                }`}
              >
                {count}
              </span>
            </button>
          );
        })}
      </div>

      {/* FULL-WIDTH TOOLBAR: Results Count + Filter Toggle Button + Sort Dropdown */}
      <div className="bg-white rounded-2xl border border-slate-200/90 px-4 py-3 flex flex-wrap items-center justify-between gap-3 shadow-sm">
        <div className="text-xs sm:text-sm text-slate-600">
          {lang === "en" ? (
            <>
              Showing{" "}
              <strong className="font-bold text-slate-900">
                {filteredProducts.length}
              </strong>{" "}
              campus {filteredProducts.length === 1 ? "listing" : "listings"}
            </>
          ) : (
            <>
              Toplam{" "}
              <strong className="font-bold text-slate-900">
                {filteredProducts.length}
              </strong>{" "}
              kampüs ilanı listeleniyor
            </>
          )}
          {searchQuery && (
            <span>
              {" "}
              • {t("Arama:", "Search:")}{" "}
              <strong className="text-emerald-700">&ldquo;{searchQuery}&rdquo;</strong>
            </span>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {/* Quick Reset Pill when filters are active */}
          {activeFilterCount > 0 && (
            <button
              type="button"
              onClick={resetFilters}
              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 text-xs font-bold transition-colors cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>{t("Temizle", "Reset")}</span>
            </button>
          )}

          {/* FILTER DRAWER TRIGGER BUTTON (Hidden by default on main page) */}
          <button
            type="button"
            onClick={() => setIsFilterDrawerOpen(true)}
            className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-xl border text-xs font-bold transition-all cursor-pointer ${
              activeFilterCount > 0
                ? "bg-emerald-600 hover:bg-emerald-700 text-white border-emerald-600 shadow-sm"
                : "bg-slate-50 hover:bg-slate-100 text-slate-800 border-slate-200"
            }`}
          >
            <SlidersHorizontal className="w-4 h-4" />
            <span>{t("Filtrele", "Filter")}</span>
            {activeFilterCount > 0 && (
              <span className="px-1.5 py-0.2 rounded-full bg-white text-emerald-700 text-[10px] font-extrabold">
                {activeFilterCount}
              </span>
            )}
          </button>

          {/* Sort Dropdown */}
          <div className="flex items-center gap-1.5">
            <ArrowUpDown className="w-4 h-4 text-slate-400" />
            <span className="text-xs font-semibold text-slate-500 hidden sm:inline">
              {t("Sırala:", "Sort:")}
            </span>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as SortOption)}
              className="px-3 py-2 text-xs font-semibold rounded-xl border border-slate-200 bg-slate-50 text-slate-800 focus:outline-none focus:border-emerald-500 cursor-pointer"
            >
              <option value="newest">{t("En Yeni İlanlar", "Newest First")}</option>
              <option value="price_asc">
                {t("Fiyat: Düşükten Yükseğe", "Price: Low to High")}
              </option>
              <option value="price_desc">
                {t("Fiyat: Yüksekten Düşüğe", "Price: High to Low")}
              </option>
              <option value="free_only">
                {t("Sadece Ücretsizler (Bağış)", "Free Only (Donations)")}
              </option>
            </select>
          </div>
        </div>
      </div>

      {/* FULL-WIDTH 4-COLUMN RESPONSIVE PRODUCT GRID */}
      {filteredProducts.length === 0 ? (
        <div className="bg-white rounded-3xl border border-slate-200 p-12 text-center space-y-4">
          <div className="w-14 h-14 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center mx-auto">
            <Sparkles className="w-7 h-7" />
          </div>
          <div className="max-w-md mx-auto space-y-1.5">
            <h3 className="text-base font-bold text-slate-900">
              {t(
                "Aradığın kriterlere uygun vitrin ilanı bulunamadı",
                "No marketplace listings match your criteria"
              )}
            </h3>
            <p className="text-xs text-slate-500">
              {t(
                "Filtreleri sıfırlayabilir, ilk vitrin ilanını sen ekleyebilir veya aradığın ürünü doğrudan İhtiyaç Panosuna yazabilirsin!",
                "You can reset your filters, post the first campus listing, or add a request to the Wishboard!"
              )}
            </p>
          </div>
          <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
            {(activeFilterCount > 0 ||
              selectedCategory !== "all" ||
              searchQuery) && (
              <button
                type="button"
                onClick={resetFilters}
                className="px-4 py-2.5 rounded-xl border border-slate-200 text-xs font-bold text-slate-700 hover:bg-slate-50 cursor-pointer"
              >
                {t("Filtreleri Temizle", "Clear Filters")}
              </button>
            )}
            <button
              type="button"
              onClick={() => openAddListingModal("product")}
              className="px-4 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold shadow-sm cursor-pointer"
            >
              {t("+ Vitrin İlanı Ekle", "+ Post an Item")}
            </button>
            <button
              type="button"
              onClick={() => openAddListingModal("need")}
              className="px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold shadow-sm cursor-pointer"
            >
              {t("+ İhtiyaç İlanı Aç", "+ Post a Need")}
            </button>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5">
          {filteredProducts.map((product) => (
            <ProductCard
              key={product.id}
              product={product}
              lang={lang}
              t={t}
              isFavorited={product.favoritedBy.includes(currentUser?.id || "")}
              onToggleFavorite={() => toggleFavoriteProduct(product.id)}
              onSelect={() => setSelectedProduct(product)}
            />
          ))}
        </div>
      )}

      {/* SLIDE-OVER FILTER DRAWER (Opens only when user clicks "Filtrele / Filter" button) */}
      {isFilterDrawerOpen && (
        <div
          className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex justify-end"
          onClick={() => setIsFilterDrawerOpen(false)}
        >
          <aside
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-sm bg-white h-full shadow-2xl border-l border-slate-200 flex flex-col animate-in slide-in-from-right duration-200"
          >
            {/* Drawer Header */}
            <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between bg-slate-50">
              <div className="flex items-center gap-2 text-sm font-extrabold text-slate-900">
                <SlidersHorizontal className="w-4 h-4 text-emerald-600" />
                <span>{t("Detaylı Filtrele", "Filter Listings")}</span>
                {activeFilterCount > 0 && (
                  <span className="px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 text-[11px] font-bold">
                    {activeFilterCount}
                  </span>
                )}
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={resetFilters}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-slate-500 hover:text-emerald-600 transition-colors cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>{t("Sıfırla", "Reset")}</span>
                </button>
                <button
                  type="button"
                  onClick={() => setIsFilterDrawerOpen(false)}
                  className="p-1.5 rounded-xl bg-white hover:bg-slate-100 border border-slate-200 text-slate-600 cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Drawer Filter Controls */}
            <div className="p-5 space-y-6 overflow-y-auto flex-1">
              {/* Price Type Filter */}
              <div className="space-y-2.5">
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-600">
                  {t("Paylaşım / Fiyat Türü", "Listing / Price Type")}
                </label>
                <div className="grid grid-cols-2 gap-1.5 p-1 bg-slate-100 rounded-xl">
                  <button
                    type="button"
                    onClick={() => {
                      setPriceType("all");
                      if (sortBy === "free_only") setSortBy("newest");
                    }}
                    className={`py-2 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                      priceType === "all" && sortBy !== "free_only"
                        ? "bg-white text-slate-900 shadow-sm"
                        : "text-slate-600"
                    }`}
                  >
                    {t("Tümü", "All")}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setPriceType("paid");
                      if (sortBy === "free_only") setSortBy("newest");
                    }}
                    className={`py-2 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                      priceType === "paid"
                        ? "bg-white text-slate-900 shadow-sm"
                        : "text-slate-600"
                    }`}
                  >
                    {t("Ücretli", "For Sale")}
                  </button>
                  <button
                    type="button"
                    onClick={() => setPriceType("free")}
                    className={`py-2 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                      priceType === "free" || sortBy === "free_only"
                        ? "bg-emerald-600 text-white shadow-sm"
                        : "text-emerald-700"
                    }`}
                  >
                    {t("Ücretsiz", "Free")}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setPriceType("borrow");
                      if (sortBy === "free_only") setSortBy("newest");
                    }}
                    className={`py-2 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                      priceType === "borrow"
                        ? "bg-sky-600 text-white shadow-sm"
                        : "text-sky-700"
                    }`}
                  >
                    {t("Ödünç", "Borrow")}
                  </button>
                </div>
              </div>

              {/* Condition Checkboxes */}
              <div className="space-y-2.5">
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-600">
                  {t("Ürün Kondisyonu", "Item Condition")}
                </label>
                <div className="space-y-1.5">
                  {PRODUCT_CONDITIONS.map((cond) => {
                    const checked = selectedConditions.includes(cond.id);
                    return (
                      <label
                        key={cond.id}
                        className={`flex items-center justify-between p-2.5 rounded-xl border text-xs font-medium cursor-pointer transition-all ${
                          checked
                            ? "bg-emerald-50/70 border-emerald-400 text-slate-900"
                            : "bg-slate-50/60 border-slate-200/80 text-slate-700 hover:bg-slate-50"
                        }`}
                      >
                        <div className="flex items-center gap-2.5">
                          <input
                            type="checkbox"
                            checked={checked}
                            onChange={() => toggleCondition(cond.id)}
                            className="rounded border-slate-300 text-emerald-600 focus:ring-emerald-500"
                          />
                          <span className="font-semibold">
                            {getLocalizedConditionLabel(cond.id, lang)}
                          </span>
                        </div>
                        <span
                          className={`text-[10px] px-2 py-0.5 rounded-md border ${cond.badgeClass}`}
                        >
                          {
                            products.filter((p) => p.condition === cond.id)
                              .length
                          }{" "}
                          {t("ürün", "items")}
                        </span>
                      </label>
                    );
                  })}
                </div>
              </div>

              {/* Campus Handover Point Filter */}
              <div className="space-y-2">
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 flex items-center gap-1.5">
                  <MapPin className="w-3.5 h-3.5 text-emerald-600" />
                  <span>{t("Kampüs Teslim Noktası", "Campus Handover Spot")}</span>
                </label>
                <select
                  value={selectedHandover}
                  onChange={(e) =>
                    setSelectedHandover(
                      e.target.value as CampusHandoverPoint | "all"
                    )
                  }
                  className="w-full px-3 py-2.5 text-xs font-medium rounded-xl border border-slate-200 bg-slate-50 text-slate-800 focus:bg-white focus:outline-none focus:border-emerald-500"
                >
                  <option value="all">
                    {t(
                      "Tüm Sümer Kampüsü Noktaları",
                      "All Sümer Campus Spots"
                    )}
                  </option>
                  {CAMPUS_HANDOVER_POINTS.map((pt) => (
                    <option key={pt.id} value={pt.id}>
                      {getLocalizedHandoverName(pt.id, lang)} (
                      {getLocalizedHandoverZone(pt.id, lang)})
                    </option>
                  ))}
                </select>
              </div>

              {/* Favorites Toggle */}
              <div className="pt-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setOnlyFavorites((prev) => !prev)}
                  className={`w-full p-3 rounded-xl border text-xs font-semibold flex items-center justify-between transition-all cursor-pointer ${
                    onlyFavorites
                      ? "bg-rose-50 border-rose-300 text-rose-700"
                      : "bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100"
                  }`}
                >
                  <span className="flex items-center gap-2">
                    <Heart
                      className={`w-4 h-4 ${
                        onlyFavorites
                          ? "fill-rose-500 text-rose-500"
                          : "text-slate-400"
                      }`}
                    />
                    <span>{t("Favorilediğim İlanlar", "My Favorites Only")}</span>
                  </span>
                  <span className="text-[11px] font-bold">
                    {
                      products.filter((p) =>
                        p.favoritedBy.includes(currentUser?.id || "")
                      ).length
                    }
                  </span>
                </button>
              </div>
            </div>

            {/* Drawer Footer CTA */}
            <div className="p-4 border-t border-slate-200 bg-slate-50">
              <button
                type="button"
                onClick={() => setIsFilterDrawerOpen(false)}
                className="w-full py-3 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs sm:text-sm font-bold shadow-sm transition-colors cursor-pointer"
              >
                {t(
                  `Sonuçları Gör (${filteredProducts.length} İlan)`,
                  `Show Results (${filteredProducts.length} Items)`
                )}
              </button>
            </div>
          </aside>
        </div>
      )}
    </div>
  );
}

interface ProductCardProps {
  product: ProductItem;
  lang: Language;
  t: (tr: string, en: string) => string;
  isFavorited: boolean;
  onToggleFavorite: () => void;
  onSelect: () => void;
}

function ProductCard({
  product,
  lang,
  t,
  isFavorited,
  onToggleFavorite,
  onSelect,
}: ProductCardProps) {
  const conditionObj = getConditionConfig(product.condition);

  return (
    <div
      onClick={onSelect}
      className="group bg-white rounded-2xl border border-slate-200/90 hover:border-emerald-500/60 shadow-sm hover:shadow-xl hover:shadow-slate-900/5 transition-all duration-200 flex flex-col overflow-hidden cursor-pointer"
    >
      {/* Image Container */}
      <div className="relative aspect-[4/3] w-full bg-slate-100 overflow-hidden">
        <img
          src={product.images[0]}
          alt={product.title}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
        />

        {/* Top Left Badges: Status & Condition */}
        <div className="absolute top-2.5 left-2.5 flex flex-col gap-1.5">
          {product.status === "available" ? (
            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-600/95 text-white shadow-sm backdrop-blur-sm">
              <span className="w-1.5 h-1.5 rounded-full bg-white" />
              {t("Müsait", "Available")}
            </span>
          ) : product.status === "reserved" ? (
            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-amber-500 text-white shadow-sm">
              {t("Rezerve Edildi", "Reserved")}
            </span>
          ) : (
            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-slate-800 text-white shadow-sm">
              {t("Teslim Edildi", "Handed Over")}
            </span>
          )}

          <span className="px-2 py-0.5 rounded-md text-[10px] font-semibold border backdrop-blur-md bg-white/90 text-slate-800 border-white/50 shadow-sm">
            {getLocalizedConditionLabel(conditionObj.id, lang)}
          </span>
        </div>

        {/* Top Right: Favorite Heart Button */}
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onToggleFavorite();
          }}
          className="absolute top-2.5 right-2.5 w-8 h-8 rounded-full bg-white/90 hover:bg-white text-slate-700 flex items-center justify-center shadow-sm transition-transform active:scale-90 cursor-pointer"
          title={t("Favorilere Ekle", "Add to Favorites")}
        >
          <Heart
            className={`w-4 h-4 ${
              isFavorited
                ? "fill-rose-500 text-rose-500"
                : "text-slate-600 hover:text-rose-500"
            }`}
          />
        </button>

        {/* Bottom Overlay: Handover Point & Course Code */}
        <div className="absolute bottom-2 left-2 right-2 flex items-center justify-between gap-1">
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-slate-900/80 backdrop-blur-sm text-white text-[10px] font-medium truncate">
            <MapPin className="w-3 h-3 text-emerald-400 shrink-0" />
            <span className="truncate">
              {getLocalizedHandoverName(product.handoverPoint, lang)}
            </span>
          </span>

          {product.courseCode && (
            <span className="px-2 py-0.5 rounded-md bg-emerald-950/85 text-emerald-300 text-[10px] font-bold shrink-0">
              {product.courseCode}
            </span>
          )}
        </div>
      </div>

      {/* Card Body */}
      <div className="p-3.5 flex-1 flex flex-col justify-between space-y-3">
        <div>
          <div className="flex items-center justify-between gap-2 text-[11px] text-slate-400 font-medium mb-1">
            <span>{getLocalizedCategoryShortLabel(product.category, lang)}</span>
            <span>{product.createdAt}</span>
          </div>

          <h3 className="text-xs sm:text-sm font-bold text-slate-900 group-hover:text-emerald-700 line-clamp-2 leading-snug transition-colors">
            {product.title}
          </h3>
        </div>

        <div className="space-y-2.5 pt-1 border-t border-slate-100">
          {/* Seller Info */}
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 rounded-full bg-slate-800 text-emerald-400 text-[10px] font-bold flex items-center justify-center shrink-0">
              {getInitials(product.sellerName)}
            </div>
            <div className="min-w-0 flex-1">
              <div className="text-[11px] font-bold text-slate-800 truncate flex items-center gap-1">
                <span className="truncate">{product.sellerName}</span>
                <CheckCircle2 className="w-3 h-3 text-emerald-600 shrink-0" />
              </div>
              <div className="text-[10px] text-slate-500 truncate">
                {getLocalizedDepartment(product.sellerDepartment, lang)}
              </div>
            </div>
          </div>

          {/* Price or Green "ÜCRETSİZ / FREE" Badge & Q&A Counter */}
          <div className="flex items-center justify-between pt-1">
            {product.isFree || product.price === 0 ? (
              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-emerald-100 text-emerald-800 border border-emerald-300 font-extrabold text-xs tracking-wide">
                <Gift className="w-3.5 h-3.5 text-emerald-600" />
                {formatLocalizedPrice(
                  product.price,
                  lang,
                  product.isFree,
                  product.listingType
                )}
              </span>
            ) : (
              <span className="text-base font-extrabold text-slate-900">
                {formatLocalizedPrice(product.price, lang)}
              </span>
            )}

            <div className="flex items-center gap-2 text-xs text-slate-400">
              {product.questions.length > 0 && (
                <span
                  className="inline-flex items-center gap-1 text-[11px] text-slate-500 font-medium bg-slate-100 px-2 py-0.5 rounded-md"
                  title={t("Ürün Soruları", "Product Q&A")}
                >
                  <MessageCircle className="w-3 h-3 text-emerald-600" />
                  {product.questions.length}
                </span>
              )}
              <span className="inline-flex items-center gap-0.5 text-[11px] text-slate-500">
                <Heart className="w-3 h-3 text-rose-400" />
                {product.favoriteCount}
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
