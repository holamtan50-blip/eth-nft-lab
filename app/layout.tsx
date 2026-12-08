import type { Metadata } from "next";
import { Inter } from "next/font/google";
import { Providers } from "./providers";
import "./globals.css";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "eth-nft-lab | Web3 Dashboard",
  description: "ERC-721 & ERC-1155 Professional Interface",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="ko" className="dark">
      <body className={`${inter.className} bg-[#050505] text-slate-200 antialiased selection:bg-indigo-500/30`} suppressHydrationWarning>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}