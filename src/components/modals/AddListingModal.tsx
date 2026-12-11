"use client";

import React, { useEffect, useRef, useState } from "react";
import {
  AlertTriangle,
  Check,
  Gift,
  Image as ImageIcon,
  MapPin,
  Pin,
  Plus,
  Repeat,
  ShoppingBag,
  Sparkles,
  Tag,
  Upload,
  X,
} from "lucide-react";
import {
  CAMPUS_HANDOVER_POINTS,
  CATEGORIES,
  NEED_URGENCY_CONFIG,
  PRESET_ITEM_IMAGES,
  PRODUCT_CONDITIONS,
} from "@/lib/constants";
import {
  BudgetPreferenceType,
  CampusHandoverPoint,
  ListingType,
  NeedUrgency,
  ProductCategory,
  ProductCondition,
} from "@/types";
import { useApp } from "@/context/AppContext";
import { compressImage } from "@/lib/image";
import {
  getLocalizedCategoryLabel,
  getLocalizedConditionLabel,
  getLocalizedHandoverName,
  getLocalizedHandoverZone,
  getLocalizedUrgencyLabel,
} from "@/lib/i18n";

const MAX_IMAGES = 5;
const MAX_TOTAL_IMAGE_CHARS = 700_000;

export function AddListingModal() {
  const {
    lang,
    t,
    isAddListingModalOpen,
    addListingInitialMode,
    closeAddListingModal,
    addProduct,
    addNeedPost,
  } = useApp();

  const [mode, setMode] = useState<"product" | "need">("product");

  const [prodTitle, setProdTitle] = useState("");
  const [prodCategory, setProdCategory] =
    useState<Exclude<ProductCategory, "all">>("lab_stationery");
  const [prodCondition, setProdCondition] =
    useState<ProductCondition>("like_new");
  const [listingType, setListingType] = useState<ListingType>("sale");
  const [retailPrice, setRetailPrice] = useState("");
  const [prodPrice, setProdPrice] = useState("250");
  const [prodHandover, setProdHandover] =
    useState<CampusHandoverPoint>("Kütüphane Önü");
  const [prodCourseCode, setProdCourseCode] = useState("");
  const [prodDescription, setProdDescription] = useState("");
  const [selectedImages, setSelectedImages] = useState<string[]>([
    PRESET_ITEM_IMAGES[0].url,
  ]);
  const [imageError, setImageError] = useState<string | null>(null);
  const [isCompressing, setIsCompressing] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [needTitle, setNeedTitle] = useState("");
  const [needCategory, setNeedCategory] =
    useState<Exclude<ProductCategory, "all">>("lab_stationery");
  const [needUrgency, setNeedUrgency] = useState<NeedUrgency>("urgent_lab");
  const [budgetType, setBudgetType] =
    useState<BudgetPreferenceType>("free_borrow");
  const [maxBudget, setMaxBudget] = useState("150");
  const [needHandover, setNeedHandover] =
    useState<CampusHandoverPoint>("Kütüphane Önü");
  const [needCourseCode, setNeedCourseCode] = useState("");
  const [needDescription, setNeedDescription] = useState("");

  useEffect(() => {
    if (isAddListingModalOpen) {
      setMode(addListingInitialMode);
    }
  }, [isAddListingModalOpen, addListingInitialMode]);

  if (!isAddListingModalOpen) return null;

  const selectableCategories = CATEGORIES.filter((c) => c.id !== "all") as {
    id: Exclude<ProductCategory, "all">;
    label: string;
  }[];

  const totalImageChars = (list: string[]) =>
    list.reduce((sum, u) => sum + (u.startsWith("data:") ? u.length : 0), 0);

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    e.target.value = "";
    if (files.length === 0) return;
    setImageError(null);

    const room = MAX_IMAGES - selectedImages.length;
    if (room <= 0) {
      setImageError(
        t(
          `En fazla ${MAX_IMAGES} fotoğraf ekleyebilirsin.`,
          `You can add up to ${MAX_IMAGES} photos.`
        )
      );
      return;
    }

    setIsCompressing(true);
    try {
      const compressed: string[] = [];
      for (const f of files.slice(0, room)) {
        compressed.push(await compressImage(f));
      }
      const next = [...selectedImages, ...compressed];
      if (totalImageChars(next) > MAX_TOTAL_IMAGE_CHARS) {
        setImageError(
          t(
            "Fotoğraflar toplamda çok büyük. Lütfen daha az veya daha küçük fotoğraf seç.",
            "Total image size is too large. Please pick fewer or smaller images."
          )
        );
        return;
      }
      setSelectedImages(next);
      if (files.length > room) {
        setImageError(
          t(
            `En fazla ${MAX_IMAGES} fotoğraf eklenebilir; fazlası alınmadı.`,
            `Max ${MAX_IMAGES} photos allowed; extra files were skipped.`
          )
        );
      }
    } catch (err) {
      setImageError(
        err instanceof Error
          ? err.message
          : t("Görsel yüklenemedi.", "Failed to load image.")
      );
    } finally {
      setIsCompressing(false);
    }
  };

  const togglePreset = (url: string) => {
    setImageError(null);
    if (selectedImages.includes(url)) {
      setSelectedImages((prev) => prev.filter((u) => u !== url));
    } else if (selectedImages.length >= MAX_IMAGES) {
      setImageError(
        t(
          `En fazla ${MAX_IMAGES} fotoğraf ekleyebilirsin.`,
          `You can add up to ${MAX_IMAGES} photos.`
        )
      );
    } else {
      setSelectedImages((prev) => [...prev, url]);
    }
  };

  const removeImage = (index: number) => {
    setImageError(null);
    setSelectedImages((prev) => prev.filter((_, i) => i !== index));
  };

  const handleProductSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!prodTitle.trim()) return;

    addProduct({
      title: prodTitle,
      description:
        prodDescription.trim() ||
        t(
          "AGÜ Sümer Kampüsü içinde elden teslim edilecek temiz akademik materyal.",
          "Clean academic item available for in-person handover at AGU Sümer Campus."
        ),
      price: listingType === "sale" ? Math.max(0, Number(prodPrice) || 0) : 0,
      listingType,
      retailPrice: Number(retailPrice) > 0 ? Number(retailPrice) : undefined,
      category: prodCategory,
      condition: prodCondition,
      images: selectedImages,
      handoverPoint: prodHandover,
      courseCode: prodCourseCode,
    });

    setProdTitle("");
    setProdDescription("");
    setProdCourseCode("");
    setRetailPrice("");
    setImageError(null);
    closeAddListingModal();
  };

  const handleNeedSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!needTitle.trim()) return;

    let budgetLabel = t("Ücretsiz / Ödünç", "Free / Borrow");
    if (budgetType === "max_price") {
      budgetLabel = `Max ${Number(maxBudget) || 150} TL`;
    } else if (budgetType === "negotiable") {
      budgetLabel = t("Fiyat Konuşulur", "Negotiable");
    }

    addNeedPost({
      title: needTitle,
      description:
        needDescription.trim() ||
        t(
          "Elinde bu ürün olan arkadaşlar mesaj gönderirse kampüs içinde hemen teslim alabilirim.",
          "If you have this item, please message me — I can pick it up on campus anytime."
        ),
      category: needCategory,
      urgency: needUrgency,
      budgetType,
      maxBudget: budgetType === "max_price" ? Number(maxBudget) : undefined,
      budgetLabel,
      handoverPreference: needHandover,
      courseCode: needCourseCode,
    });

    setNeedTitle("");
    setNeedDescription("");
    setNeedCourseCode("");
    closeAddListingModal();
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/65 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-white rounded-3xl max-w-2xl w-full border border-slate-200 shadow-2xl overflow-hidden my-8 animate-in fade-in zoom-in-95 duration-150">
        {/* Modal Top Header */}
        <div className="px-6 py-5 bg-slate-900 text-white flex items-center justify-between">
          <div>
            <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-emerald-400 uppercase tracking-wider">
              <Sparkles className="w-3.5 h-3.5" />
              {t("Sümer Kampüsü İlan Merkezi", "Sümer Campus Listing Hub")}
            </span>
            <h2 className="text-lg sm:text-xl font-bold mt-0.5">
              {t("Yeni Kampüs İlanı Oluştur", "Create a New Campus Listing")}
            </h2>
          </div>
          <button
            type="button"
            onClick={closeAddListingModal}
            className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* 2-Option Selector at the Top */}
        <div className="p-4 sm:px-6 bg-slate-50 border-b border-slate-200">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => setMode("product")}
              className={`p-3.5 rounded-2xl border text-left transition-all flex items-start gap-3 cursor-pointer ${
                mode === "product"
                  ? "bg-white border-emerald-500 ring-2 ring-emerald-500/20 shadow-sm"
                  : "bg-white/60 border-slate-200 hover:bg-white"
              }`}
            >
              <div
                className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
                  mode === "product"
                    ? "bg-emerald-600 text-white"
                    : "bg-slate-100 text-slate-600"
                }`}
              >
                <ShoppingBag className="w-5 h-5" />
              </div>
              <div>
                <div className="text-xs sm:text-sm font-bold text-slate-900">
                  {t("Ürün Sat / Ücretsiz Ver", "Sell / Give Away / Lend")}
                </div>
                <p className="text-[11px] text-slate-500 mt-0.5">
                  {t(
                    "Vitrine ders kitabı, lab önlüğü veya ekipman ekle",
                    "List a textbook, lab coat, or gear in the marketplace"
                  )}
                </p>
              </div>
            </button>

            <button
              type="button"
              onClick={() => setMode("need")}
              className={`p-3.5 rounded-2xl border text-left transition-all flex items-start gap-3 cursor-pointer ${
                mode === "need"
                  ? "bg-white border-emerald-500 ring-2 ring-emerald-500/20 shadow-sm"
                  : "bg-white/60 border-slate-200 hover:bg-white"
              }`}
            >
              <div
                className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
                  mode === "need"
                    ? "bg-emerald-600 text-white"
                    : "bg-slate-100 text-slate-600"
                }`}
              >
                <Pin className="w-5 h-5" />
              </div>
              <div>
                <div className="text-xs sm:text-sm font-bold text-slate-900">
                  {t("İhtiyaç İlanı Aç", "Post a Need Request")}
                </div>
                <p className="text-[11px] text-slate-500 mt-0.5">
                  {t(
                    "Aradığın veya ödünç istediğin ürünü İhtiyaç Panosuna yaz",
                    "Ask campus peers on the Wishboard for an item you need"
                  )}
                </p>
              </div>
            </button>
          </div>
        </div>

        {/* OPTION A: PRODUCT */}
        {mode === "product" ? (
          <form
            onSubmit={handleProductSubmit}
            className="p-6 space-y-5 max-h-[72vh] overflow-y-auto"
          >
            <div>
              <div className="flex items-center justify-between mb-2 gap-2">
                <label className="text-xs font-bold uppercase tracking-wider text-slate-700 flex items-center gap-1.5">
                  <ImageIcon className="w-3.5 h-3.5 text-emerald-600" />
                  <span>
                    {t("Ürün Fotoğrafları", "Item Photos")} ({selectedImages.length}/{MAX_IMAGES})
                  </span>
                </label>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  multiple
                  onChange={handleFileUpload}
                  className="hidden"
                />
                <button
                  type="button"
                  disabled={isCompressing || selectedImages.length >= MAX_IMAGES}
                  onClick={() => fileInputRef.current?.click()}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700 hover:text-emerald-800 bg-emerald-50 px-2.5 py-1 rounded-lg border border-emerald-200 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <Upload className="w-3.5 h-3.5" />
                  <span>
                    {isCompressing
                      ? t("Sıkıştırılıyor...", "Compressing...")
                      : t("Cihazdan Yükle (Çoklu)", "Upload Photos")}
                  </span>
                </button>
              </div>

              {selectedImages.length > 0 && (
                <div className="flex flex-wrap gap-2 mb-3">
                  {selectedImages.map((url, idx) => (
                    <div
                      key={`${idx}-${url.slice(-16)}`}
                      className="relative w-16 h-16 rounded-xl overflow-hidden border-2 border-emerald-500"
                    >
                      <img src={url} alt="" className="w-full h-full object-cover" />
                      {idx === 0 && (
                        <span className="absolute bottom-0 inset-x-0 text-center text-[9px] font-bold bg-emerald-600 text-white">
                          {t("Kapak", "Cover")}
                        </span>
                      )}
                      <button
                        type="button"
                        onClick={() => removeImage(idx)}
                        className="absolute top-0.5 right-0.5 w-4 h-4 rounded-full bg-rose-600 text-white flex items-center justify-center cursor-pointer"
                        title={t("Kaldır", "Remove")}
                      >
                        <X className="w-3 h-3" />
                      </button>
                    </div>
                  ))}
                </div>
              )}

              {imageError && (
                <p className="text-xs text-rose-600 font-medium mb-2">{imageError}</p>
              )}

              <div className="grid grid-cols-4 sm:grid-cols-8 gap-2">
                {PRESET_ITEM_IMAGES.map((preset) => {
                  const isSelected = selectedImages.includes(preset.url);
                  return (
                    <button
                      key={preset.url}
                      type="button"
                      onClick={() => togglePreset(preset.url)}
                      className={`relative aspect-square rounded-xl overflow-hidden border-2 bg-slate-100 transition-all cursor-pointer ${
                        isSelected
                          ? "border-emerald-600 ring-2 ring-emerald-500/30 scale-105"
                          : "border-slate-200 opacity-85 hover:opacity-100"
                      }`}
                      title={preset.label}
                    >
                      <img
                        src={preset.url}
                        alt={preset.label}
                        loading="eager"
                        className="w-full h-full object-cover"
                      />
                      {isSelected && (
                        <div className="absolute inset-0 bg-emerald-900/30 flex items-center justify-center">
                          <Check className="w-4 h-4 text-white stroke-[3]" />
                        </div>
                      )}
                    </button>
                  );
                })}
              </div>
              <p className="text-[11px] text-slate-400 mt-2">
                {t(
                  "Yüklenen fotoğraflar otomatik sıkıştırılır (max 800px, JPEG %70). Hazır görselleri tıklayarak ekleyip çıkarabilirsin.",
                  "Uploaded photos are auto-compressed (max 800px). Click preset icons to toggle them."
                )}
              </p>
            </div>

            <div className="grid sm:grid-cols-3 gap-4">
              <div className="sm:col-span-2">
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1.5">
                  {t("İlan Başlığı", "Listing Title")}{" "}
                  <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={prodTitle}
                  onChange={(e) => setProdTitle(e.target.value)}
                  placeholder={t(
                    "Örn: Casio fx-991EX Hesap Makinesi / L Beden Lab Önlüğü",
                    "e.g. Casio fx-991EX Calculator / Size L Lab Coat"
                  )}
                  className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-slate-200 focus:outline-none focus:border-emerald-500"
                />
              </div>
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1.5">
                  {t("İlgili Ders Kodu", "Course Code")}
                </label>
                <input
                  type="text"
                  value={prodCourseCode}
                  onChange={(e) => setProdCourseCode(e.target.value)}
                  placeholder={t("Örn: CHEM 101, MATH 102", "e.g. CHEM 101, MATH 102")}
                  className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-slate-200 focus:outline-none focus:border-emerald-500"
                />
              </div>
            </div>

            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1.5">
                  {t("Kategori", "Category")}
                </label>
                <select
                  value={prodCategory}
                  onChange={(e) =>
                    setProdCategory(
                      e.target.value as Exclude<ProductCategory, "all">
                    )
                  }
                  className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-slate-200 bg-white focus:outline-none focus:border-emerald-500"
                >
                  {selectableCategories.map((cat) => (
                    <option key={cat.id} value={cat.id}>
                      {getLocalizedCategoryLabel(cat.id, lang)}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1.5">
                  {t("Ürün Durumu", "Item Condition")}
                </label>
                <div className="grid grid-cols-3 gap-2">
                  {PRODUCT_CONDITIONS.map((cond) => (
                    <button
                      key={cond.id}
                      type="button"
                      onClick={() => setProdCondition(cond.id)}
                      className={`py-2 px-2 rounded-xl text-xs font-semibold border transition-all cursor-pointer ${
                        prodCondition === cond.id
                          ? "bg-emerald-50 border-emerald-500 text-emerald-800"
                          : "bg-white border-slate-200 text-slate-600 hover:bg-slate-50"
                      }`}
                    >
                      {getLocalizedConditionLabel(cond.id, lang)}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold uppercase tracking-wider text-slate-700">
                  {t("Paylaşım Türü & Fiyatlandırma", "Listing Type & Price")}
                </span>
                <span className="text-[11px] text-emerald-700 font-medium">
                  {t("SDG 12 Döngüsel Kampüs Desteği", "SDG 12 Circular Economy")}
                </span>
              </div>

              <div className="grid grid-cols-3 gap-2">
                <button
                  type="button"
                  onClick={() => setListingType("sale")}
                  className={`py-2.5 px-2 rounded-xl text-xs font-bold border flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                    listingType === "sale"
                      ? "bg-white border-slate-900 text-slate-900 shadow-sm"
                      : "bg-transparent border-slate-200 text-slate-500"
                  }`}
                >
                  <Tag className="w-4 h-4" />
                  <span>{t("Ücretli", "For Sale")}</span>
                </button>
                <button
                  type="button"
                  onClick={() => setListingType("free")}
                  className={`py-2.5 px-2 rounded-xl text-xs font-bold border flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                    listingType === "free"
                      ? "bg-emerald-600 border-emerald-600 text-white shadow-sm"
                      : "bg-white border-slate-200 text-emerald-700"
                  }`}
                >
                  <Gift className="w-4 h-4" />
                  <span>{t("Ücretsiz", "Free")}</span>
                </button>
                <button
                  type="button"
                  onClick={() => setListingType("borrow")}
                  className={`py-2.5 px-2 rounded-xl text-xs font-bold border flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                    listingType === "borrow"
                      ? "bg-sky-600 border-sky-600 text-white shadow-sm"
                      : "bg-white border-slate-200 text-sky-700"
                  }`}
                >
                  <Repeat className="w-4 h-4" />
                  <span>{t("Ödünç Ver", "Lend")}</span>
                </button>
              </div>

              {listingType === "sale" && (
                <div className="pt-1">
                  <label className="block text-xs font-semibold text-slate-600 mb-1">
                    {t("Satış Fiyatı (TL)", "Sale Price (TL)")}
                  </label>
                  <input
                    type="number"
                    min={1}
                    required
                    value={prodPrice}
                    onChange={(e) => setProdPrice(e.target.value)}
                    placeholder={t("Örn: 250", "e.g. 250")}
                    className="w-full px-3.5 py-2 text-sm rounded-xl border border-slate-200 bg-white focus:outline-none focus:border-emerald-500"
                  />
                </div>
              )}
              {listingType === "free" && (
                <div className="p-2.5 rounded-xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-800 font-medium">
                  🌱{" "}
                  {t(
                    "Bu ürün vitrinde yeşil ÜCRETSİZ rozetiyle yayınlanacak ve ihtiyacı olan bir AGÜ öğrencisine doğrudan destek olacak!",
                    "This item will display a green FREE badge and directly support a fellow AGU student!"
                  )}
                </div>
              )}
              {listingType === "borrow" && (
                <div className="p-2.5 rounded-xl bg-sky-50 border border-sky-200 text-xs text-sky-900 font-medium">
                  🔁{" "}
                  {t(
                    "Bu ürün ÖDÜNÇ rozetiyle yayınlanır; kullanım sonrası sana iade edilmek üzere kampüste elden verilir.",
                    "Listed with a BORROW badge — handed over on campus to be returned to you after use."
                  )}
                </div>
              )}

              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  {t("Tahmini Sıfır Fiyatı (TL)", "Estimated Retail Price (TL)")}{" "}
                  <span className="font-normal text-slate-400">
                    —{" "}
                    {t(
                      "opsiyonel, kampüs tasarruf hesabında kullanılır",
                      "optional, used for campus savings impact"
                    )}
                  </span>
                </label>
                <input
                  type="number"
                  min={0}
                  value={retailPrice}
                  onChange={(e) => setRetailPrice(e.target.value)}
                  placeholder={t(
                    "Örn: 900 (yeni alındığında ne kadar?)",
                    "e.g. 900 (approx. brand new price)"
                  )}
                  className="w-full px-3.5 py-2 text-sm rounded-xl border border-slate-200 bg-white focus:outline-none focus:border-emerald-500"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1.5 flex items-center gap-1.5">
                <MapPin className="w-3.5 h-3.5 text-emerald-600" />
                <span>
                  {t(
                    "Tercih Edilen Sümer Kampüsü Teslim Noktası",
                    "Preferred Sümer Campus Handover Spot"
                  )}
                </span>
              </label>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                {CAMPUS_HANDOVER_POINTS.map((pt) => (
                  <button
                    key={pt.id}
                    type="button"
                    onClick={() => setProdHandover(pt.id)}
                    className={`p-2.5 rounded-xl border text-left transition-all cursor-pointer ${
                      prodHandover === pt.id
                        ? "bg-emerald-50 border-emerald-500 text-emerald-900 font-bold"
                        : "bg-white border-slate-200 text-slate-700 hover:bg-slate-50"
                    }`}
                  >
                    <div className="text-xs font-semibold">
                      {getLocalizedHandoverName(pt.id, lang)}
                    </div>
                    <div className="text-[10px] text-slate-500 truncate">
                      {getLocalizedHandoverZone(pt.id, lang)}
                    </div>
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1.5">
                {t("Açıklama & Teslim Notu", "Description & Pickup Notes")}
              </label>
              <textarea
                rows={3}
                value={prodDescription}
                onChange={(e) => setProdDescription(e.target.value)}
                placeholder={t(
                  "Ürünün detaylarını, hangi ders için uygun olduğunu ve kampüste hangi saatlerde teslim edebileceğini yaz...",
                  "Describe the item, relevant courses, and when you're available on campus..."
                )}
                className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-slate-200 focus:outline-none focus:border-emerald-500"
              />
            </div>

            <div className="flex items-center justify-end gap-3 pt-2 border-t border-slate-200">
              <button
                type="button"
                onClick={closeAddListingModal}
                className="px-4 py-2.5 rounded-xl text-xs font-semibold text-slate-600 hover:bg-slate-100 cursor-pointer"
              >
                {t("Vazgeç", "Cancel")}
              </button>
              <button
                type="submit"
                className="px-6 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs sm:text-sm font-bold shadow-md shadow-emerald-600/20 flex items-center gap-1.5 cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                <span>{t("Vitrin İlanını Yayınla", "Publish Listing")}</span>
              </button>
            </div>
          </form>
        ) : (
          /* OPTION B: NEED POST */
          <form
            onSubmit={handleNeedSubmit}
            className="p-6 space-y-5 max-h-[72vh] overflow-y-auto"
          >
            <div className="grid sm:grid-cols-3 gap-4">
              <div className="sm:col-span-2">
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1.5">
                  {t("Aradığın Ürün / İhtiyaç Başlığı", "Needed Item Title")}{" "}
                  <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={needTitle}
                  onChange={(e) => setNeedTitle(e.target.value)}
                  placeholder={t(
                    "Örn: Perşembe Kimya Labı için L beden önlük lazım",
                    "e.g. Need a size L lab coat for Thursday Chemistry Lab"
                  )}
                  className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-slate-200 focus:outline-none focus:border-emerald-500"
                />
              </div>
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1.5">
                  {t("Ders Kodu (Opsiyonel)", "Course Code (Optional)")}
                </label>
                <input
                  type="text"
                  value={needCourseCode}
                  onChange={(e) => setNeedCourseCode(e.target.value)}
                  placeholder={t("Örn: CHEM 101", "e.g. CHEM 101")}
                  className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-slate-200 focus:outline-none focus:border-emerald-500"
                />
              </div>
            </div>

            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1.5">
                  {t("İhtiyaç Kategorisi", "Category")}
                </label>
                <select
                  value={needCategory}
                  onChange={(e) =>
                    setNeedCategory(
                      e.target.value as Exclude<ProductCategory, "all">
                    )
                  }
                  className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-slate-200 bg-white focus:outline-none focus:border-emerald-500"
                >
                  {selectableCategories.map((cat) => (
                    <option key={cat.id} value={cat.id}>
                      {getLocalizedCategoryLabel(cat.id, lang)}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1.5 flex items-center gap-1">
                  <AlertTriangle className="w-3.5 h-3.5 text-rose-500" />
                  <span>{t("Aciliyet Durumu", "Urgency Level")}</span>
                </label>
                <select
                  value={needUrgency}
                  onChange={(e) =>
                    setNeedUrgency(e.target.value as NeedUrgency)
                  }
                  className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-slate-200 bg-white focus:outline-none focus:border-emerald-500"
                >
                  {(
                    Object.keys(NEED_URGENCY_CONFIG) as NeedUrgency[]
                  ).map((uKey) => (
                    <option key={uKey} value={uKey}>
                      {getLocalizedUrgencyLabel(uKey, lang)}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-3">
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-700">
                {t("Bütçe / Edinme Tercihi", "Budget / Preference")}
              </label>
              <div className="grid grid-cols-3 gap-2">
                <button
                  type="button"
                  onClick={() => setBudgetType("free_borrow")}
                  className={`py-2.5 px-2 rounded-xl text-xs font-bold border transition-all cursor-pointer ${
                    budgetType === "free_borrow"
                      ? "bg-emerald-600 text-white border-emerald-600"
                      : "bg-white text-slate-700 border-slate-200"
                  }`}
                >
                  {t("Ücretsiz / Ödünç", "Free / Borrow")}
                </button>
                <button
                  type="button"
                  onClick={() => setBudgetType("max_price")}
                  className={`py-2.5 px-2 rounded-xl text-xs font-bold border transition-all cursor-pointer ${
                    budgetType === "max_price"
                      ? "bg-slate-900 text-white border-slate-900"
                      : "bg-white text-slate-700 border-slate-200"
                  }`}
                >
                  {t("Max Bütçe Belirle", "Set Max Budget")}
                </button>
                <button
                  type="button"
                  onClick={() => setBudgetType("negotiable")}
                  className={`py-2.5 px-2 rounded-xl text-xs font-bold border transition-all cursor-pointer ${
                    budgetType === "negotiable"
                      ? "bg-slate-900 text-white border-slate-900"
                      : "bg-white text-slate-700 border-slate-200"
                  }`}
                >
                  {t("Fiyat Konuşulur", "Negotiable")}
                </button>
              </div>

              {budgetType === "max_price" && (
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">
                    {t("Ayırdığın Maksimum Bütçe (TL)", "Maximum Budget (TL)")}
                  </label>
                  <input
                    type="number"
                    min={10}
                    value={maxBudget}
                    onChange={(e) => setMaxBudget(e.target.value)}
                    placeholder={t("Örn: 150", "e.g. 150")}
                    className="w-full px-3.5 py-2 text-sm rounded-xl border border-slate-200 bg-white"
                  />
                </div>
              )}
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1.5">
                {t("Nerede Teslim Alabilirsin?", "Preferred Pickup Spot")}
              </label>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                {CAMPUS_HANDOVER_POINTS.map((pt) => (
                  <button
                    key={pt.id}
                    type="button"
                    onClick={() => setNeedHandover(pt.id)}
                    className={`p-2 rounded-xl border text-left text-xs font-semibold transition-all cursor-pointer ${
                      needHandover === pt.id
                        ? "bg-emerald-50 border-emerald-500 text-emerald-900"
                        : "bg-white border-slate-200 text-slate-600"
                    }`}
                  >
                    {getLocalizedHandoverName(pt.id, lang)}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1.5">
                {t("Detaylı Açıklama", "Detailed Description")}
              </label>
              <textarea
                rows={3}
                value={needDescription}
                onChange={(e) => setNeedDescription(e.target.value)}
                placeholder={t(
                  "Ürüne ne zaman ihtiyacın olduğunu, ödünç mü yoksa satın almak için mi aradığını belirt...",
                  "Explain when you need it and whether you want to borrow or buy..."
                )}
                className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-slate-200 focus:outline-none focus:border-emerald-500"
              />
            </div>

            <div className="flex items-center justify-end gap-3 pt-2 border-t border-slate-200">
              <button
                type="button"
                onClick={closeAddListingModal}
                className="px-4 py-2.5 rounded-xl text-xs font-semibold text-slate-600 hover:bg-slate-100 cursor-pointer"
              >
                {t("Vazgeç", "Cancel")}
              </button>
              <button
                type="submit"
                className="px-6 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs sm:text-sm font-bold shadow-md shadow-emerald-600/20 flex items-center gap-1.5 cursor-pointer"
              >
                <Pin className="w-4 h-4" />
                <span>{t("İhtiyaç Panosuna Ekle", "Post to Wishboard")}</span>
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
