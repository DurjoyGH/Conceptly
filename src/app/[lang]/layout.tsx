import type { Metadata, Viewport } from "next";
import { Hind_Siliguri, JetBrains_Mono, Share_Tech } from "next/font/google";
import { notFound } from "next/navigation";
import type { ReactNode } from "react";
import { SiteFooter } from "@/components/layout/site-footer";
import { SiteHeader } from "@/components/layout/site-header";
import { ThemeScript } from "@/components/layout/theme-script";
import { isLang, LANGS } from "@/domain/localized";
import { getDictionary } from "@/i18n";
import "../globals.css";

const hindSiliguri = Hind_Siliguri({
  subsets: ["latin", "bengali"],
  weight: ["400", "500", "600"],
  variable: "--font-hind-siliguri",
});
const shareTech = Share_Tech({ subsets: ["latin"], weight: "400", variable: "--font-share-tech" });
const jetBrainsMono = JetBrains_Mono({ subsets: ["latin"], variable: "--font-jetbrains-mono" });

export function generateStaticParams() {
  return LANGS.map((lang) => ({ lang }));
}

export async function generateMetadata({ params }: LayoutProps<"/[lang]">): Promise<Metadata> {
  const { lang } = await params;
  if (!isLang(lang)) return {};
  const { meta } = getDictionary(lang);
  return {
    title: { default: meta.title, template: "%s | Conceptly" },
    description: meta.description,
  };
}

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#f7f6f2" },
    { media: "(prefers-color-scheme: dark)", color: "#14181c" },
  ],
};

export default async function RootLayout({
  children,
  params,
}: {
  children: ReactNode;
  params: Promise<{ lang: string }>;
}) {
  const { lang } = await params;
  if (!isLang(lang)) notFound();
  const t = getDictionary(lang);

  return (
    <html
      lang={lang}
      suppressHydrationWarning
      className={`${hindSiliguri.variable} ${shareTech.variable} ${jetBrainsMono.variable} antialiased`}
    >
      <body className="flex min-h-dvh flex-col">
        <ThemeScript />
        <a
          href="#content"
          className="sr-only z-40 rounded-lg bg-brand px-4 py-3 text-on-brand focus:not-sr-only focus:fixed focus:start-4 focus:top-3"
        >
          {t.nav.skip}
        </a>
        <SiteHeader lang={lang} t={t.nav} />
        <main id="content" tabIndex={-1} className="flex-1 outline-none">
          {children}
        </main>
        <SiteFooter lang={lang} t={t.footer} bankLabel={t.bank.title} />
      </body>
    </html>
  );
}
