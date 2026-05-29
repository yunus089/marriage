"use client";

import { useEffect, useState } from "react";
import { Sun, Moon } from "lucide-react";

export default function ThemeToggle() {
  const [theme, setTheme] = useState<"light" | "dark">("dark");

  useEffect(() => {
    // Detect and apply initial theme
    const saved = localStorage.getItem("theme") as "light" | "dark" | null;
    const initial = saved || (window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light");
    
    setTheme(initial);
    if (initial === "dark") {
      document.documentElement.classList.add("dark");
    } else {
      document.documentElement.classList.remove("dark");
    }
  }, []);

  const toggleTheme = () => {
    const next = theme === "dark" ? "light" : "dark";
    setTheme(next);
    localStorage.setItem("theme", next);
    
    if (next === "dark") {
      document.documentElement.classList.add("dark");
    } else {
      document.documentElement.classList.remove("dark");
    }
  };

  return (
    <button
      onClick={toggleTheme}
      aria-label="Design-Farbschema umschalten"
      className="p-2 rounded-xl bg-white/5 border border-white/5 hover:border-accent-gold/40 text-foreground transition-all cursor-pointer flex items-center justify-center gap-1.5 focus:outline-none focus:ring-1 focus:ring-accent-gold/50"
    >
      {theme === "dark" ? (
        <Sun className="w-4 h-4 text-amber-400 animate-float" />
      ) : (
        <Moon className="w-4 h-4 text-indigo-600 animate-pulse" />
      )}
      <span className="hidden sm:inline text-[10px] font-bold uppercase tracking-widest text-text-muted hover:text-foreground">
        {theme === "dark" ? "Hell" : "Dunkel"}
      </span>
    </button>
  );
}
