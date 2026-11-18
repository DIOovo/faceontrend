"use client";

import { useState } from "react";
import { ChevronDown } from "lucide-react";
import { TemplateHistory } from "@/components/history/TemplateHistory";

export function TemplateWorkspace({ templateSlug, titles }: { templateSlug: string; titles: Record<string, string> }) {
  const [open, setOpen] = useState(false);
  return (
    <details className="template-workspace-panels" onToggle={event => setOpen(event.currentTarget.open)}>
      <summary className="workspace-history-toggle">
        My history <ChevronDown size={18} aria-hidden="true" />
      </summary>
      {open && <TemplateHistory templateSlug={templateSlug} titles={titles} />}
    </details>
  );
}
