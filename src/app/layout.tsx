import type { Metadata, Viewport } from "next";
import { Manrope } from "next/font/google";
import "./globals.css";

const manrope = Manrope({ subsets: ["latin"], variable: "--font-manrope" });

export const metadata: Metadata = {
  metadataBase: new URL("https://saltooo.bw3sley.dev"),
  title: "Saltooo · Duas palavras. Uma letra por vez.",
  description: "Um jogo diário de palavras. Troque uma letra por vez até chegar ao destino.",
  applicationName: "Saltooo",
  openGraph: {
    title: "Saltooo · Duas palavras. Uma letra por vez.",
    description: "Um jogo diário de palavras. Troque uma letra por vez até chegar ao destino.",
    siteName: "Saltooo",
    locale: "pt_BR",
    type: "website",
  },
  twitter: { card: "summary_large_image" },
  appleWebApp: { capable: true, title: "Saltooo" },
};
export const viewport: Viewport = { viewportFit: "cover", themeColor: "#f8f5ec" };

const savedTheme = `try{var s=JSON.parse(localStorage.getItem("salto")).state;document.documentElement.dataset.theme=s.theme==="slate"||s.tema==="ardosia"?"slate":"ivory";if(s.reduceMotion||s.reduzir)document.documentElement.dataset.reduceMotion="true"}catch(e){}`;

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt-BR" className={manrope.variable} suppressHydrationWarning>
      <body>
        <script dangerouslySetInnerHTML={{ __html: savedTheme }} />
        {children}
      </body>
    </html>
  );
}
