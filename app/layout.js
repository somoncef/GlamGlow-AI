import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { getBrandConfig } from "@/lib/brandConfig";
import { Analytics } from "@vercel/analytics/react"
const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const brand = getBrandConfig();

export const metadata = {
  title: `${brand.fullName} - ${brand.tagline}`,
  description: brand.description,
  metadataBase: new URL(brand.url),
  keywords: brand.keywords.join(", "),
  applicationName: brand.fullName,
  creator: brand.name,
  publisher: brand.name,
  category: "Beauty & Skincare",

  openGraph: {
    type: "website",
    locale: "fr_MA",
    url: brand.url,
    siteName: brand.fullName,
    title: `Analysez votre peau et trouvez vos ${brand.productType} idéaux | ${brand.name}`,
    description: `Diagnostic de peau personnalisé pour des recommandations de ${brand.productType} adaptés à votre type de peau au Maroc`,
    images: [
      {
        url: brand.branding.ogImage,
        width: 1200,
        height: 630,
        alt: `${brand.fullName} - Diagnostic de peau et ${brand.productType} personnalisés`,
      },
    ],
  },

  twitter: {
    card: "summary_large_image",
    title: `${brand.fullName} - Votre diagnostic de peau personnalisé`,
    description: `Découvrez les ${brand.productType} parfaits pour votre type de peau`,
    images: [brand.branding.ogImage],
    creator: brand.social.twitter,
  },

  icons: {
    icon: [
      { url: brand.branding.favicon },
    ],
    apple: [{ url: brand.branding.favicon }],
    shortcut: [brand.branding.favicon],
  },

  alternates: {
    canonical: brand.url,
    languages: {
      "fr-MA": brand.url,
    },
  },

  robots: {
    index: true,
    follow: true,
  },
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased m-4`}
        style={{
          "--color-primary": brand.colors.primary,
          "--color-secondary": brand.colors.secondary,
        }}
      >
        {children}
        <Analytics />
      </body>
    </html>
  );
}
