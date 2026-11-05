/** Registry titles often already end in AI; keep the accessible label natural. */
export function templateImageAlt(title: string): string {
  return `${title.trim().replace(/\s+AI$/i, "")} AI video template preview`;
}
