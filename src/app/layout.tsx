import type { Metadata, Viewport } from "next";

const site = process.env.SITE_URL || (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : "http://localhost:3000");

export const metadata: Metadata = {
  metadataBase: new URL(site),
  openGraph: { type: "website", url: "/", locale: "en_US", title: "Mostafa Khaled | Full-Stack Developer", description: "Full-stack developer building REST APIs with Node.js and MongoDB, and fast interfaces with React and Next.js.", siteName: "Mostafa Khaled" },
  twitter: { card: "summary_large_image" },
  title: "Mostafa Khaled | Full-Stack Developer",
  description: "Full-stack developer building REST APIs with Node.js and MongoDB, and fast interfaces with React and Next.js.",
  keywords: ["Mostafa Khaled", "full-stack developer", "Node.js developer", "Next.js developer", "React developer", "MongoDB", "REST API", "Egypt", "portfolio"],
  authors: [{ name: "Mostafa Khaled" }],
  alternates: { canonical: "/" },
  robots: { index: true, follow: true },
};
export const viewport: Viewport = { themeColor: "#060610", colorScheme: "dark" };

// Tiny inline script: marks JS as available (scroll reveals) and skips the intro after the first view in a session.
const boot = `(function(){var h=document.documentElement;h.classList.add("js");try{if(sessionStorage.getItem("i"))h.classList.add("noi");else sessionStorage.setItem("i","1")}catch(e){}})()`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head><script dangerouslySetInnerHTML={{ __html: boot }} /></head>
      <body suppressHydrationWarning>{children}</body>
    </html>
  );
}
