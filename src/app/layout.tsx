import type { Metadata } from "next";
import "./globals.css";
export const metadata: Metadata = { title: "Haregeweyn Ataklt — Software Engineer", description: "Portfolio of Haregeweyn Ataklt, Software Engineer and Full-Stack Developer." };
export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) { return <html lang="en"><body>{children}</body></html>; }
