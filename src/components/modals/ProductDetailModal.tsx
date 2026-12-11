"use client";

import React, { useState } from "react";
import {
  CalendarClock,
  Gift,
  Heart,
  MapPin,
  MessageCircle,
  Package,
  Send,
  ShieldCheck,
  Sparkles,
  Star,
  Tag,
  UserCheck,
  X,
} from "lucide-react";
import { CAMPUS_HANDOVER_POINTS } from "@/lib/constants";
import { CampusHandoverPoint } from "@/types";
import { useApp } from "@/context/AppContext";
import { getConditionConfig, getInitials } from "@/lib/utils";
import {
  formatLocalizedPrice,
  getLocalizedCategoryLabel,
  getLocalizedConditionLabel,
  getLocalizedDepartment,
  getLocalizedHandoverName,
} from "@/lib/i18n";

export function ProductDetailModal() {
  const {
    lang,
    t,
    selectedProduct,
    setSelectedProduct,
    currentUser,
    requireAuth,
    toggleFavoriteProduct,
    createOffer,
    createReservation,
    askProductQuestion,
    answerProductQuestion,
    updateProductStatus,
  } = useApp();

  const [activeImageIndex, setActiveImageIndex] = useState(0);
  const [activeActionPanel, setActiveActionPanel] = useState<
    "none" | "offer" | "reserve"
  >("none");

  const [offerAmount, setOfferAmount] = useState("");
  const [offerNote, setOfferNote] = useState("");

  const [resHandover, setResHandover] =
    useState<CampusHandoverPoint>("Kütüphane Önü");
  const [resTime, setResTime] = useState("");
  const [resNote, setResNote] = useState("");

  const [questionText, setQuestionText] = useState("");
  const [replyingToQuestionId, setReplyingToQuestionId] = useState<
    string | null
  >(null);
  const [answerText, setAnswerText] = useState("");

  if (!selectedProduct) return null;

  const conditionObj = getConditionConfig(selectedProduct.condition);
  const isFavorited = selectedProduct.favoritedBy.includes(
    currentUser?.id || ""
  );
  const isSeller = currentUser?.id === selectedProduct.sellerId;
  const isFreeItem = selectedProduct.isFree || selectedProduct.price === 0;
  const isSold = selectedProduct.status === "sold";
  const isUnavailable = selectedProduct.status !== "available";
  const isReservedByMe =
    selectedProduct.status === "reserved" &&
    !!currentUser &&
    selectedProduct.reservedBy === currentUser.id;
  const canAct = !isSeller && !isUnavailable;

  const handleOpenOffer = () => {
    if (!requireAuth("login")) return;
    if (selectedProduct.isFree || selectedProduct.price === 0) return;
    setOfferAmount(String(Math.round(selectedProduct.price * 0.85)));
    setActiveActionPanel(activeActionPanel === "offer" ? "none" : "offer");
  };

  const handleOpenReserve = () => {
    if (!requireAuth("login")) return;
    setResHandover(selectedProduct.handoverPoint);
    const locName = getLocalizedHandoverName(
      selectedProduct.handoverPoint,
      lang
    );
    setResTime(
      t("Yarın Saat 13:00 (Öğle Arası)", "Tomorrow 13:00 (Lunch Break)")
    );
    setResNote(
      t(
        `Yarın saat 13:00'te ${locName} noktasında teslim alacağım.`,
        `I will pick it up tomorrow at 13:00 at ${locName}.`
      )
    );
    setActiveActionPanel(activeActionPanel === "reserve" ? "none" : "reserve");
  };

  const handleOfferSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const numericPrice = Number(offerAmount);
    if (!numericPrice || numericPrice <= 0) return;
    createOffer(selectedProduct.id, numericPrice, offerNote);
    setOfferNote("");
    setActiveActionPanel("none");
  };

  const handleReserveSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    createReservation(selectedProduct.id, resHandover, resTime, resNote);
    setActiveActionPanel("none");
  };

  const handleAskQuestion = (e: React.FormEvent) => {
    e.preventDefault();
    if (!requireAuth("login")) return;
    if (!questionText.trim()) return;
    askProductQuestion(selectedProduct.id, questionText);
    setQuestionText("");
  };

  const handleAnswerSubmit = (e: React.FormEvent, qId: string) => {
    e.preventDefault();
    if (!answerText.trim()) return;
    answerProductQuestion(selectedProduct.id, qId, answerText);
    setAnswerText("");
    setReplyingToQuestionId(null);
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/70 backdrop-blur-sm flex items-center justify-center p-3 sm:p-6 overflow-y-auto">
      <div className="bg-white rounded-3xl max-w-5xl w-full border border-slate-200 shadow-2xl overflow-hidden my-6 max-h-[92vh] flex flex-col animate-in fade-in zoom-in-95 duration-150">
        {/* Top Modal Header */}
        <div className="px-6 py-4 bg-slate-50 border-b border-slate-200 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-2 text-xs font-semibold text-slate-500">
            <span className="px-2.5 py-1 rounded-lg bg-white border border-slate-200 text-slate-700">
              {getLocalizedCategoryLabel(selectedProduct.category, lang)}
            </span>
            {selectedProduct.courseCode && (
              <span className="px-2.5 py-1 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-700 font-bold">
                {selectedProduct.courseCode}
              </span>
            )}
            <span className="hidden sm:inline">• {selectedProduct.createdAt}</span>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => toggleFavoriteProduct(selectedProduct.id)}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-xs font-semibold transition-colors cursor-pointer ${
                isFavorited
                  ? "bg-rose-50 border-rose-200 text-rose-600"
                  : "bg-white border-slate-200 text-slate-700 hover:bg-slate-100"
              }`}
            >
              <Heart
                className={`w-4 h-4 ${
                  isFavorited ? "fill-rose-500 text-rose-500" : ""
                }`}
              />
              <span>{selectedProduct.favoriteCount}</span>
            </button>

            <button
              type="button"
              onClick={() => setSelectedProduct(null)}
              className="p-2 rounded-xl bg-white hover:bg-slate-100 text-slate-600 border border-slate-200 transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Scrollable Content */}
        <div className="p-6 sm:p-8 overflow-y-auto space-y-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            {/* LEFT COLUMN: Image Gallery */}
            <div className="lg:col-span-6 space-y-3">
              <div className="relative aspect-[4/3] rounded-2xl overflow-hidden bg-slate-100 border border-slate-200">
                {selectedProduct.images[activeImageIndex] ||
                selectedProduct.images[0] ? (
                  <img
                    src={
                      selectedProduct.images[activeImageIndex] ||
                      selectedProduct.images[0]
                    }
                    alt={selectedProduct.title}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full flex flex-col items-center justify-center gap-2 bg-gradient-to-br from-slate-100 to-slate-200/70 text-slate-400">
                    <Package className="w-12 h-12 stroke-[1.5]" />
                    <span className="text-xs font-semibold">
                      {t("Fotoğraf Eklenmedi", "No Photo Added")}
                    </span>
                  </div>
                )}

                <div className="absolute top-3 left-3">
                  {selectedProduct.status === "available" ? (
                    <span className="px-3 py-1 rounded-full text-xs font-bold bg-emerald-600 text-white shadow-sm">
                      ● {t("Müsait (Teslime Hazır)", "Available (Ready for Pickup)")}
                    </span>
                  ) : selectedProduct.status === "reserved" ? (
                    <span className="px-3 py-1 rounded-full text-xs font-bold bg-amber-500 text-white shadow-sm">
                      📌 {t("Rezerve Edildi", "Reserved")}
                    </span>
                  ) : (
                    <span className="px-3 py-1 rounded-full text-xs font-bold bg-slate-800 text-white shadow-sm">
                      ✓ {t("Teslim Edildi", "Handed Over")}
                    </span>
                  )}
                </div>
              </div>

              {selectedProduct.images.length > 1 && (
                <div className="flex items-center gap-2.5">
                  {selectedProduct.images.map((imgUrl, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => setActiveImageIndex(idx)}
                      className={`w-20 h-16 rounded-xl overflow-hidden border-2 transition-all cursor-pointer ${
                        activeImageIndex === idx
                          ? "border-emerald-600 ring-2 ring-emerald-500/20"
                          : "border-slate-200 opacity-70 hover:opacity-100"
                      }`}
                    >
                      <img
                        src={imgUrl}
                        alt=""
                        className="w-full h-full object-cover"
                      />
                    </button>
                  ))}
                </div>
              )}

              {/* SDG Sustainability Box */}
              <div className="p-4 rounded-2xl bg-emerald-50/70 border border-emerald-200/80 flex items-start gap-3">
                <div className="w-9 h-9 rounded-xl bg-emerald-600 text-white flex items-center justify-center shrink-0 mt-0.5">
                  <Sparkles className="w-4 h-4" />
                </div>
                <div className="text-xs text-emerald-950 leading-relaxed">
                  <span className="font-bold">
                    {t(
                      "Sıfır Kargo & Kampüs İçi Döngüsel Ekonomi (SDG 12):",
                      "Zero Shipping & Circular Campus Economy (SDG 12):"
                    )}
                  </span>{" "}
                  {t(
                    "Bu ürünü Sümer Kampüsü içinde elden teslim alarak hem öğrenci bütçeni korur hem de karbon ayak izini azaltırsın.",
                    "Picking up this item in person on Sümer Campus saves student money and cuts carbon footprint."
                  )}
                </div>
              </div>
            </div>

            {/* RIGHT COLUMN: Info & CTAs */}
            <div className="lg:col-span-6 flex flex-col justify-between space-y-5">
              <div className="space-y-4">
                <div>
                  <div className="flex flex-wrap items-center gap-2 mb-2">
                    <span
                      className={`text-xs font-bold px-2.5 py-0.5 rounded-md border ${conditionObj.badgeClass}`}
                    >
                      {t("Durum:", "Condition:")}{" "}
                      {getLocalizedConditionLabel(conditionObj.id, lang)}
                    </span>
                    <span className="text-xs font-semibold px-2.5 py-0.5 rounded-md bg-slate-100 text-slate-700">
                      📍 {getLocalizedHandoverName(selectedProduct.handoverPoint, lang)}
                    </span>
                  </div>

                  <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900 leading-snug">
                    {selectedProduct.title}
                  </h1>

                  <div className="mt-3 flex items-center gap-3">
                    {isFreeItem ? (
                      <div className="inline-flex items-center gap-2 px-4 py-2 rounded-2xl bg-emerald-100 text-emerald-800 border border-emerald-300 font-extrabold text-lg">
                        <Gift className="w-5 h-5 text-emerald-600" />
                        <span>
                          {selectedProduct.listingType === "borrow"
                            ? t("ÖDÜNÇ VERİLİR (İADELİ)", "AVAILABLE TO BORROW")
                            : t("ÜCRETSİZ / KAMPÜS BAĞIŞI", "FREE / CAMPUS DONATION")}
                        </span>
                      </div>
                    ) : (
                      <div className="text-3xl font-extrabold text-slate-900">
                        {formatLocalizedPrice(selectedProduct.price, lang)}
                      </div>
                    )}
                  </div>
                </div>

                {/* Description */}
                <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/80">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">
                    {t("Ürün Açıklaması", "Description")}
                  </h3>
                  <p className="text-xs sm:text-sm text-slate-700 leading-relaxed">
                    {selectedProduct.description}
                  </p>
                </div>

                {/* Campus Handover Point Card */}
                <div className="p-3.5 rounded-2xl bg-white border border-slate-200 flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0">
                      <MapPin className="w-5 h-5" />
                    </div>
                    <div>
                      <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                        {t("Kampüs Teslim Noktası", "Campus Handover Spot")}
                      </div>
                      <div className="text-sm font-bold text-slate-900">
                        {t("AGU Sümer Kampüsü", "AGU Sümer Campus")} —{" "}
                        {getLocalizedHandoverName(
                          selectedProduct.handoverPoint,
                          lang
                        )}
                      </div>
                    </div>
                  </div>
                  <span className="text-[11px] font-semibold text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-lg border border-emerald-200">
                    {t("Elden Teslim", "In-Person")}
                  </span>
                </div>

                {/* Seller Profile Card */}
                <div className="p-4 rounded-2xl bg-slate-900 text-white flex items-center justify-between gap-4">
                  <div className="flex items-center gap-3">
                    <div className="w-11 h-11 rounded-xl bg-emerald-500 text-slate-950 font-extrabold text-sm flex items-center justify-center">
                      {getInitials(selectedProduct.sellerName)}
                    </div>
                    <div>
                      <div className="flex items-center gap-1.5">
                        <span className="text-sm font-bold text-white">
                          {selectedProduct.sellerName}
                        </span>
                        <span className="inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                          <ShieldCheck className="w-3 h-3" />
                          {t("Doğrulanmış AGÜ", "Verified AGU")}
                        </span>
                      </div>
                      <div className="text-xs text-slate-300">
                        {getLocalizedDepartment(
                          selectedProduct.sellerDepartment,
                          lang
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="text-right">
                    <div className="inline-flex items-center gap-1 text-xs font-bold text-amber-400">
                      <Star className="w-3.5 h-3.5 fill-amber-400" />
                      <span>{selectedProduct.sellerRating.toFixed(1)}</span>
                    </div>
                    <div className="text-[10px] text-slate-400">
                      {t("Güvenilir Satıcı", "Trusted Student")}
                    </div>
                  </div>
                </div>
              </div>

              {selectedProduct.status === "reserved" && (
                <div className="p-3.5 rounded-2xl bg-amber-50 border border-amber-200 flex items-center justify-between gap-3 text-xs text-amber-900">
                  <div>
                    <strong>
                      📌 {t("Bu ürün şu an rezerve edilmiş:", "Currently reserved by:")}
                    </strong>{" "}
                    {selectedProduct.reservedByName || t("Bir öğrenci", "A student")} (
                    {selectedProduct.reservedNote ||
                      t("Kampüs teslimi bekliyor", "Awaiting campus pickup")}
                    )
                  </div>
                  {isSeller && (
                    <button
                      type="button"
                      onClick={() =>
                        updateProductStatus(selectedProduct.id, "available")
                      }
                      className="px-2.5 py-1 rounded-lg bg-white border border-amber-300 font-bold text-amber-800 hover:bg-amber-100 shrink-0 cursor-pointer"
                    >
                      {t("Müsait Yap", "Mark Available")}
                    </button>
                  )}
                </div>
              )}

              {/* PRIMARY ACTIONS */}
              <div className="space-y-3 pt-2">
                {isSeller && (
                  <div className="p-3.5 rounded-2xl bg-slate-100 border border-slate-200 text-xs text-slate-700 flex items-center gap-2">
                    <UserCheck className="w-4 h-4 text-emerald-600 shrink-0" />
                    <span>
                      <strong>{t("Bu senin ilanın.", "This is your listing.")}</strong>{" "}
                      {t(
                        "Teklif ve rezerve taleplerini Profilim → Teklifler & Rezerveler sekmesinden yönetebilirsin.",
                        "Manage incoming offers and reservations in My Profile → Offers & Pickups."
                      )}
                    </span>
                  </div>
                )}

                {!isSeller && isUnavailable && (
                  <div
                    className={`p-3 rounded-2xl border text-xs font-bold flex items-center gap-2 ${
                      isSold
                        ? "bg-slate-800 text-white border-slate-800"
                        : "bg-amber-50 text-amber-900 border-amber-300"
                    }`}
                  >
                    {isSold
                      ? t(
                          "✓ Bu ürün satıldı / teslim edildi — yeni teklif veya rezerve alınmıyor.",
                          "✓ This item has been handed over — offers and reservations are closed."
                        )
                      : isReservedByMe
                      ? t(
                          "📌 Bu ürünü sen rezerve ettin. Satıcı onayını Profilim → Teklifler & Rezerveler'den takip edebilirsin.",
                          "📌 You reserved this item. Track seller approval in My Profile → Offers & Pickups."
                        )
                      : t(
                          "📌 Bu ürün rezerve edilmiş — şu an yeni teklif veya rezerve alınmıyor.",
                          "📌 This item is reserved — currently unavailable for new offers."
                        )}
                  </div>
                )}

                {!isSeller && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <button
                      type="button"
                      disabled={isFreeItem || isUnavailable}
                      onClick={handleOpenOffer}
                      className={`py-3.5 px-4 rounded-2xl font-bold text-xs sm:text-sm flex items-center justify-center gap-2 border transition-all ${
                        isFreeItem || isUnavailable
                          ? "bg-slate-100 border-slate-200 text-slate-400 cursor-not-allowed"
                          : activeActionPanel === "offer"
                          ? "bg-slate-900 text-white border-slate-900"
                          : "bg-white hover:bg-slate-50 text-slate-900 border-slate-300 cursor-pointer"
                      }`}
                    >
                      <Tag className="w-4 h-4 text-emerald-600" />
                      <span>
                        {isUnavailable
                          ? t("Teklife Kapalı", "Offers Closed")
                          : isFreeItem
                          ? selectedProduct.listingType === "borrow"
                            ? t("Ödünç Ürün (Teklife Kapalı)", "Borrow Item (No Offers)")
                            : t("Ücretsiz Ürün (Teklife Kapalı)", "Free Item (No Offers)")
                          : t("Teklif Ver (Fiyat Öner)", "Make an Offer")}
                      </span>
                    </button>

                    <button
                      type="button"
                      disabled={isUnavailable}
                      onClick={handleOpenReserve}
                      className={`py-3.5 px-4 rounded-2xl font-bold text-xs sm:text-sm flex items-center justify-center gap-2 transition-all ${
                        isUnavailable
                          ? "bg-slate-100 border border-slate-200 text-slate-400 cursor-not-allowed"
                          : "bg-emerald-600 hover:bg-emerald-700 text-white shadow-md shadow-emerald-600/20 cursor-pointer"
                      }`}
                    >
                      <CalendarClock className="w-4 h-4" />
                      <span>
                        {isUnavailable
                          ? isSold
                            ? t("Satıldı / Teslim Edildi", "Handed Over")
                            : t("Rezerve Edildi", "Reserved")
                          : t("Ayırt / Rezerve Et", "Reserve for Pickup")}
                      </span>
                    </button>
                  </div>
                )}

                {/* POPUP 1: MAKE AN OFFER */}
                {canAct && activeActionPanel === "offer" && (
                  <form
                    onSubmit={handleOfferSubmit}
                    className="p-4 rounded-2xl bg-slate-50 border-2 border-slate-900/15 space-y-3 animate-in fade-in duration-150"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-extrabold uppercase tracking-wider text-slate-800">
                        💸 {t("Satıcıya Fiyat Teklifi Gönder", "Send Price Offer")}
                      </span>
                      <div className="flex items-center gap-1.5">
                        {[0.9, 0.85, 0.75].map((ratio) => {
                          const suggested = Math.round(
                            selectedProduct.price * ratio
                          );
                          return (
                            <button
                              key={ratio}
                              type="button"
                              onClick={() => setOfferAmount(String(suggested))}
                              className="px-2 py-0.5 rounded-md bg-white hover:bg-emerald-50 border border-slate-200 text-[11px] font-bold text-emerald-700 cursor-pointer"
                            >
                              {suggested} ₺
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    <div className="grid sm:grid-cols-3 gap-2.5">
                      <div>
                        <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                          {t("Teklifin (TL)", "Your Offer (TL)")}
                        </label>
                        <input
                          type="number"
                          required
                          min={1}
                          value={offerAmount}
                          onChange={(e) => setOfferAmount(e.target.value)}
                          className="w-full px-3 py-2 text-sm font-bold rounded-xl border border-slate-200 bg-white"
                        />
                      </div>
                      <div className="sm:col-span-2">
                        <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                          {t("Kısa Not (Opsiyonel)", "Short Note (Optional)")}
                        </label>
                        <input
                          type="text"
                          value={offerNote}
                          onChange={(e) => setOfferNote(e.target.value)}
                          placeholder={t(
                            "Örn: Bugün kütüphane önünde nakit alabilirim",
                            "e.g. Can pick up today at the library entrance"
                          )}
                          className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 bg-white"
                        />
                      </div>
                    </div>

                    <div className="flex justify-end gap-2">
                      <button
                        type="button"
                        onClick={() => setActiveActionPanel("none")}
                        className="px-3 py-1.5 rounded-lg text-xs font-semibold text-slate-600 cursor-pointer"
                      >
                        {t("İptal", "Cancel")}
                      </button>
                      <button
                        type="submit"
                        className="px-4 py-2 rounded-xl bg-slate-900 hover:bg-emerald-600 text-white text-xs font-bold transition-colors cursor-pointer"
                      >
                        {t("Teklifi Gönder", "Send Offer")}
                      </button>
                    </div>
                  </form>
                )}

                {/* POPUP 2: RESERVE FOR PICKUP */}
                {canAct && activeActionPanel === "reserve" && (
                  <form
                    onSubmit={handleReserveSubmit}
                    className="p-4 rounded-2xl bg-emerald-50/80 border-2 border-emerald-500/30 space-y-3 animate-in fade-in duration-150"
                  >
                    <div className="text-xs font-extrabold uppercase tracking-wider text-emerald-950">
                      📌{" "}
                      {t(
                        "Kampüs İçi Teslimat İçin Rezerve Et",
                        "Reserve for Campus Pickup"
                      )}
                    </div>

                    <div className="grid sm:grid-cols-2 gap-2.5">
                      <div>
                        <label className="block text-[11px] font-semibold text-emerald-900 mb-1">
                          {t("Buluşma Noktası", "Meeting Spot")}
                        </label>
                        <input
                          type="text"
                          list="campus-spots-reserve"
                          value={resHandover}
                          onChange={(e) => setResHandover(e.target.value)}
                          placeholder={t(
                            "Örn: Kütüphane Önü veya başka bir yer",
                            "e.g. Library Entrance or custom spot"
                          )}
                          className="w-full px-3 py-2 text-xs font-semibold rounded-xl border border-emerald-300 bg-white text-slate-800"
                        />
                        <datalist id="campus-spots-reserve">
                          {CAMPUS_HANDOVER_POINTS.map((pt) => (
                            <option
                              key={pt.id}
                              value={getLocalizedHandoverName(pt.id, lang)}
                            />
                          ))}
                        </datalist>
                      </div>
                      <div>
                        <label className="block text-[11px] font-semibold text-emerald-900 mb-1">
                          {t("Teslim Günü & Saati", "Pickup Day & Time")}
                        </label>
                        <input
                          type="text"
                          required
                          value={resTime}
                          onChange={(e) => setResTime(e.target.value)}
                          placeholder={t(
                            "Örn: Yarın saat 13:00",
                            "e.g. Tomorrow at 13:00"
                          )}
                          className="w-full px-3 py-2 text-xs font-semibold rounded-xl border border-emerald-300 bg-white text-slate-800"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-[11px] font-semibold text-emerald-900 mb-1">
                        {t("Satıcıya Teslimat Notun", "Pickup Note to Seller")}
                      </label>
                      <input
                        type="text"
                        required
                        value={resNote}
                        onChange={(e) => setResNote(e.target.value)}
                        className="w-full px-3 py-2 text-xs rounded-xl border border-emerald-300 bg-white text-slate-800"
                      />
                    </div>

                    <div className="flex justify-end gap-2">
                      <button
                        type="button"
                        onClick={() => setActiveActionPanel("none")}
                        className="px-3 py-1.5 rounded-lg text-xs font-semibold text-slate-600 cursor-pointer"
                      >
                        {t("Vazgeç", "Cancel")}
                      </button>
                      <button
                        type="submit"
                        className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold shadow-sm cursor-pointer"
                      >
                        {t("Ürünü Ayırt / Rezerve Et", "Confirm Reservation")}
                      </button>
                    </div>
                  </form>
                )}
              </div>
            </div>
          </div>

          {/* PUBLIC Q&A SECTION */}
          <div className="pt-6 border-t border-slate-200 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <div className="w-9 h-9 rounded-xl bg-slate-900 text-emerald-400 flex items-center justify-center">
                  <MessageCircle className="w-5 h-5" />
                </div>
                <div>
                  <h2 className="text-base font-extrabold text-slate-900">
                    {t("Ürün Soruları — Soru & Cevap", "Public Product Q&A")} (
                    {selectedProduct.questions.length})
                  </h2>
                  <p className="text-xs text-slate-500">
                    {t(
                      "Herkese açık soru-cevap alanı. Satıcıya ürün veya sınav uygunluğu hakkında soru sorabilirsin.",
                      "Ask public questions about condition, course compatibility, or pickup times."
                    )}
                  </p>
                </div>
              </div>
            </div>

            <form
              onSubmit={handleAskQuestion}
              className="flex flex-col sm:flex-row gap-2.5"
            >
              <input
                type="text"
                value={questionText}
                onChange={(e) => setQuestionText(e.target.value)}
                placeholder={t(
                  "Satıcıya soru sor (Örn: Casio fx-991EX mi? Sınavda geçerli mi?)",
                  "Ask the seller a question (e.g. Is this allowed in engineering exams?)"
                )}
                className="flex-1 px-4 py-3 text-xs sm:text-sm rounded-2xl border border-slate-200 bg-slate-50 focus:bg-white focus:outline-none focus:border-emerald-500"
              />
              <button
                type="submit"
                className="px-5 py-3 rounded-2xl bg-slate-900 hover:bg-emerald-600 text-white font-bold text-xs sm:text-sm flex items-center justify-center gap-2 transition-colors shrink-0 cursor-pointer"
              >
                <Send className="w-4 h-4" />
                <span>{t("Soru Sor", "Ask Question")}</span>
              </button>
            </form>

            <div className="space-y-3">
              {selectedProduct.questions.length === 0 ? (
                <div className="p-6 rounded-2xl bg-slate-50 border border-slate-200/80 text-center text-xs text-slate-500">
                  {t(
                    "Bu ürün için henüz soru sorulmadı. İlk soruyu sen sor!",
                    "No questions yet. Be the first to ask!"
                  )}
                </div>
              ) : (
                selectedProduct.questions.map((qa) => (
                  <div
                    key={qa.id}
                    className="p-4 rounded-2xl bg-slate-50 border border-slate-200/90 space-y-3"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-start gap-2.5">
                        <div className="w-7 h-7 rounded-lg bg-slate-200 text-slate-700 font-bold text-[11px] flex items-center justify-center shrink-0 mt-0.5">
                          {getInitials(qa.askerName)}
                        </div>
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="text-xs font-bold text-slate-900">
                              {qa.askerName}
                            </span>
                            <span className="text-[11px] text-slate-500">
                              ({getLocalizedDepartment(qa.askerDepartment, lang)})
                            </span>
                            <span className="text-[10px] text-slate-400">
                              • {qa.createdAt}
                            </span>
                          </div>
                          <p className="text-xs sm:text-sm text-slate-800 mt-1 font-medium">
                            {qa.question}
                          </p>
                        </div>
                      </div>

                      {!qa.answer && isSeller && (
                        <button
                          type="button"
                          onClick={() =>
                            setReplyingToQuestionId(
                              replyingToQuestionId === qa.id ? null : qa.id
                            )
                          }
                          className="text-xs font-bold text-emerald-700 hover:text-emerald-800 bg-emerald-50 px-2.5 py-1 rounded-lg border border-emerald-200 shrink-0 cursor-pointer"
                        >
                          {t("Satıcı Olarak Cevapla", "Reply as Seller")}
                        </button>
                      )}
                    </div>

                    {qa.answer && (
                      <div className="ml-6 sm:ml-9 p-3.5 rounded-xl bg-white border border-emerald-200/90 shadow-sm">
                        <div className="flex items-center gap-2 mb-1">
                          <span className="text-xs font-bold text-slate-900">
                            {qa.sellerName || selectedProduct.sellerName}
                          </span>
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-emerald-600 text-white text-[10px] font-extrabold uppercase tracking-wider">
                            <UserCheck className="w-3 h-3" />
                            {t("Satıcı", "Seller")}
                          </span>
                          {qa.answeredAt && (
                            <span className="text-[10px] text-slate-400">
                              • {qa.answeredAt}
                            </span>
                          )}
                        </div>
                        <p className="text-xs sm:text-sm text-slate-700 leading-relaxed">
                          {qa.answer}
                        </p>
                      </div>
                    )}

                    {replyingToQuestionId === qa.id && !qa.answer && isSeller && (
                      <form
                        onSubmit={(e) => handleAnswerSubmit(e, qa.id)}
                        className="ml-6 sm:ml-9 flex gap-2 pt-1"
                      >
                        <input
                          type="text"
                          required
                          value={answerText}
                          onChange={(e) => setAnswerText(e.target.value)}
                          placeholder={t(
                            "Satıcı yanıtınızı yazın...",
                            "Write your seller reply..."
                          )}
                          className="flex-1 px-3 py-2 text-xs rounded-xl border border-emerald-300 bg-white"
                        />
                        <button
                          type="submit"
                          className="px-4 py-2 rounded-xl bg-emerald-600 text-white text-xs font-bold cursor-pointer"
                        >
                          {t("Yanıtla", "Reply")}
                        </button>
                      </form>
                    )}
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
