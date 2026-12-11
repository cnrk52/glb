"use client";

import React, { useEffect, useRef, useState } from "react";
import {
  Bell,
  ChevronDown,
  Globe,
  Leaf,
  LogOut,
  MessageSquare,
  Package,
  Pin,
  Plus,
  Recycle,
  Search,
  ShoppingBag,
  Tag,
  User as UserIcon,
  X,
} from "lucide-react";
import { APP_NAME, CAMPUS_BADGE } from "@/lib/constants";
import { getLocalizedDepartment } from "@/lib/i18n";
import { useApp } from "@/context/AppContext";
import { getInitials } from "@/lib/utils";

export function Navbar() {
  const {
    lang,
    toggleLang,
    t,
    isFirestoreConnected,
    currentUser,
    openAuthModal,
    activeMainTab,
    setActiveMainTab,
    searchQuery,
    setSearchQuery,
    openAddListingModal,
    openDashboard,
    logout,
    notifications,
    markAllNotificationsRead,
    markNotificationRead,
    offers,
    reservations,
    directMessages,
    products,
    setSelectedProduct,
    openImpact,
  } = useApp();

  const [isNotifOpen, setIsNotifOpen] = useState(false);
  const [isProfileOpen, setIsProfileOpen] = useState(false);

  const notifRef = useRef<HTMLDivElement>(null);
  const profileRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (notifRef.current && !notifRef.current.contains(e.target as Node)) {
        setIsNotifOpen(false);
      }
      if (profileRef.current && !profileRef.current.contains(e.target as Node)) {
        setIsProfileOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const myNotifications = currentUser
    ? notifications.filter((n) => n.userId === currentUser.id)
    : [];
  const unreadCount = myNotifications.filter((n) => !n.isRead).length;
  const myMessagesCount = currentUser
    ? directMessages.filter(
        (m) => m.receiverId === currentUser.id || m.senderId === currentUser.id
      ).length
    : 0;
  const pendingIncomingOffersCount = currentUser
    ? offers.filter(
        (o) => o.sellerId === currentUser.id && o.status === "pending"
      ).length
    : 0;
  const pendingIncomingResCount = currentUser
    ? reservations.filter(
        (r) => r.sellerId === currentUser.id && r.status === "pending"
      ).length
    : 0;
  const unreadMessagesCount = currentUser
    ? directMessages.filter(
        (m) => m.receiverId === currentUser.id && !m.isRead
      ).length
    : 0;

  return (
    <>
      <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-slate-200/90 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="h-[72px] flex items-center justify-between gap-2 lg:gap-3 min-w-0">
            {/* 1. LEFT: [APP_NAME] Logo & Campus Badge */}
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => {
                  setActiveMainTab("vitrin");
                  setSearchQuery("");
                }}
                className="flex items-center gap-2 text-left group cursor-pointer"
              >
                <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-emerald-600 group-hover:bg-emerald-700 text-white flex items-center justify-center shadow-sm shadow-emerald-600/20 transition-colors shrink-0">
                  <Recycle className="w-5 h-5 stroke-[2.3]" />
                </div>
                <div>
                  <div className="flex items-center gap-1.5">
                    <span className="text-base sm:text-lg font-extrabold tracking-tight text-slate-900">
                      {APP_NAME}
                    </span>
                    <span className="hidden 2xl:inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200">
                      {CAMPUS_BADGE}
                    </span>
                    <span
                      className={`hidden sm:inline-flex items-center gap-1 px-1.5 py-0.5 rounded-full text-[10px] font-bold border ${
                        isFirestoreConnected
                          ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                          : "bg-amber-50 text-amber-700 border-amber-200"
                      }`}
                      title={
                        isFirestoreConnected
                          ? t(
                              "Firebase Cloud Firestore canlı bağlı",
                              "Firebase Cloud Firestore live connected"
                            )
                          : t("Bağlanıyor...", "Connecting...")
                      }
                    >
                      <span
                        className={`w-1.5 h-1.5 rounded-full ${
                          isFirestoreConnected
                            ? "bg-emerald-500 animate-pulse"
                            : "bg-amber-500"
                        }`}
                      />
                      <span className="hidden xl:inline">
                        {isFirestoreConnected
                          ? t("Canlı", "Live")
                          : t("Bağlanıyor", "Connecting")}
                      </span>
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-500 hidden xl:block">
                    {t(
                      "AGU Sümer Kampüsü • SDG 4 & 12",
                      "AGU Sümer Campus • SDG 4 & 12"
                    )}
                  </p>
                </div>
              </button>
            </div>

            {/* 2. CENTER-LEFT: Main View Switcher (Vitrin vs İhtiyaç Panosu) */}
            <nav className="hidden md:flex items-center p-1 bg-slate-100 rounded-xl border border-slate-200/80 shrink-0">
              <button
                type="button"
                onClick={() => setActiveMainTab("vitrin")}
                className={`flex items-center gap-1.5 px-2.5 lg:px-3 py-2 rounded-lg text-xs font-semibold transition-all whitespace-nowrap cursor-pointer ${
                  activeMainTab === "vitrin"
                    ? "bg-white text-slate-900 shadow-sm border border-slate-200/60"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                <ShoppingBag
                  className={`w-4 h-4 shrink-0 ${
                    activeMainTab === "vitrin"
                      ? "text-emerald-600"
                      : "text-slate-500"
                  }`}
                />
                <span>{t("Vitrin", "Marketplace")}</span>
                <span className="text-[11px] px-1.5 py-0.5 rounded-full bg-slate-100 text-slate-600 font-bold">
                  {products.length}
                </span>
              </button>

              <button
                type="button"
                onClick={() => setActiveMainTab("wishboard")}
                className={`flex items-center gap-1.5 px-2.5 lg:px-3 py-2 rounded-lg text-xs font-semibold transition-all whitespace-nowrap cursor-pointer ${
                  activeMainTab === "wishboard"
                    ? "bg-white text-slate-900 shadow-sm border border-slate-200/60"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                <Pin
                  className={`w-4 h-4 shrink-0 ${
                    activeMainTab === "wishboard"
                      ? "text-emerald-600"
                      : "text-slate-500"
                  }`}
                />
                <span>{t("İhtiyaç Panosu", "Wishboard")}</span>
              </button>
            </nav>

            {/* 3. CENTER: Global Search Bar (Wide on xl+, Full-width second row below xl) */}
            <div className="flex-1 min-w-[240px] max-w-md hidden xl:block">
              <div className="relative">
                <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder={t(
                    "Ürün, ders kitabı, lab önlüğü ara...",
                    "Search items, textbooks, lab coats..."
                  )}
                  className="w-full pl-10 pr-8 py-2 text-xs sm:text-sm rounded-xl bg-slate-100/90 hover:bg-slate-100 focus:bg-white border border-slate-200/80 focus:border-emerald-500 text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 transition-all"
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => setSearchQuery("")}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 p-0.5 rounded-md cursor-pointer"
                    title={t("Aramayı Temizle", "Clear Search")}
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            </div>

            {/* 4. RIGHT: Action & User Area */}
            <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
              {/* Language Switcher Pill (TR / EN) */}
              <button
                type="button"
                onClick={toggleLang}
                className="inline-flex items-center gap-1 px-2 py-2 rounded-xl bg-slate-100 hover:bg-slate-200/70 text-slate-700 border border-slate-200/80 text-xs font-extrabold transition-colors cursor-pointer"
                title={t("Switch to English", "Türkçe'ye Geç")}
              >
                <Globe className="w-3.5 h-3.5 text-emerald-600" />
                <span>{lang === "tr" ? "EN" : "TR"}</span>
              </button>

              {/* Primary CTA Button: "+ İlan Ekle" */}
              <button
                type="button"
                onClick={() =>
                  openAddListingModal(
                    activeMainTab === "wishboard" ? "need" : "product"
                  )
                }
                className="inline-flex items-center gap-1 px-2.5 sm:px-3 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 active:bg-emerald-800 text-white font-semibold text-xs shadow-sm shadow-emerald-600/20 whitespace-nowrap transition-all cursor-pointer"
              >
                <Plus className="w-4 h-4 stroke-[2.5]" />
                <span>{t("İlan Ekle", "Post")}</span>
              </button>

              {/* Campus Impact panel */}
              <button
                type="button"
                onClick={openImpact}
                className="hidden md:inline-flex items-center gap-1.5 px-2.5 py-2 rounded-xl bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border border-emerald-200 text-xs font-bold transition-colors whitespace-nowrap cursor-pointer"
                title={t("Kampüs Etkisi (Impact)", "Campus Impact")}
              >
                <Leaf className="w-4 h-4" />
                <span className="hidden xl:inline">
                  {t("Etki", "Impact")}
                </span>
              </button>

              {/* Guest Login / Register Buttons vs Logged-in Notifications & Profile */}
              {!currentUser ? (
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => openAuthModal("login")}
                    className="px-3 py-2 rounded-xl bg-slate-100 hover:bg-slate-200/80 text-slate-800 border border-slate-200 text-xs font-bold whitespace-nowrap transition-colors cursor-pointer"
                  >
                    {t("Giriş Yap", "Log In")}
                  </button>
                  <button
                    type="button"
                    onClick={() => openAuthModal("register")}
                    className="hidden sm:inline-flex px-3 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold whitespace-nowrap transition-colors cursor-pointer"
                  >
                    {t("Kayıt Ol", "Register")}
                  </button>
                </div>
              ) : (
                <>
              {/* Notifications / Offers Bell Icon */}
              <div className="relative" ref={notifRef}>
                <button
                  type="button"
                  onClick={() => {
                    setIsNotifOpen((prev) => !prev);
                    setIsProfileOpen(false);
                  }}
                  className="relative p-2.5 rounded-xl bg-slate-100 hover:bg-slate-200/70 text-slate-700 border border-slate-200/80 transition-colors cursor-pointer"
                  title={t(
                    "Bildirimler, Teklifler ve Mesajlar",
                    "Notifications, Offers & Messages"
                  )}
                >
                  <Bell className="w-4 h-4 sm:w-5 sm:h-5" />
                  {unreadCount > 0 && (
                    <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 rounded-full bg-rose-600 text-white text-[10px] font-bold flex items-center justify-center shadow-sm">
                      {unreadCount}
                    </span>
                  )}
                </button>

                {/* Notifications Dropdown */}
                {isNotifOpen && (
                  <div className="absolute right-0 mt-2 w-80 sm:w-96 bg-white rounded-2xl border border-slate-200 shadow-xl overflow-hidden z-50 animate-in fade-in slide-in-from-top-2 duration-150">
                    <div className="p-3.5 bg-slate-50 border-b border-slate-200 flex items-center justify-between">
                      <div>
                        <h3 className="text-xs font-bold uppercase tracking-wider text-slate-800">
                          {t("Bildirimler & Teklifler", "Notifications & Offers")}
                        </h3>
                        <p className="text-[11px] text-slate-500">
                          {t(
                            "Teklif, rezervasyon ve ihtiyaç yanıtların",
                            "Your offers, reservations, and wishboard replies"
                          )}
                        </p>
                      </div>
                      {unreadCount > 0 && (
                        <button
                          type="button"
                          onClick={markAllNotificationsRead}
                          className="text-xs font-semibold text-emerald-600 hover:text-emerald-700 cursor-pointer"
                        >
                          {t("Tümünü Okundu İşaretle", "Mark all read")}
                        </button>
                      )}
                    </div>

                    <div className="max-h-80 overflow-y-auto divide-y divide-slate-100">
                      {myNotifications.length === 0 ? (
                        <div className="p-6 text-center text-xs text-slate-400">
                          {t(
                            "Henüz yeni bildiriminiz bulunmuyor.",
                            "No new notifications yet."
                          )}
                        </div>
                      ) : (
                        myNotifications.map((notif) => (
                          <button
                            key={notif.id}
                            type="button"
                            onClick={() => {
                              markNotificationRead(notif.id);
                              setIsNotifOpen(false);
                              if (notif.targetDashboardTab) {
                                openDashboard(notif.targetDashboardTab);
                              } else if (notif.relatedProductId) {
                                const prod = products.find(
                                  (p) => p.id === notif.relatedProductId
                                );
                                if (prod) setSelectedProduct(prod);
                              }
                            }}
                            className={`w-full p-3.5 text-left hover:bg-slate-50 transition-colors flex items-start gap-3 cursor-pointer ${
                              !notif.isRead ? "bg-emerald-50/40" : ""
                            }`}
                          >
                            <div
                              className={`w-2 h-2 rounded-full mt-1.5 shrink-0 ${
                                !notif.isRead
                                  ? "bg-emerald-500"
                                  : "bg-slate-300"
                              }`}
                            />
                            <div className="flex-1 min-w-0">
                              <div className="flex items-center justify-between gap-2">
                                <span className="text-xs font-bold text-slate-900 truncate">
                                  {notif.title}
                                </span>
                                <span className="text-[10px] text-slate-400 shrink-0">
                                  {notif.createdAt}
                                </span>
                              </div>
                              <p className="text-xs text-slate-600 mt-0.5 line-clamp-2">
                                {notif.body}
                              </p>
                            </div>
                          </button>
                        ))
                      )}
                    </div>

                    <div className="p-2.5 bg-slate-50 border-t border-slate-200 grid grid-cols-2 gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          setIsNotifOpen(false);
                          openDashboard("offers_reservations");
                        }}
                        className="py-1.5 px-2.5 rounded-lg bg-white hover:bg-emerald-50 text-xs font-semibold text-slate-700 hover:text-emerald-700 border border-slate-200 transition-colors cursor-pointer"
                      >
                        {t("Teklif & Rezerveler", "Offers & Pickups")} (
                        {pendingIncomingOffersCount + pendingIncomingResCount})
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setIsNotifOpen(false);
                          openDashboard("messages");
                        }}
                        className="py-1.5 px-2.5 rounded-lg bg-white hover:bg-emerald-50 text-xs font-semibold text-slate-700 hover:text-emerald-700 border border-slate-200 transition-colors cursor-pointer"
                      >
                        {t("Mesajlarım", "Messages")} ({myMessagesCount})
                      </button>
                    </div>
                  </div>
                )}
              </div>

              {/* User Profile Dropdown / Avatar */}
              <div className="relative" ref={profileRef}>
                <button
                  type="button"
                  onClick={() => {
                    setIsProfileOpen((prev) => !prev);
                    setIsNotifOpen(false);
                  }}
                  className="flex items-center gap-2 p-1.5 pr-2.5 rounded-xl bg-slate-100 hover:bg-slate-200/70 border border-slate-200/80 transition-colors cursor-pointer"
                >
                  {currentUser.avatarUrl ? (
                    <img
                      src={currentUser.avatarUrl}
                      alt={currentUser.fullName}
                      className="w-8 h-8 rounded-lg object-cover border border-emerald-500/40"
                    />
                  ) : (
                    <div className="w-8 h-8 rounded-lg bg-slate-800 text-emerald-400 font-bold text-xs flex items-center justify-center">
                      {getInitials(currentUser.fullName)}
                    </div>
                  )}
                  <div className="hidden 2xl:block text-left max-w-[120px]">
                    <div className="text-xs font-bold text-slate-900 truncate">
                      {currentUser.fullName || t("AGÜ Öğrencisi", "AGU Student")}
                    </div>
                    <div className="text-[10px] text-slate-500 truncate">
                      {currentUser.department
                        ? getLocalizedDepartment(currentUser.department, lang)
                        : t("Bölüm Seçilmedi", "No Department")}
                    </div>
                  </div>
                  <ChevronDown className="w-3.5 h-3.5 text-slate-500" />
                </button>

                {/* Dropdown Menu */}
                {isProfileOpen && (
                  <div className="absolute right-0 mt-2 w-64 bg-white rounded-2xl border border-slate-200 shadow-xl overflow-hidden z-50 animate-in fade-in slide-in-from-top-2 duration-150">
                    <div className="p-3.5 bg-slate-50 border-b border-slate-200">
                      <div className="text-xs font-bold text-slate-900">
                        {currentUser.fullName}
                      </div>
                      <div className="text-[11px] text-emerald-700 font-medium">
                        {getLocalizedDepartment(currentUser.department, lang)}
                      </div>
                      <div className="text-[11px] text-slate-400 truncate mt-0.5">
                        {currentUser.email}
                      </div>
                    </div>

                    <div className="p-1.5 space-y-0.5">
                      <button
                        type="button"
                        onClick={() => {
                          setIsProfileOpen(false);
                          openDashboard("profile");
                        }}
                        className="w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-semibold text-slate-700 hover:bg-slate-100 transition-colors cursor-pointer"
                      >
                        <span className="flex items-center gap-2.5">
                          <UserIcon className="w-4 h-4 text-emerald-600" />
                          {t("Profilim & Ayarlar", "My Profile & Settings")}
                        </span>
                      </button>

                      <button
                        type="button"
                        onClick={() => {
                          setIsProfileOpen(false);
                          openDashboard("my_products");
                        }}
                        className="w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-semibold text-slate-700 hover:bg-slate-100 transition-colors cursor-pointer"
                      >
                        <span className="flex items-center gap-2.5">
                          <ShoppingBag className="w-4 h-4 text-emerald-600" />
                          {t("Vitrin İlanlarım", "My Marketplace Listings")}
                        </span>
                      </button>

                      <button
                        type="button"
                        onClick={() => {
                          setIsProfileOpen(false);
                          openImpact();
                        }}
                        className="w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-semibold text-slate-700 hover:bg-slate-100 transition-colors cursor-pointer md:hidden"
                      >
                        <span className="flex items-center gap-2.5">
                          <Leaf className="w-4 h-4 text-emerald-600" />
                          {t("Kampüs Etkisi", "Campus Impact")}
                        </span>
                      </button>

                      <button
                        type="button"
                        onClick={() => {
                          setIsProfileOpen(false);
                          openDashboard("my_needs");
                        }}
                        className="w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-semibold text-slate-700 hover:bg-slate-100 transition-colors cursor-pointer"
                      >
                        <span className="flex items-center gap-2.5">
                          <Package className="w-4 h-4 text-emerald-600" />
                          {t("İhtiyaç İlanlarım", "My Need Requests")}
                        </span>
                      </button>

                      <button
                        type="button"
                        onClick={() => {
                          setIsProfileOpen(false);
                          openDashboard("offers_reservations");
                        }}
                        className="w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-semibold text-slate-700 hover:bg-slate-100 transition-colors cursor-pointer"
                      >
                        <span className="flex items-center gap-2.5">
                          <Tag className="w-4 h-4 text-emerald-600" />
                          {t("Tekliflerim & Rezervelerim", "My Offers & Pickups")}
                        </span>
                        {pendingIncomingOffersCount + pendingIncomingResCount >
                          0 && (
                          <span className="px-1.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800 text-[10px] font-bold">
                            {pendingIncomingOffersCount +
                              pendingIncomingResCount}
                          </span>
                        )}
                      </button>

                      <button
                        type="button"
                        onClick={() => {
                          setIsProfileOpen(false);
                          openDashboard("messages");
                        }}
                        className="w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-semibold text-slate-700 hover:bg-slate-100 transition-colors cursor-pointer"
                      >
                        <span className="flex items-center gap-2.5">
                          <MessageSquare className="w-4 h-4 text-emerald-600" />
                          {t('Mesajlarım ("Bende Var")', "My Messages")}
                        </span>
                        {unreadMessagesCount > 0 && (
                          <span className="px-1.5 py-0.5 rounded-full bg-rose-100 text-rose-700 text-[10px] font-bold">
                            {unreadMessagesCount}
                          </span>
                        )}
                      </button>
                    </div>

                    <div className="p-1.5 border-t border-slate-100 space-y-0.5">
                      <button
                        type="button"
                        onClick={() => {
                          setIsProfileOpen(false);
                          logout();
                        }}
                        className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-semibold text-rose-600 hover:bg-rose-50 transition-colors cursor-pointer"
                      >
                        <LogOut className="w-4 h-4" />
                        <span>{t("Çıkış Yap", "Log Out")}</span>
                      </button>
                    </div>
                  </div>
                )}
              </div>
                </>
              )}
            </div>
          </div>

          {/* Mobile View Switcher & Full-Width Search Bar (below xl) */}
          <div className="pb-3 space-y-2.5 xl:hidden">
            <div className="grid grid-cols-2 p-1 bg-slate-100 rounded-xl border border-slate-200 md:hidden">
              <button
                type="button"
                onClick={() => setActiveMainTab("vitrin")}
                className={`py-2 rounded-lg text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer ${
                  activeMainTab === "vitrin"
                    ? "bg-white text-slate-900 shadow-sm"
                    : "text-slate-600"
                }`}
              >
                <span>
                  🛍️ {t("Vitrin", "Marketplace")} ({products.length})
                </span>
              </button>
              <button
                type="button"
                onClick={() => setActiveMainTab("wishboard")}
                className={`py-2 rounded-lg text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer ${
                  activeMainTab === "wishboard"
                    ? "bg-white text-slate-900 shadow-sm"
                    : "text-slate-600"
                }`}
              >
                <span>📌 {t("İhtiyaç Panosu", "Wishboard")}</span>
              </button>
            </div>

            <div className="relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={t(
                  "Ürün, ders kitabı, lab önlüğü ara...",
                  "Search items, textbooks, lab coats..."
                )}
                className="w-full pl-10 pr-8 py-2.5 text-xs sm:text-sm rounded-xl bg-slate-100/90 hover:bg-slate-100 focus:bg-white border border-slate-200/80 focus:border-emerald-500 text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 transition-all"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery("")}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          </div>
        </div>
      </header>

      {/* Mobile Floating Action Button (FAB) for "+ İlan Ekle" */}
      <button
        type="button"
        onClick={() =>
          openAddListingModal(
            activeMainTab === "wishboard" ? "need" : "product"
          )
        }
        className="md:hidden fixed bottom-5 right-5 z-30 flex items-center gap-2 px-4 py-3.5 rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs shadow-xl shadow-emerald-600/30 border border-emerald-400/30 cursor-pointer"
      >
        <Plus className="w-4 h-4 stroke-[2.5]" />
        <span>{t("+ İlan Ekle", "+ Post Item")}</span>
      </button>
    </>
  );
}
