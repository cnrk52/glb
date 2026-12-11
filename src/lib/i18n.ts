import {
  CampusHandoverPoint,
  ListingType,
  NeedUrgency,
  ProductCategory,
  ProductCondition,
} from "@/types";
import { CAMPUS_HANDOVER_POINTS, CATEGORIES, PRODUCT_CONDITIONS, SDG_GOALS } from "./constants";

export type Language = "tr" | "en";

const CATEGORY_EN: Record<ProductCategory, { label: string; shortLabel: string }> = {
  all: { label: "All", shortLabel: "All" },
  textbooks: { label: "Textbooks & Notes", shortLabel: "Books & Notes" },
  lab_stationery: { label: "Lab & Stationery", shortLabel: "Lab & Stationery" },
  electronics: { label: "Electronics & Hardware", shortLabel: "Electronics" },
  campus_life: { label: "Campus Life & Dorm", shortLabel: "Campus & Dorm" },
  clothing_upcycling: { label: "Clothing & Upcycling", shortLabel: "Clothing" },
  other: { label: "Other", shortLabel: "Other" },
};

const CONDITION_EN: Record<ProductCondition, string> = {
  like_new: "Brand New / Unused",
  good: "Good",
  fair: "Used",
};

const URGENCY_EN: Record<NeedUrgency, string> = {
  urgent_lab: "Urgent",
  this_week: "Needed This Week",
  normal: "Normal",
};

const HANDOVER_EN: Record<string, { label: string; zone: string }> = {
  "Kütüphane Önü": {
    label: "Library Entrance",
    zone: "Central Campus - Main Study Area",
  },
  "Çelik Kafe": {
    label: "Çelik Cafe",
    zone: "Social Area & Coffee Spot",
  },
  "Büyük Amfi Önü": {
    label: "Main Auditorium",
    zone: "Classrooms & Auditorium Square",
  },
  "Mühendislik Binası": {
    label: "Engineering Building",
    zone: "Labs & Department Offices",
  },
  "Yemekhane Girişi": {
    label: "Cafeteria Entrance",
    zone: "Lunch Break Meeting Spot",
  },
  "Fabrikalar Binası": {
    label: "Factory Building",
    zone: "Historic Sümerbank Campus Hall",
  },
};

const DEPARTMENT_EN: Record<string, string> = {
  "Bilgisayar Mühendisliği": "Computer Engineering",
  "Endüstri Mühendisliği": "Industrial Engineering",
  "Elektrik-Elektronik Mühendisliği": "Electrical & Electronics Engineering",
  "Makine Mühendisliği": "Mechanical Engineering",
  "İnşaat Mühendisliği": "Civil Engineering",
  "Mimarlık": "Architecture",
  "Moleküler Biyoloji ve Genetik": "Molecular Biology & Genetics",
  "Biyomühendislik": "Bioengineering",
  "İşletme": "Business Administration",
  "Ekonomi": "Economics",
  "Psikoloji": "Psychology",
  "Siyaset Bilimi ve Uluslararası İlişkiler": "Political Science & International Relations",
  "Malzeme Bilimi ve Nanoteknoloji Mühendisliği": "Materials Science & Nanotechnology Eng.",
  "Hazırlık Okulu (AGÜ-İngilizce)": "English Prep School (AGU-FLS)",
};

export function getLocalizedCategoryLabel(
  category: ProductCategory,
  lang: Language
): string {
  if (lang === "en") return CATEGORY_EN[category]?.label || "Other";
  return CATEGORIES.find((c) => c.id === category)?.label || "Diğer";
}

export function getLocalizedCategoryShortLabel(
  category: ProductCategory,
  lang: Language
): string {
  if (lang === "en") return CATEGORY_EN[category]?.shortLabel || "Other";
  return CATEGORIES.find((c) => c.id === category)?.shortLabel || "Diğer";
}

export function getLocalizedConditionLabel(
  condition: ProductCondition,
  lang: Language
): string {
  if (lang === "en") return CONDITION_EN[condition] || condition;
  return (
    PRODUCT_CONDITIONS.find((c) => c.id === condition)?.label || condition
  );
}

export function getLocalizedUrgencyLabel(
  urgency: NeedUrgency,
  lang: Language
): string {
  if (lang === "en") return URGENCY_EN[urgency] || urgency;
  if (urgency === "urgent_lab") return "Acil";
  if (urgency === "this_week") return "Bu Hafta Lazım";
  return "Normal";
}

export function getLocalizedHandoverName(
  point: CampusHandoverPoint,
  lang: Language
): string {
  if (!point || !point.trim()) {
    return lang === "en" ? "Flexible / Agreed on Campus" : "Konuşulur (Esnek)";
  }
  if (lang === "en") return HANDOVER_EN[point]?.label || point;
  return point;
}

export function getLocalizedHandoverZone(
  point: CampusHandoverPoint,
  lang: Language
): string {
  if (lang === "en") return HANDOVER_EN[point]?.zone || "";
  return CAMPUS_HANDOVER_POINTS.find((p) => p.id === point)?.zone || "";
}

export function getLocalizedDepartment(dept: string, lang: Language): string {
  if (lang === "en") return DEPARTMENT_EN[dept] || dept;
  return dept;
}

export function getLocalizedSdgGoals(lang: Language) {
  if (lang === "tr") return SDG_GOALS;
  return [
    {
      ...SDG_GOALS[0],
      title: "Quality Education",
      description:
        "Equal and affordable student access to textbooks, lab equipment, and academic resources.",
    },
    {
      ...SDG_GOALS[1],
      title: "Responsible Consumption & Production",
      description:
        "Building a circular campus economy to eliminate single-semester material waste.",
    },
  ];
}

export function formatLocalizedPrice(
  price: number,
  lang: Language,
  isFree?: boolean,
  listingType?: ListingType
): string {
  if (listingType === "borrow") {
    return lang === "en" ? "BORROW" : "ÖDÜNÇ";
  }
  if (isFree || price === 0) {
    return lang === "en" ? "FREE" : "ÜCRETSİZ";
  }
  return `${price.toLocaleString(lang === "en" ? "en-US" : "tr-TR")} ₺`;
}
