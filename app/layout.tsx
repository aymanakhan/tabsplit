import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import Link from "next/link";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  // A page that sets its own title gets " · tabsplit" added after it.
  title: { default: "tabsplit", template: "%s · tabsplit" },
  description: "Split shared costs and settle up with a short list of payments.",
};

// Wraps every page, so the link back to the list of groups is always at the top.
export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}>
      <body className="min-h-full flex flex-col font-sans">
        <header className="border-b border-zinc-200 dark:border-zinc-800">
          <nav className="mx-auto w-full max-w-4xl px-4 sm:px-6">
            <Link
              href="/"
              className="inline-flex min-h-11 items-center font-semibold text-teal-700 dark:text-teal-400"
            >
              tabsplit
            </Link>
          </nav>
        </header>
        <main className="mx-auto w-full max-w-4xl px-4 py-10 sm:px-6">{children}</main>
      </body>
    </html>
  );
}
