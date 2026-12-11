"use client";

import React, { useEffect, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  FlaskConical,
  Globe,
  GraduationCap,
  KeyRound,
  Leaf,
  Loader2,
  Lock,
  Mail,
  MapPin,
  Recycle,
  ShieldCheck,
  AlertCircle,
  X,
} from "lucide-react";
import {
  ALLOWED_EMAIL_DOMAIN,
  AGU_EMAIL_REGEX,
  APP_NAME,
  CAMPUS_BADGE,
} from "@/lib/constants";
import { getLocalizedSdgGoals } from "@/lib/i18n";
import { useApp } from "@/context/AppContext";

export function AuthScreen() {
  const {
    lang,
    setLang,
    t,
    currentUser,
    isAuthModalOpen,
    authModalInitialMode,
    closeAuthModal,
    loginWithAguEmail,
    registerWithAguEmail,
    sendPasswordReset,
  } = useApp();

  const [mode, setMode] = useState<"login" | "register" | "reset">("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [resetSentEmail, setResetSentEmail] = useState<string | null>(null);

  useEffect(() => {
    if (isAuthModalOpen) {
      setMode(authModalInitialMode);
      setError(null);
      setResetSentEmail(null);
    }
  }, [isAuthModalOpen, authModalInitialMode]);

  if (!isAuthModalOpen || currentUser) return null;

  const trimmedEmail = email.trim();
  const isValidAguEmail = AGU_EMAIL_REGEX.test(trimmedEmail);
  const sdgGoals = getLocalizedSdgGoals(lang);

  const handleAutoAppendDomain = () => {
    if (!trimmedEmail) {
      setEmail(lang === "en" ? "student.name@agu.edu.tr" : "ogrenci.adi@agu.edu.tr");
      return;
    }
    const base = trimmedEmail.split("@")[0];
    setEmail(`${base}@agu.edu.tr`);
    setError(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setResetSentEmail(null);

    if (!AGU_EMAIL_REGEX.test(trimmedEmail)) {
      setError(
        t(
          `Lütfen geçerli bir ${ALLOWED_EMAIL_DOMAIN} e-posta adresi girin (Örn: ad.soyad@agu.edu.tr).`,
          `Please enter a valid ${ALLOWED_EMAIL_DOMAIN} email address (e.g. name.surname@agu.edu.tr).`
        )
      );
      return;
    }

    if (mode === "reset") {
      setIsSubmitting(true);
      try {
        const res = await sendPasswordReset(trimmedEmail);
        if (!res.ok && res.error) {
          setError(res.error);
        } else {
          setResetSentEmail(trimmedEmail.toLowerCase());
        }
      } finally {
        setIsSubmitting(false);
      }
      return;
    }

    if (password.length < 6) {
      setError(
        t(
          "Şifreniz en az 6 karakter olmalıdır.",
          "Your password must be at least 6 characters long."
        )
      );
      return;
    }

    setIsSubmitting(true);
    try {
      const res =
        mode === "login"
          ? await loginWithAguEmail(trimmedEmail, password)
          : await registerWithAguEmail(trimmedEmail, password);
      if (!res.ok && res.error) setError(res.error);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-[55] bg-slate-900/75 backdrop-blur-sm flex items-center justify-center p-3 sm:p-6 overflow-y-auto"
      onClick={closeAuthModal}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-4xl rounded-3xl overflow-hidden shadow-2xl border border-slate-200 bg-white grid grid-cols-1 lg:grid-cols-12 my-4 animate-in fade-in zoom-in-95 duration-150"
      >
      {/* LEFT SIDE: COMPACT VISUAL & VALUE PROPOSITION FOR MODAL */}
      <div className="hidden lg:flex lg:col-span-6 bg-gradient-to-br from-slate-900 via-slate-900 to-emerald-950 text-white p-8 flex-col justify-between gap-6 relative overflow-hidden">
        {/* Decorative background gradient circles */}
        <div className="absolute -top-20 -left-20 w-72 h-72 bg-emerald-500/15 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute -bottom-16 -right-16 w-72 h-72 bg-teal-500/10 rounded-full blur-3xl pointer-events-none" />

        {/* Top Brand Header */}
        <div className="relative z-10 flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-emerald-500 flex items-center justify-center text-slate-950 font-bold shadow-lg shadow-emerald-500/25 shrink-0">
            <Recycle className="w-5 h-5 stroke-[2.3]" />
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <span className="text-lg font-extrabold tracking-tight text-white">
                {APP_NAME}
              </span>
              <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 whitespace-nowrap">
                {CAMPUS_BADGE}
              </span>
            </div>
            <p className="text-[11px] text-slate-400 truncate">
              {t(
                "Abdullah Gül Üniversitesi Kampüs İçi Paylaşım Platformu",
                "Abdullah Gül University Campus Sharing Platform"
              )}
            </p>
          </div>
        </div>

        {/* Center Hero Value Proposition */}
        <div className="relative z-10 space-y-5">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/15 border border-emerald-500/30 text-emerald-300 text-[11px] font-semibold">
            <Leaf className="w-3.5 h-3.5 shrink-0" />
            <span>
              {t(
                "Sürdürülebilir Kampüs • Kargosuz Elden Teslim",
                "Sustainable Campus • Zero-Shipping Handover"
              )}
            </span>
          </div>

          <div className="space-y-2.5">
            <h1 className="text-2xl xl:text-[28px] font-extrabold tracking-tight leading-snug text-white">
              {lang === "en" ? (
                <>
                  Pass your semester gear to a{" "}
                  <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 to-teal-300">
                    campus peer
                  </span>
                  , not the landfill.
                </>
              ) : (
                <>
                  Dönemlik eşyalarını çöpe değil,{" "}
                  <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 to-teal-300">
                    kampüs arkadaşına
                  </span>{" "}
                  devret.
                </>
              )}
            </h1>

            <p className="text-slate-300 text-xs sm:text-[13px] leading-relaxed">
              {lang === "en" ? (
                <>
                  Safely buy, sell, donate, or borrow textbooks, lab coats,
                  calculators, and project kits right inside Sümer Campus.
                </>
              ) : (
                <>
                  Ders kitaplarını, lab önlüklerini, hesap makinelerini ve proje
                  setlerini Sümer Kampüsü içinde güvenle sat, ücretsiz paylaş
                  veya ödünç al.
                </>
              )}
            </p>
          </div>

          {/* Stacked Full-Width SDG Cards (Clean, No Cramped Wrapping) */}
          <div className="space-y-2.5">
            {sdgGoals.map((sdg) => (
              <div
                key={sdg.code}
                className="p-3.5 rounded-2xl bg-slate-800/65 border border-slate-700/80 backdrop-blur-sm flex items-start gap-3"
              >
                <span
                  className={`text-[11px] font-extrabold px-2.5 py-1 rounded-lg whitespace-nowrap shrink-0 mt-0.5 ${sdg.color}`}
                >
                  {sdg.code}
                </span>
                <div className="min-w-0">
                  <h3 className="font-bold text-xs text-white">{sdg.title}</h3>
                  <p className="text-[11px] text-slate-300 leading-relaxed mt-0.5">
                    {sdg.description}
                  </p>
                </div>
              </div>
            ))}
          </div>

          {/* Compact 3-Feature Pills */}
          <div className="grid grid-cols-3 gap-2 pt-2">
            <div className="p-2.5 rounded-xl bg-slate-800/50 border border-slate-700/60 text-center space-y-1">
              <BookOpen className="w-4 h-4 text-emerald-400 mx-auto" />
              <div className="text-[11px] font-bold text-white leading-tight">
                {t("Vitrin & Bağış", "Marketplace")}
              </div>
            </div>
            <div className="p-2.5 rounded-xl bg-slate-800/50 border border-slate-700/60 text-center space-y-1">
              <FlaskConical className="w-4 h-4 text-emerald-400 mx-auto" />
              <div className="text-[11px] font-bold text-white leading-tight">
                {t("İhtiyaç Panosu", "Wishboard")}
              </div>
            </div>
            <div className="p-2.5 rounded-xl bg-slate-800/50 border border-slate-700/60 text-center space-y-1">
              <MapPin className="w-4 h-4 text-emerald-400 mx-auto" />
              <div className="text-[11px] font-bold text-white leading-tight">
                {t("Elden Teslim", "Campus Pickup")}
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Clean Footer */}
        <div className="relative z-10 flex items-center justify-between gap-2 text-[11px] text-slate-400 pt-4 border-t border-slate-800">
          <span className="inline-flex items-center gap-1.5 text-slate-300 font-medium">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
            {t("Sadece @agu.edu.tr", "@agu.edu.tr Only")}
          </span>
          <span className="text-emerald-400 font-medium">
            ⚡ {t("Sıfır Kargo", "Zero Shipping")}
          </span>
        </div>
      </div>

      {/* RIGHT SIDE: AUTH FORM WITH TAB SWITCHER */}
      <div className="lg:col-span-6 flex flex-col justify-between p-6 sm:p-8 lg:p-10 bg-white">
        {/* Top-Right Language Switcher & Modal Close Button */}
        <div className="flex items-center justify-between mb-4">
          <div className="inline-flex items-center gap-1 p-1 rounded-xl bg-slate-100 border border-slate-200">
            <Globe className="w-3.5 h-3.5 text-slate-500 ml-1.5 mr-0.5" />
            <button
              type="button"
              onClick={() => {
                setLang("tr");
                setError(null);
              }}
              className={`px-2.5 py-1 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                lang === "tr"
                  ? "bg-white text-slate-900 shadow-sm"
                  : "text-slate-500 hover:text-slate-800"
              }`}
            >
              TR
            </button>
            <button
              type="button"
              onClick={() => {
                setLang("en");
                setError(null);
              }}
              className={`px-2.5 py-1 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                lang === "en"
                  ? "bg-white text-emerald-700 shadow-sm"
                  : "text-slate-500 hover:text-slate-800"
              }`}
            >
              EN
            </button>
          </div>

          <button
            type="button"
            onClick={closeAuthModal}
            className="p-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-600 hover:text-slate-900 transition-colors cursor-pointer"
            title={t("Kapat ve Misafir Olarak Gez", "Close and Browse as Guest")}
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="w-full max-w-md mx-auto my-auto space-y-6">
          {/* Header */}
          <div className="text-center lg:text-left">
            <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-700 bg-emerald-50 border border-emerald-200 px-3 py-1 rounded-full mb-3">
              <GraduationCap className="w-3.5 h-3.5" />
              <span>
                {t("AGÜ Öğrenci Doğrulama Sistemi", "AGU Student Verification")}
              </span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight">
              {mode === "login"
                ? t(`${APP_NAME}'e Giriş Yap`, `Sign in to ${APP_NAME}`)
                : mode === "register"
                ? t("Yeni Kampüs Hesabı Oluştur", "Create Campus Account")
                : t("Şifreni Sıfırla", "Reset Your Password")}
            </h2>
            <p className="text-sm text-slate-500 mt-1.5">
              {mode === "login"
                ? t(
                    "Kurumsal @agu.edu.tr öğrenci e-postanla vitrine ve ihtiyaç panosuna eriş.",
                    "Access the campus marketplace and wishboard with your @agu.edu.tr email."
                  )
                : mode === "register"
                ? t(
                    "E-posta onay linki beklemeden @agu.edu.tr adresinle saniyeler içinde kayıt ol.",
                    "Sign up in seconds using your @agu.edu.tr email — no waiting for email links."
                  )
                : t(
                    "Kayıtlı @agu.edu.tr e-posta adresini yaz; sana şifre sıfırlama bağlantısı gönderelim.",
                    "Enter your registered @agu.edu.tr email and we'll send you a password reset link."
                  )}
            </p>
          </div>

          {/* Tab Switcher (Login / Register) or Back to Login when in Reset mode */}
          {mode === "reset" ? (
            <button
              type="button"
              onClick={() => {
                setMode("login");
                setError(null);
                setResetSentEmail(null);
              }}
              className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-600 hover:text-emerald-700 transition-colors cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>{t("Giriş ekranına dön", "Back to Log In")}</span>
            </button>
          ) : (
            <div className="grid grid-cols-2 p-1 bg-slate-100 rounded-xl border border-slate-200">
              <button
                type="button"
                onClick={() => {
                  setMode("login");
                  setError(null);
                  setResetSentEmail(null);
                }}
                className={`py-2.5 text-sm font-semibold rounded-lg transition-all cursor-pointer ${
                  mode === "login"
                    ? "bg-white text-slate-900 shadow-sm"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                {t("Giriş Yap", "Log In")}
              </button>
              <button
                type="button"
                onClick={() => {
                  setMode("register");
                  setError(null);
                  setResetSentEmail(null);
                }}
                className={`py-2.5 text-sm font-semibold rounded-lg transition-all cursor-pointer ${
                  mode === "register"
                    ? "bg-white text-emerald-700 shadow-sm"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                {t("Kayıt Ol", "Register")}
              </button>
            </div>
          )}

          {/* Auth Form */}
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label
                  htmlFor="agu-email"
                  className="block text-xs font-semibold uppercase tracking-wider text-slate-700"
                >
                  {t("AGÜ Öğrenci E-Postası", "AGU Student Email")}
                </label>
                {trimmedEmail.length > 0 && (
                  <span
                    className={`inline-flex items-center gap-1 text-xs font-medium ${
                      isValidAguEmail ? "text-emerald-600" : "text-amber-600"
                    }`}
                  >
                    {isValidAguEmail ? (
                      <>
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        {t("@agu.edu.tr doğrulandı", "@agu.edu.tr verified")}
                      </>
                    ) : (
                      t("@agu.edu.tr uzantısı gerekli", "@agu.edu.tr domain required")
                    )}
                  </span>
                )}
              </div>

              <div className="relative">
                <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  id="agu-email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    if (error) setError(null);
                  }}
                  placeholder={t("ad.soyad@agu.edu.tr", "name.surname@agu.edu.tr")}
                  className="w-full pl-10 pr-32 py-3 text-sm rounded-xl border border-slate-200 bg-slate-50/50 text-slate-900 placeholder:text-slate-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500/25 focus:border-emerald-500 transition-all"
                />
                {!isValidAguEmail && (
                  <button
                    type="button"
                    onClick={handleAutoAppendDomain}
                    className="absolute right-2 top-1/2 -translate-y-1/2 text-xs font-semibold px-2.5 py-1 rounded-lg bg-emerald-50 text-emerald-700 hover:bg-emerald-100 border border-emerald-200 transition-colors cursor-pointer"
                  >
                    + @agu.edu.tr
                  </button>
                )}
              </div>
              <p className="text-[11px] text-slate-400 mt-1">
                {lang === "en" ? (
                  <>
                    Rule: Only <strong>@agu.edu.tr</strong> student emails are
                    accepted. Instant access without email verification wait.
                  </>
                ) : (
                  <>
                    Kural: Sadece <strong>@agu.edu.tr</strong> uzantılı
                    e-postalar kabul edilir. E-posta doğrulama linki beklenmez.
                  </>
                )}
              </p>
            </div>

            {mode !== "reset" && (
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label
                    htmlFor="agu-password"
                    className="block text-xs font-semibold uppercase tracking-wider text-slate-700"
                  >
                    {t("Şifre (En az 6 karakter)", "Password (Min 6 characters)")}
                  </label>
                  {mode === "login" && (
                    <button
                      type="button"
                      onClick={() => {
                        setMode("reset");
                        setError(null);
                        setResetSentEmail(null);
                      }}
                      className="text-xs font-semibold text-emerald-700 hover:text-emerald-800 hover:underline cursor-pointer"
                    >
                      {t("Şifremi Unuttum?", "Forgot Password?")}
                    </button>
                  )}
                </div>
                <div className="relative">
                  <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    id="agu-password"
                    type="password"
                    required
                    minLength={6}
                    value={password}
                    onChange={(e) => {
                      setPassword(e.target.value);
                      if (error) setError(null);
                    }}
                    placeholder="••••••••"
                    className="w-full pl-10 pr-4 py-3 text-sm rounded-xl border border-slate-200 bg-slate-50/50 text-slate-900 placeholder:text-slate-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500/25 focus:border-emerald-500 transition-all"
                  />
                </div>
              </div>
            )}

            {resetSentEmail && (
              <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 flex items-start gap-2.5 text-emerald-800 text-xs leading-relaxed">
                <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5 text-emerald-600" />
                <span>
                  {t(
                    `Şifre sıfırlama bağlantısı ${resetSentEmail} adresine gönderildi. Gelen kutunu ve Spam/Gereksiz klasörünü kontrol et.`,
                    `A password reset link has been sent to ${resetSentEmail}. Please check your inbox and spam folder.`
                  )}
                </span>
              </div>
            )}

            {error && (
              <div className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 flex items-start gap-2.5 text-rose-700 text-xs leading-relaxed">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-rose-600" />
                <span>{error}</span>
              </div>
            )}

            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full py-3.5 px-5 rounded-xl bg-emerald-600 hover:bg-emerald-700 active:bg-emerald-800 disabled:opacity-60 text-white font-semibold text-sm shadow-md shadow-emerald-600/20 flex items-center justify-center gap-2 transition-all cursor-pointer disabled:cursor-not-allowed"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>{t("İşleniyor...", "Please wait...")}</span>
                </>
              ) : mode === "reset" ? (
                <>
                  <KeyRound className="w-4 h-4" />
                  <span>
                    {t(
                      "Şifre Sıfırlama Bağlantısı Gönder",
                      "Send Password Reset Link"
                    )}
                  </span>
                </>
              ) : (
                <>
                  <span>
                    {mode === "login"
                      ? t("Kampüse Giriş Yap", "Enter Campus Marketplace")
                      : t(
                          "Kayıt Ol ve Profilini Oluştur",
                          "Register & Set Up Profile"
                        )}
                  </span>
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </form>
        </div>

        <div className="h-2" />
      </div>
      </div>
    </div>
  );
}
