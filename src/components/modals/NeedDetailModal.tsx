"use client";

import React, { useState } from "react";
import {
  CheckCircle2,
  Gift,
  HandHeart,
  Link2,
  MapPin,
  MessageCircle,
  Send,
  Tag,
  Wallet,
  X,
} from "lucide-react";
import {
  CAMPUS_HANDOVER_POINTS,
  NEED_URGENCY_CONFIG,
} from "@/lib/constants";
import { CampusHandoverPoint } from "@/types";
import { useApp } from "@/context/AppContext";
import { getInitials } from "@/lib/utils";
import {
  formatLocalizedPrice,
  getLocalizedCategoryLabel,
  getLocalizedDepartment,
  getLocalizedHandoverName,
  getLocalizedUrgencyLabel,
} from "@/lib/i18n";

export function NeedDetailModal() {
  const {
    lang,
    t,
    selectedNeedPost,
    setSelectedNeedPost,
    products,
    currentUser,
    requireAuth,
    sendHaveItemMessage,
    addNeedComment,
  } = useApp();

  const [message, setMessage] = useState("");
  const [offerMode, setOfferMode] = useState<
    "link_product" | "custom_price" | "free_share"
  >("free_share");
  const [linkedProductId, setLinkedProductId] = useState<string>("");
  const [proposedPrice, setProposedPrice] = useState<string>("100");
  const [handoverPoint, setHandoverPoint] =
    useState<CampusHandoverPoint>("Çelik Kafe");

  const [commentText, setCommentText] = useState("");
  const [commentMode, setCommentMode] = useState<"comment" | "price" | "free">(
    "comment"
  );
  const [commentPrice, setCommentPrice] = useState("100");

  if (!selectedNeedPost) return null;

  const comments = selectedNeedPost.comments || [];
  const isRequester = currentUser?.id === selectedNeedPost.requesterId;
  const isFulfilled = selectedNeedPost.status === "fulfilled";
  const canMessage = !isRequester && !isFulfilled;

  const handleCommentSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!requireAuth("login")) return;
    if (!commentText.trim()) return;
    addNeedComment(selectedNeedPost.id, commentText, {
      isFreeOffer: commentMode === "free",
      offerPrice:
        commentMode === "price" ? Number(commentPrice) || 0 : undefined,
    });
    setCommentText("");
    setCommentMode("comment");
  };

  const urgencyObj = NEED_URGENCY_CONFIG[selectedNeedPost.urgency];
  const availableProducts = products.filter((p) => p.status !== "sold");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!requireAuth("login")) return;
    if (!message.trim() || !canMessage) return;

    sendHaveItemMessage({
      needPostId: selectedNeedPost.id,
      message,
      linkedProductId:
        offerMode === "link_product" && linkedProductId
          ? linkedProductId
          : undefined,
      proposedPrice:
        offerMode === "custom_price"
          ? Number(proposedPrice) || 0
          : offerMode === "free_share"
          ? 0
          : undefined,
      isFreeOffer: offerMode === "free_share",
      handoverPoint,
    });

    setMessage("");
    setSelectedNeedPost(null);
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/70 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-white rounded-3xl max-w-2xl w-full border border-slate-200 shadow-2xl overflow-hidden my-6 animate-in fade-in zoom-in-95 duration-150">
        {/* Top Header */}
        <div className="px-6 py-4 bg-slate-900 text-white flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span
              className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-bold border ${urgencyObj.badgeClass}`}
            >
              <span className={`w-2 h-2 rounded-full ${urgencyObj.dotClass}`} />
              {getLocalizedUrgencyLabel(selectedNeedPost.urgency, lang)}
            </span>
            <span className="text-xs text-slate-300 font-medium">
              • {t("İhtiyaç Panosu Detayı", "Wishboard Request Details")}
            </span>
          </div>

          <button
            type="button"
            onClick={() => setSelectedNeedPost(null)}
            className="p-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 space-y-6 max-h-[82vh] overflow-y-auto">
          {/* Detailed Need Request Box */}
          <div className="p-5 rounded-2xl bg-slate-50 border border-slate-200/90 space-y-4">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="w-11 h-11 rounded-xl bg-slate-900 text-emerald-400 font-bold text-sm flex items-center justify-center">
                  {getInitials(selectedNeedPost.requesterName)}
                </div>
                <div>
                  <div className="flex items-center gap-1.5">
                    <span className="text-sm font-bold text-slate-900">
                      {selectedNeedPost.requesterName}
                    </span>
                    <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                  </div>
                  <div className="text-xs text-slate-500">
                    {getLocalizedDepartment(
                      selectedNeedPost.requesterDepartment,
                      lang
                    )}{" "}
                    • {selectedNeedPost.createdAt}
                  </div>
                </div>
              </div>

              <div className="text-right">
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-xl bg-emerald-100 text-emerald-800 border border-emerald-300 text-xs font-extrabold">
                  <Wallet className="w-3.5 h-3.5" />
                  {selectedNeedPost.budgetLabel}
                </span>
              </div>
            </div>

            <div>
              <div className="flex flex-wrap items-center gap-2 mb-1.5">
                <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">
                  {getLocalizedCategoryLabel(selectedNeedPost.category, lang)}
                </span>
                {selectedNeedPost.courseCode && (
                  <span className="px-2 py-0.5 rounded-md bg-slate-200 text-slate-800 text-[10px] font-bold">
                    {selectedNeedPost.courseCode}
                  </span>
                )}
              </div>
              <h2 className="text-lg sm:text-xl font-extrabold text-slate-900">
                {selectedNeedPost.title}
              </h2>
              <p className="text-xs sm:text-sm text-slate-700 mt-2 leading-relaxed">
                {selectedNeedPost.description}
              </p>
            </div>

            <div className="flex items-center gap-2 text-xs font-semibold text-slate-600 pt-2 border-t border-slate-200/70">
              <MapPin className="w-4 h-4 text-emerald-600" />
              <span>
                {t("Tercih Edilen Buluşma Noktası:", "Preferred Meeting Spot:")}{" "}
                <strong className="text-slate-900">
                  {getLocalizedHandoverName(
                    selectedNeedPost.handoverPreference,
                    lang
                  )}
                </strong>
              </span>
            </div>
          </div>

          {/* PUBLIC COMMENTS / OFFERS FEED */}
          <div className="space-y-3">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-xl bg-slate-900 text-emerald-400 flex items-center justify-center">
                <MessageCircle className="w-4 h-4" />
              </div>
              <div>
                <h3 className="text-sm sm:text-base font-extrabold text-slate-900">
                  {t("Teklif / Yorum Akışı", "Public Offers & Comments")} (
                  {comments.length})
                </h3>
                <p className="text-xs text-slate-500">
                  {t(
                    "Herkese açık. “Bende var, şu fiyata verebilirim” gibi yorumlar burada görünür.",
                    'Visible to everyone. Replies like "I have one, can lend it tomorrow" appear here.'
                  )}
                </p>
              </div>
            </div>

            {comments.length === 0 ? (
              <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 text-center text-xs text-slate-500">
                {t(
                  "Henüz yorum yok. İlk yorumu sen yaz!",
                  "No comments yet. Be the first to reply!"
                )}
              </div>
            ) : (
              <div className="space-y-2.5 max-h-64 overflow-y-auto pr-1">
                {comments.map((c) => (
                  <div
                    key={c.id}
                    className="p-3 rounded-2xl bg-slate-50 border border-slate-200 space-y-1.5"
                  >
                    <div className="flex flex-wrap items-center gap-2">
                      <div className="w-7 h-7 rounded-lg bg-slate-800 text-emerald-400 font-bold text-[10px] flex items-center justify-center">
                        {getInitials(c.authorName)}
                      </div>
                      <span className="text-xs font-bold text-slate-900">
                        {c.authorName}
                      </span>
                      <span className="text-[11px] text-slate-500">
                        ({getLocalizedDepartment(c.authorDepartment, lang)})
                      </span>
                      {c.authorId === selectedNeedPost.requesterId && (
                        <span className="px-1.5 py-0.5 rounded-md bg-slate-900 text-white text-[10px] font-bold">
                          {t("İlan Sahibi", "Requester")}
                        </span>
                      )}
                      <span className="text-[10px] text-slate-400">
                        • {c.createdAt}
                      </span>
                      {c.isFreeOffer ? (
                        <span className="ml-auto px-2 py-0.5 rounded-md bg-emerald-100 text-emerald-800 text-[11px] font-extrabold">
                          {t("Ücretsiz verebilirim", "Can share for free")}
                        </span>
                      ) : c.offerPrice ? (
                        <span className="ml-auto px-2 py-0.5 rounded-md bg-slate-900 text-white text-[11px] font-bold">
                          {c.offerPrice} ₺ {t("teklif", "offer")}
                        </span>
                      ) : null}
                    </div>
                    <p className="text-xs sm:text-sm text-slate-800 leading-relaxed">
                      {c.text}
                    </p>
                  </div>
                ))}
              </div>
            )}

            {isFulfilled ? (
              <div className="p-3 rounded-xl bg-slate-100 border border-slate-200 text-xs text-slate-600 font-medium">
                ✓{" "}
                {t(
                  "Bu ihtiyaç karşılandı; yeni yorum alınmıyor.",
                  "This request is fulfilled; comments are closed."
                )}
              </div>
            ) : (
              <form onSubmit={handleCommentSubmit} className="space-y-2">
                <div className="flex flex-wrap items-center gap-1.5">
                  {(
                    [
                      { id: "comment", label: t("Yorum", "Comment") },
                      { id: "price", label: t("Fiyat Öner", "Offer Price") },
                      { id: "free", label: t("Ücretsiz / Ödünç", "Free / Borrow") },
                    ] as const
                  ).map((m) => (
                    <button
                      key={m.id}
                      type="button"
                      onClick={() => setCommentMode(m.id)}
                      className={`px-2.5 py-1 rounded-lg text-[11px] font-bold border cursor-pointer ${
                        commentMode === m.id
                          ? "bg-emerald-600 text-white border-emerald-600"
                          : "bg-white text-slate-600 border-slate-200"
                      }`}
                    >
                      {m.label}
                    </button>
                  ))}
                  {commentMode === "price" && (
                    <input
                      type="number"
                      min={1}
                      required
                      value={commentPrice}
                      onChange={(e) => setCommentPrice(e.target.value)}
                      className="w-24 px-2 py-1 text-xs font-bold rounded-lg border border-slate-200"
                      placeholder="TL"
                    />
                  )}
                </div>
                <div className="flex gap-2">
                  <input
                    type="text"
                    required
                    value={commentText}
                    onChange={(e) => setCommentText(e.target.value)}
                    placeholder={t(
                      "Örn: Bende var, 120 TL'ye Çelik Kafe'de verebilirim",
                      "e.g. I have one, can meet at Çelik Cafe tomorrow"
                    )}
                    className="flex-1 px-3.5 py-2.5 text-xs sm:text-sm rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:outline-none focus:border-emerald-500"
                  />
                  <button
                    type="submit"
                    className="px-4 py-2.5 rounded-xl bg-slate-900 hover:bg-emerald-600 text-white text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer"
                  >
                    <Send className="w-3.5 h-3.5" />
                    <span>{t("Yorum Yap", "Post")}</span>
                  </button>
                </div>
              </form>
            )}
          </div>

          {/* STRUCTURED RESPONSE FORM: "I HAVE THIS ITEM" */}
          {!canMessage ? (
            <div className="p-4 rounded-2xl bg-slate-100 border border-slate-200 text-xs text-slate-700">
              {isRequester
                ? t(
                    "Bu senin ilanın — “Bende var” özel mesajlarını Profilim → Mesajlarım sekmesinden yanıtlayabilirsin.",
                    'This is your request — reply to private "I Have This Item" messages in My Profile → Messages.'
                  )
                : t(
                    "✓ Bu ihtiyaç karşılandığı için özel mesaj gönderimi kapalı.",
                    "✓ Direct messaging is closed because this request has been fulfilled."
                  )}
              <div className="mt-3">
                <button
                  type="button"
                  onClick={() => setSelectedNeedPost(null)}
                  className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-700 bg-white border border-slate-200 hover:bg-slate-50 cursor-pointer"
                >
                  {t("Kapat", "Close")}
                </button>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-xl bg-emerald-600 text-white flex items-center justify-center">
                  <HandHeart className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-sm sm:text-base font-extrabold text-slate-900">
                    {t(
                      "Bende Bu Ürün Var — Yardımcı Ol & Mesaj Gönder",
                      "I Have This Item — Help & Send a Message"
                    )}
                  </h3>
                  <p className="text-xs text-slate-500">
                    {t(
                      "İlan sahibine mesaj yaz, mevcut bir vitrin ilanını bağla veya fiyat/ödünç teklifini ilet.",
                      "Write to the requester, link an existing marketplace listing, or propose a free/paid handover."
                    )}
                  </p>
                </div>
              </div>

              {/* 3-Option Selector */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                <button
                  type="button"
                  onClick={() => setOfferMode("free_share")}
                  className={`p-3 rounded-xl border text-left transition-all cursor-pointer ${
                    offerMode === "free_share"
                      ? "bg-emerald-50 border-emerald-500 text-emerald-900 ring-2 ring-emerald-500/20"
                      : "bg-white border-slate-200 text-slate-700 hover:bg-slate-50"
                  }`}
                >
                  <div className="flex items-center gap-1.5 text-xs font-bold">
                    <Gift className="w-4 h-4 text-emerald-600" />
                    <span>{t("Ücretsiz / Ödünç Ver", "Share Free / Lend")}</span>
                  </div>
                  <p className="text-[10px] text-slate-500 mt-0.5">
                    {t("Dayanışma için bedelsiz paylaş", "Share at zero cost")}
                  </p>
                </button>

                <button
                  type="button"
                  onClick={() => setOfferMode("custom_price")}
                  className={`p-3 rounded-xl border text-left transition-all cursor-pointer ${
                    offerMode === "custom_price"
                      ? "bg-emerald-50 border-emerald-500 text-emerald-900 ring-2 ring-emerald-500/20"
                      : "bg-white border-slate-200 text-slate-700 hover:bg-slate-50"
                  }`}
                >
                  <div className="flex items-center gap-1.5 text-xs font-bold">
                    <Tag className="w-4 h-4 text-emerald-600" />
                    <span>{t("Fiyat Teklif Et", "Propose a Price")}</span>
                  </div>
                  <p className="text-[10px] text-slate-500 mt-0.5">
                    {t("Satış fiyatını belirterek yaz", "Specify your price")}
                  </p>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setOfferMode("link_product");
                    if (!linkedProductId && availableProducts[0]) {
                      setLinkedProductId(availableProducts[0].id);
                    }
                  }}
                  className={`p-3 rounded-xl border text-left transition-all cursor-pointer ${
                    offerMode === "link_product"
                      ? "bg-emerald-50 border-emerald-500 text-emerald-900 ring-2 ring-emerald-500/20"
                      : "bg-white border-slate-200 text-slate-700 hover:bg-slate-50"
                  }`}
                >
                  <div className="flex items-center gap-1.5 text-xs font-bold">
                    <Link2 className="w-4 h-4 text-emerald-600" />
                    <span>{t("Vitrin İlanı Bağla", "Link a Listing")}</span>
                  </div>
                  <p className="text-[10px] text-slate-500 mt-0.5">
                    {t("Mevcut vitrin ilanını ekle", "Attach an existing item")}
                  </p>
                </button>
              </div>

              {offerMode === "custom_price" && (
                <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200">
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    {t("Önerdiğin Fiyat (TL)", "Proposed Price (TL)")}
                  </label>
                  <input
                    type="number"
                    min={1}
                    required
                    value={proposedPrice}
                    onChange={(e) => setProposedPrice(e.target.value)}
                    className="w-full px-3.5 py-2 text-sm font-bold rounded-xl border border-slate-200 bg-white"
                  />
                </div>
              )}

              {offerMode === "link_product" && (
                <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200">
                  <label className="block text-xs font-bold text-slate-700 mb-1.5">
                    {t("Bağlanacak Vitrin İlanını Seç", "Select Listing to Link")}
                  </label>
                  <select
                    value={linkedProductId}
                    onChange={(e) => setLinkedProductId(e.target.value)}
                    className="w-full px-3.5 py-2.5 text-xs font-semibold rounded-xl border border-slate-200 bg-white"
                  >
                    {availableProducts.map((prod) => (
                      <option key={prod.id} value={prod.id}>
                        {prod.title} (
                        {formatLocalizedPrice(
                          prod.price,
                          lang,
                          prod.isFree,
                          prod.listingType
                        )}
                        ) — {prod.sellerName}
                      </option>
                    ))}
                  </select>
                </div>
              )}

              {/* Handover Point Selector (Optional + Custom) */}
              <div className="space-y-2">
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-700">
                  {t("Kampüs Teslim Noktası Önerin", "Suggested Handover Spot")}{" "}
                  <span className="font-normal lowercase text-slate-400">
                    ({t("opsiyonel", "optional")})
                  </span>
                </label>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                  {CAMPUS_HANDOVER_POINTS.map((pt) => {
                    const isSelected = handoverPoint === pt.id;
                    return (
                      <button
                        key={pt.id}
                        type="button"
                        onClick={() => setHandoverPoint(isSelected ? "" : pt.id)}
                        className={`p-2 rounded-xl border text-left text-xs font-semibold transition-all cursor-pointer ${
                          isSelected
                            ? "bg-emerald-50 border-emerald-500 text-emerald-900"
                            : "bg-white border-slate-200 text-slate-600"
                        }`}
                      >
                        📍 {getLocalizedHandoverName(pt.id, lang)}
                      </button>
                    );
                  })}
                </div>
                <input
                  type="text"
                  value={handoverPoint}
                  onChange={(e) => setHandoverPoint(e.target.value)}
                  placeholder={t(
                    "Veya başka bir teslim yeri yaz (opsiyonel)",
                    "Or type another meeting spot (optional)"
                  )}
                  className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 bg-slate-50/50 focus:bg-white focus:outline-none focus:border-emerald-500"
                />
              </div>

              {/* Direct Message Input */}
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1.5">
                  {t(
                    `${selectedNeedPost.requesterName} Adlı Öğrenciye Mesajın`,
                    `Message to ${selectedNeedPost.requesterName}`
                  )}{" "}
                  <span className="text-rose-500">*</span>
                </label>
                <textarea
                  rows={3}
                  required
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder={t(
                    "Örn: Bende temiz L beden önlük var, yarın sabah Çelik Kafe'de verebilirim...",
                    "e.g. I have a clean size L lab coat, can hand it over at Çelik Cafe tomorrow..."
                  )}
                  className="w-full px-4 py-3 text-xs sm:text-sm rounded-2xl border border-slate-200 focus:outline-none focus:border-emerald-500"
                />
              </div>

              <div className="flex items-center justify-end gap-3 pt-2 border-t border-slate-200">
                <button
                  type="button"
                  onClick={() => setSelectedNeedPost(null)}
                  className="px-4 py-2.5 rounded-xl text-xs font-semibold text-slate-600 hover:bg-slate-100 cursor-pointer"
                >
                  {t("Kapat", "Close")}
                </button>
                <button
                  type="submit"
                  className="px-6 py-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs sm:text-sm font-bold shadow-md shadow-emerald-600/20 flex items-center gap-2 cursor-pointer"
                >
                  <Send className="w-4 h-4" />
                  <span>
                    {t(
                      '“Bende Bu Ürün Var” Mesajını Gönder',
                      'Send "I Have This Item" Message'
                    )}
                  </span>
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
