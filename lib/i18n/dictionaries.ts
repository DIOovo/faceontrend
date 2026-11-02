import { content as en } from "../../content/en.ts";
import { content as es } from "../../content/es.ts";
import { content as de } from "../../content/de.ts";
import { content as it } from "../../content/it.ts";

export type Lang = "en" | "es" | "de" | "it";
const dictionaries = { en, es, de, it } as const;
export function getDict(lang: Lang) { return dictionaries[lang]; }
