"use client";

import React, { useEffect, useState } from "react";
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  FlaskConical,
  Globe,
  GraduationCap,
  Leaf,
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
  } = useApp();

  const [mode, setMode] = useState<"login" | "register">("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (isAuthModalOpen) {
      setMode(authModalInitialMode);
      setError(null);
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

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!AGU_EMAIL_REGEX.test(trimmedEmail)) {
      setError(
        t(
          `Lütfen geçerli bir ${ALLOWED_EMAIL_DOMAIN} e-posta adresi girin (Örn: ad.soyad@agu.edu.tr).`,
          `Please enter a valid ${ALLOWED_EMAIL_DOMAIN} email address (e.g. name.surname@agu.edu.tr).`
        )
      );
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

    if (mode === "login") {
      const res = loginWithAguEmail(trimmedEmail, password);
      if (!res.ok && res.error) setError(res.error);
    } else {
      const res = registerWithAguEmail(trimmedEmail, password);
      if (!res.ok && res.error) setError(res.error);
    }
  };

  return (
    <div
      className="fixed inset-0 z-[55] bg-slate-900/75 backdrop-blur-sm flex items-center justify-center p-3 sm:p-6 overflow-y-auto"
      onClick={closeAuthModal}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-5xl rounded-3xl overflow-hidden shadow-2xl border border-slate-200 bg-white grid grid-cols-1 lg:grid-cols-12 my-4 max-h-[92vh] overflow-y-auto animate-in fade-in zoom-in-95 duration-150"
      >
      {/* LEFT SIDE: VISUAL & VALUE PROPOSITION ABOUT CAMPUS SUSTAINABILITY */}
      <div className="hidden lg:flex lg:col-span-6 bg-slate-900 text-white p-8 xl:p-10 flex-col justify-between relative overflow-hidden">
        {/* Decorative background gradient circles */}
        <div className="absolute -top-24 -left-24 w-96 h-96 bg-emerald-500/15 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute bottom-0 right-0 w-[28rem] h-[28rem] bg-teal-500/10 rounded-full blur-3xl pointer-events-none" />

        {/* Top Brand Header */}
        <div className="relative z-10 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-xl bg-emerald-500 flex items-center justify-center text-slate-950 font-bold shadow-lg shadow-emerald-500/25">
              <Recycle className="w-6 h-6 stroke-[2.2]" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-xl font-bold tracking-tight text-white">
                  {APP_NAME}
                </span>
                <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                  {CAMPUS_BADGE}
                </span>
              </div>
              <p className="text-xs text-slate-400">
                {t(
                  "Abdullah Gül Üniversitesi Kampüs İçi Paylaşım Platformu",
                  "Abdullah Gül University Campus Sharing Platform"
                )}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <span className="inline-flex items-center gap-1.5 text-xs font-medium px-3 py-1.5 rounded-lg bg-slate-800/90 text-slate-200 border border-slate-700">
              <ShieldCheck className="w-4 h-4 text-emerald-400" />
              {t(
                "Sadece @agu.edu.tr Öğrencilerine Özel",
                "Exclusively for @agu.edu.tr Students"
              )}
            </span>
          </div>
        </div>

        {/* Center Hero Value Proposition */}
        <div className="relative z-10 my-10 lg:my-0 max-w-2xl">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-emerald-500/15 border border-emerald-500/30 text-emerald-300 text-xs font-semibold mb-6">
            <Leaf className="w-3.5 h-3.5" />
            <span>
              {t(
                "Sürdürülebilir Kampüs Ekonomisi • Kargosuz Elden Teslim",
                "Sustainable Campus Economy • Zero-Shipping Handover"
              )}
            </span>
          </div>

          <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight leading-[1.15] text-white mb-6">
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

          <p className="text-slate-300 text-base sm:text-lg leading-relaxed mb-8">
            {lang === "en" ? (
              <>
                <strong>{APP_NAME}</strong> is a closed-circuit student
                marketplace at Sümer Campus where you can safely buy, sell,
                donate, or borrow academic essentials — from lab coats and
                scientific calculators to Calculus textbooks and Arduino kits.
              </>
            ) : (
              <>
                <strong>{APP_NAME}</strong>; laboratuvar önlüğünden bilimsel
                hesap makinesine, Calculus kitaplarından Arduino proje setlerine
                kadar tüm akademik ihtiyaçlarını Sümer Kampüsü içinde güvenle
                alıp satabileceğin, ücretsiz paylaşabileceğin veya ödünç
                bulabileceğin kapalı devre öğrenci pazaryeridir.
              </>
            )}
          </p>

          {/* SDG Alignment Cards */}
          <div className="grid sm:grid-cols-2 gap-4 mb-8">
            {sdgGoals.map((sdg) => (
              <div
                key={sdg.code}
                className="p-4 rounded-2xl bg-slate-800/60 border border-slate-700/80 backdrop-blur-sm hover:border-emerald-500/40 transition-colors"
              >
                <div className="flex items-center gap-2.5 mb-2">
                  <span
                    className={`text-xs font-bold px-2.5 py-0.5 rounded-md ${sdg.color}`}
                  >
                    {sdg.code}
                  </span>
                  <h3 className="font-semibold text-sm text-white">
                    {sdg.title}
                  </h3>
                </div>
                <p className="text-xs text-slate-300 leading-relaxed">
                  {sdg.description}
                </p>
              </div>
            ))}
          </div>

          {/* Feature Highlights */}
          <div className="grid grid-cols-3 gap-4 pt-6 border-t border-slate-800">
            <div className="flex items-start gap-2.5">
              <div className="w-8 h-8 rounded-lg bg-emerald-500/15 text-emerald-400 flex items-center justify-center shrink-0 mt-0.5">
                <BookOpen className="w-4 h-4" />
              </div>
              <div>
                <div className="text-sm font-bold text-white">
                  {t("Vitrin & Bağış", "Marketplace & Free")}
                </div>
                <div className="text-xs text-slate-400">
                  {t("Sat veya Ücretsiz Paylaş", "Sell, Donate, or Lend")}
                </div>
              </div>
            </div>
            <div className="flex items-start gap-2.5">
              <div className="w-8 h-8 rounded-lg bg-emerald-500/15 text-emerald-400 flex items-center justify-center shrink-0 mt-0.5">
                <FlaskConical className="w-4 h-4" />
              </div>
              <div>
                <div className="text-sm font-bold text-white">
                  {t("İhtiyaç Panosu", "Wishboard")}
                </div>
                <div className="text-xs text-slate-400">
                  {t("Acil Lab & Ders Malzemesi Bul", "Find Urgent Lab & Study Gear")}
                </div>
              </div>
            </div>
            <div className="flex items-start gap-2.5">
              <div className="w-8 h-8 rounded-lg bg-emerald-500/15 text-emerald-400 flex items-center justify-center shrink-0 mt-0.5">
                <MapPin className="w-4 h-4" />
              </div>
              <div>
                <div className="text-sm font-bold text-white">
                  {t("Sümer Kampüsü", "Sümer Campus")}
                </div>
                <div className="text-xs text-slate-400">
                  {t("Kütüphane & Çelik Kafe Teslim", "Library & Çelik Cafe Pickup")}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Footer Stats */}
        <div className="relative z-10 flex flex-wrap items-center justify-between gap-4 text-xs text-slate-400 pt-6 border-t border-slate-800/80">
          <span>
            © 2026 {APP_NAME} •{" "}
            {t(
              "Abdullah Gül Üniversitesi Öğrenci Girişimi",
              "Abdullah Gül University Student Initiative"
            )}
          </span>
          <div className="flex items-center gap-4">
            <span className="text-emerald-400 font-medium">
              ⚡ {t("Sıfır Kargo Maliyeti", "Zero Shipping Cost")}
            </span>
            <span>•</span>
            <span>
              🌱{" "}
              {t(
                "%100 Kampüs İçi Döngüsel Ekonomi",
                "100% Circular Campus Economy"
              )}
            </span>
          </div>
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
                : t("Yeni Kampüs Hesabı Oluştur", "Create Campus Account")}
            </h2>
            <p className="text-sm text-slate-500 mt-1.5">
              {mode === "login"
                ? t(
                    "Kurumsal @agu.edu.tr öğrenci e-postanla vitrine ve ihtiyaç panosuna eriş.",
                    "Access the campus marketplace and wishboard with your @agu.edu.tr email."
                  )
                : t(
                    "E-posta onay linki beklemeden @agu.edu.tr adresinle saniyeler içinde kayıt ol.",
                    "Sign up in seconds using your @agu.edu.tr email — no waiting for email links."
                  )}
            </p>
          </div>

          {/* Tab Switcher: Giriş Yap / Kayıt Ol */}
          <div className="grid grid-cols-2 p-1 bg-slate-100 rounded-xl border border-slate-200">
            <button
              type="button"
              onClick={() => {
                setMode("login");
                setError(null);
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

            <div>
              <label
                htmlFor="agu-password"
                className="block text-xs font-semibold uppercase tracking-wider text-slate-700 mb-1.5"
              >
                {t("Şifre (En az 6 karakter)", "Password (Min 6 characters)")}
              </label>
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

            {error && (
              <div className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 flex items-start gap-2.5 text-rose-700 text-xs leading-relaxed">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-rose-600" />
                <span>{error}</span>
              </div>
            )}

            <button
              type="submit"
              className="w-full py-3.5 px-5 rounded-xl bg-emerald-600 hover:bg-emerald-700 active:bg-emerald-800 text-white font-semibold text-sm shadow-md shadow-emerald-600/20 flex items-center justify-center gap-2 transition-all cursor-pointer"
            >
              <span>
                {mode === "login"
                  ? t("Kampüse Giriş Yap", "Enter Campus Marketplace")
                  : t(
                      "Kayıt Ol ve Profilini Oluştur",
                      "Register & Set Up Profile"
                    )}
              </span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>
        </div>

        <div className="h-2" />
      </div>
      </div>
    </div>
  );
}
