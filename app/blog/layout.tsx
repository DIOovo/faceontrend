import type { ReactNode } from "react";
import { Footer } from "@/components/layout/chrome";
import { GalleryHeader } from "@/components/templates/GalleryHeader";
import "./blog.css";

export default function BlogLayout({ children }: { children: ReactNode }) {
  return <>
    <GalleryHeader />
    {children}
    <Footer lang="en" />
  </>;
}
