import type { Lang } from "./dictionaries";
import { seoConfig } from "../config/seo.ts";
export interface LanguageOption { lang: Lang; label: string; href: string; }
const labels: Record<Lang,string> = { en: "English", es: "Español", de: "Deutsch", it: "Italiano" };
export const LANGUAGE_OPTIONS: LanguageOption[] = Object.entries(seoConfig.localeHomes).map(([lang, href]) => ({ lang: lang as Lang, label: labels[lang as Lang], href }));
