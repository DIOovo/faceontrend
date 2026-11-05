import { templateCatalog } from "../config/templateCatalog.ts";

export type TemplateMention = { text: string; href?: string };
const escapeRegex = (value: string) => value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

/** Add links to existing template names without rewriting a single character. */
export function splitTemplateMentions(text: string, currentSlug: string): TemplateMention[] {
  const names = new Map<string, string>();
  for (const template of templateCatalog) {
    if (template.slug === currentSlug) continue;
    const aliases = [template.title, template.pageTitle.replace(/\s+Video Generator$/i, "")];
    aliases.push(...aliases.map(name => name.replace(/\s+AI$/i, "")));
    if (template.slug === "bad-times-ai") aliases.push("Bad Times AI", "Bad Times");
    if (template.slug === "window-peeper-ai") aliases.push("Window Peeper AI", "Window Peeper");
    if (template.slug === "jme-ai-video") aliases.push("JME");
    for (const name of aliases) names.set(name, `/templates/${template.slug}`);
  }
  if (!names.size) return [{ text }];
  const pattern = [...names.keys()].sort((a, b) => b.length - a.length).map(escapeRegex).join("|");
  const matches = text.matchAll(new RegExp(`(?<![\\p{L}\\p{N}])(?:${pattern})(?![\\p{L}\\p{N}])`, "gu"));
  const parts: TemplateMention[] = [];
  let offset = 0;
  for (const match of matches) {
    const index = match.index!;
    if (index > offset) parts.push({ text: text.slice(offset, index) });
    parts.push({ text: match[0], href: names.get(match[0]) });
    offset = index + match[0].length;
  }
  if (offset < text.length) parts.push({ text: text.slice(offset) });
  return parts.length ? parts : [{ text }];
}
