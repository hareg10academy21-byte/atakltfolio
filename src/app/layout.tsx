import type { Metadata } from "next";
import "./globals.css";
import { ThemeProvider } from "@/components/shared/ThemeProvider";
export const metadata: Metadata = { title: "Haregeweyn Ataklt — Software Engineer", description: "Portfolio of Haregeweyn Ataklt, Software Engineer and Full-Stack Developer." };
const themeBootstrap = `(function(){try{var saved=localStorage.getItem('portfolio-theme');var theme=saved==='light'||saved==='dark'?saved:(window.matchMedia('(prefers-color-scheme: light)').matches?'light':'dark');document.documentElement.dataset.theme=theme;document.documentElement.style.colorScheme=theme;}catch(e){document.documentElement.dataset.theme='dark';}})();`;
export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) { return <html lang="en" suppressHydrationWarning><head><script dangerouslySetInnerHTML={{ __html: themeBootstrap }} /></head><body><ThemeProvider>{children}</ThemeProvider></body></html>; }
