import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata = {
  title: "GlamFlow AI - Soins Coréens Personnalisés | Analyse de Peau",
  description:
    "Découvrez votre type de peau et obtenez des recommandations personnalisées de produits de soins coréens et des routines adaptées à vos besoins spécifiques au Maroc.",
  metadataBase: new URL("https://app.glamflow.ma"),
  keywords:
    "soins coréens, K-beauty, analyse de peau, skincare personnalisé, routine beauté, produits coréens Maroc, diagnostic peau, GlamFlow, soins visage, cosmétiques coréens",
  applicationName: "GlamFlow AI",
  creator: "GlamFlow",
  publisher: "GlamFlow",
  category: "Beauty & Skincare",

  // Configuration pour le partage sur les réseaux sociaux
  openGraph: {
    type: "website",
    locale: "fr_MA",
    url: "https://app.glamflow.ma",
    siteName: "GlamFlow AI",
    title: "Analysez votre peau et trouvez vos produits coréens idéaux | GlamFlow",
    description:
      "Diagnostic de peau personnalisé pour des recommandations de produits coréens adaptés à votre type de peau au Maroc",
    images: [
      {
        url: "image.png",
        width: 1200,
        height: 630,
        alt: "GlamFlow AI - Diagnostic de peau et soins coréens personnalisés",
      },
    ],
  },

  // Configuration Twitter Card
  twitter: {
    card: "summary_large_image",
    title: "GlamFlow AI - Votre diagnostic de peau personnalisé",
    description:
      "Découvrez les produits de soins coréens parfaits pour votre type de peau",
    images: ["/image.png"],
    creator: "@glamfl0w",
  },

  // Configurations des icônes
  icons: {
    icon: [
      { url: "/logo.png" },
    ],
    apple: [{ url: "/logo.png" }],
    shortcut: ["/logo.png"],
  },

  // Autres métadonnées
  alternates: {
    canonical: "https://app.glamflow.ma",
    languages: {
      "fr-MA": "https://app.glamflow.ma",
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
        className={`${geistSans.variable} ${geistMono.variable} antialiased`}
      >
        {children}
      </body>
    </html>
  );
}
