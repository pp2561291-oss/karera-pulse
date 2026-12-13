export type Lang = "tk" | "en" | "ru";

export interface TranslationContent {
  brandName: string;
  heroTitle: string;
  heroSubtitle: string;
  loginBtn: string;
  adminBtn: string;
  searchPlaceholder: string;
}

export const translations: Record<Lang, TranslationContent> = {
  tk: {
    brandName: "Karera Pulse",
    heroTitle: "Täze iş mümkinçiliklerini tap",
    heroSubtitle: "Türkmen, iňlis we rus dillerinde halkara iş bildirişleri bir ýerde",
    loginBtn: "Giriş",
    adminBtn: "Admin panel",
    searchPlaceholder: "Wezipe, kompaniýa ýa-da şäher boýunça gözle...",
  },
  en: {
    brandName: "Karera Pulse",
    heroTitle: "Find new career opportunities",
    heroSubtitle: "Global job listings in Turkmen, English, and Russian in one place",
    loginBtn: "Sign In",
    adminBtn: "Admin Panel",
    searchPlaceholder: "Search by role, company, city, or skill...",
  },
  ru: {
    brandName: "Karera Pulse",
    heroTitle: "Найдите новые возможности для работы",
    heroSubtitle: "Международные вакансии на туркменском, английском и русском языках",
    loginBtn: "Войти",
    adminBtn: "Админ-панель",
    searchPlaceholder: "Поиск по должности, компании, городу или навыку...",
  },
};