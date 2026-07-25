import type { Metadata, Viewport } from "next";
import { Geist, Inter, JetBrains_Mono } from "next/font/google";
import { cookies } from "next/headers";
import "./globals.css";
import { AppStateProvider } from "@/components/AppState";
import SiteChrome from "@/components/SiteChrome";
import { getCurrentUser } from "@/lib/session";

const geist = Geist({ subsets: ["latin"], variable: "--font-geist", display: "swap" });
const inter = Inter({ subsets: ["latin"], variable: "--font-inter", display: "swap" });
const jetbrainsMono = JetBrains_Mono({ subsets: ["latin"], variable: "--font-jbmono", display: "swap" });

export const metadata: Metadata = {
  title: "CoreVolt — laptop parts, guaranteed to fit",
  description: "Find laptop parts verified compatible with your model.",
};

// Tints the browser chrome on mobile to the app surface so the notch/URL bar
// doesn't flash white above a dark page.
export const viewport: Viewport = {
  themeColor: "#121317",
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const store = await cookies();
  const initialModel = store.get("model")?.value || null;
  const user = await getCurrentUser();
  const initialUser = user ? { id: user.id, name: user.name, email: user.email } : null;

  return (
    <html lang="en" className={`${geist.variable} ${inter.variable} ${jetbrainsMono.variable}`}>
      <body style={{ minHeight: "100vh", display: "flex", flexDirection: "column" }}>
        <AppStateProvider initialModel={initialModel} initialUser={initialUser}>
          <SiteChrome>{children}</SiteChrome>
        </AppStateProvider>
      </body>
    </html>
  );
}
