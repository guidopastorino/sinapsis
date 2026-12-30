import type { Metadata } from "next";
import { DM_Sans, Outfit } from "next/font/google";
import NextTopLoader from "nextjs-toploader";
import { Providers } from "@/components/providers";
import "./globals.css";

const sans = DM_Sans({ variable: "--font-sans", subsets: ["latin"] });
const heading = Outfit({ variable: "--font-heading", subsets: ["latin"] });

export const metadata: Metadata = {
  metadataBase: new URL(
    process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000",
  ),
  title: { default: "Sinapsis", template: "%s · Sinapsis" },
  description:
    "Crea un agente de IA que responde a tus clientes con la información de tu empresa.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="es"
      className={`${sans.variable} ${heading.variable} h-full antialiased`}
      // next-themes sets the theme class before React hydrates.
      suppressHydrationWarning
    >
      <body className="flex min-h-full flex-col">
        <NextTopLoader
          color="var(--sidebar-primary)"
          shadow={false}
          showSpinner={false}
          showForHashAnchor={false}
        />
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
