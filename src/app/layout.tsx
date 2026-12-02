import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Quiz Night",
  description: "Test your knowledge with Quiz Night.",
};

const themeScript = `
  const root = document.documentElement;
  const prefersLight = window.matchMedia("(prefers-color-scheme: light)").matches;
  let selected = prefersLight ? "light" : "dark";
  try {
    const saved = localStorage.getItem("quiznight-theme");
    if (saved === "light" || saved === "dark") selected = saved;
  } catch {}
  root.classList.toggle("light", selected === "light");
  root.classList.toggle("dark", selected === "dark");
`;

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className="dark" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      {/* Browser extensions such as Grammarly may add attributes to body before hydration. */}
      <body suppressHydrationWarning>{children}</body>
    </html>
  );
}
