"use client";

import React from "react";
import { useApp } from "@/context/AppContext";
import { AuthScreen } from "@/components/auth/AuthScreen";
import { OnboardingModal } from "@/components/auth/OnboardingModal";
import { Navbar } from "@/components/layout/Navbar";
import { VitrinView } from "@/components/marketplace/VitrinView";
import { WishboardView } from "@/components/wishboard/WishboardView";
import { AddListingModal } from "@/components/modals/AddListingModal";
import { ProductDetailModal } from "@/components/modals/ProductDetailModal";
import { NeedDetailModal } from "@/components/modals/NeedDetailModal";
import { ProfileDashboardModal } from "@/components/modals/ProfileDashboardModal";
import { ImpactModal } from "@/components/modals/ImpactModal";
import { ToastContainer } from "@/components/layout/ToastContainer";
import { Footer } from "@/components/layout/Footer";

export default function HomePage() {
  const { activeMainTab } = useApp();

  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      {/* Sticky Global Web Navbar (supports both Guests and Logged-in Students) */}
      <Navbar />

      {/* Main Content Container (Open to Guest Browsing) */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
        {activeMainTab === "vitrin" ? <VitrinView /> : <WishboardView />}
      </main>

      {/* Campus Footer */}
      <Footer />

      {/* Modals & Drawers */}
      <AuthScreen />
      <OnboardingModal />
      <AddListingModal />
      <ProductDetailModal />
      <NeedDetailModal />
      <ProfileDashboardModal />
      <ImpactModal />
      <ToastContainer />
    </div>
  );
}
