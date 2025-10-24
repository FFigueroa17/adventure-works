import { Reddit_Mono, Inter } from "next/font/google";

import "./globals.css";
import Providers from "@/lib/providers";
import { SessionProvider } from "@/lib/session/session-provider";
import { getCurrentUser } from "@/lib/dal/auth";
import { Toaster } from "@/components/ui/sonner";

const fontSans = Inter({
  subsets: ["latin"],
  variable: "--font-sans",
});

const fontMono = Reddit_Mono({
  subsets: ["latin"],
  variable: "--font-mono",
});

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const user = await getCurrentUser();
  return (
    <html lang="en" className="dark scheme-only-dark">
      <body
        className={`${fontSans.variable} ${fontMono.variable} font-sans antialiased`}
      >
        <Providers>
          <SessionProvider initialUser={user}>{children}</SessionProvider>
        </Providers>
        <Toaster />
      </body>
    </html>
  );
}
