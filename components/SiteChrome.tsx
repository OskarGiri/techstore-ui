"use client";

import { usePathname } from "next/navigation";
import PromoBar from "./PromoBar";
import Header from "./Header";
import Footer from "./Footer";

export default function SiteChrome({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const isAdmin = pathname?.startsWith("/admin");

  if (isAdmin) return <>{children}</>;

  return (
    <>
      <PromoBar />
      <Header />
      {children}
      <Footer />
    </>
  );
}
