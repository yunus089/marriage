"use client";

import { usePathname } from "next/navigation";
import Link from "next/link";
import { Heart, Calendar, Coins, Users, Home, ClipboardList, Sparkles } from "lucide-react";
import { useState, useEffect } from "react";

export default function CouplePlannerLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const [completedCount, setCompletedCount] = useState(0);
  const [totalCount, setTotalCount] = useState(1);

  // Sync progress stats from localStorage dynamically
  useEffect(() => {
    const handleStorageChange = () => {
      if (typeof window !== "undefined") {
        try {
          const todos = JSON.parse(localStorage.getItem("mosaic_todos") || "[]");
          if (todos.length > 0) {
            setCompletedCount(todos.filter((t: any) => t.completed).length);
            setTotalCount(todos.length);
          }
        } catch (e) {}
      }
    };

    handleStorageChange();
    window.addEventListener("storage", handleStorageChange);
    // Poll occasionally to keep tabs in sync if needed
    const interval = setInterval(handleStorageChange, 1500);

    return () => {
      window.removeEventListener("storage", handleStorageChange);
      clearInterval(interval);
    };
  }, [pathname]);

  const progressPercent = Math.round((completedCount / totalCount) * 100) || 0;

  const navItems = [
    { name: "Eure Checkliste", path: "/app/checkliste", icon: ClipboardList },
    { name: "Euer Budget", path: "/app/budget", icon: Coins },
    { name: "Eure Gästeliste", path: "/app/gaeste", icon: Users },
    { name: "Eure Homepage", path: "/app/homepage", icon: Home },
    { name: "Eure Merkliste", path: "/app/favoriten", icon: Heart },
    { name: "Eure Matches", path: "/app/matches", icon: Sparkles }
  ];

  return (
    <div className="min-h-screen bg-background text-foreground transition-colors duration-200">
      
      {/* Planungsstudio Sub-Header */}
      <div className="border-b border-card-border bg-background/80 backdrop-blur-xl sticky top-[61px] z-40">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between py-3 gap-3">
            
            {/* Romantic Progress Tag */}
            <div className="flex items-center gap-2.5 text-xs text-text-muted text-left select-none">
              <Heart className="w-3.5 h-3.5 text-accent-rose fill-accent-rose animate-pulse" />
              <span className="font-semibold text-foreground font-sans">Euer Planungsstudio</span>
              <span className="opacity-20 text-foreground">|</span>
              <span className="font-mono text-[10px] text-text-subtle">128 Tage bis zu eurem großen Tag</span>
              <span className="opacity-20 text-foreground">|</span>
              <span className="text-accent-emerald font-bold text-[10px] font-mono">{progressPercent}% bereit</span>
            </div>

            {/* Micro Progress Bar */}
            <div className="w-full md:w-40 h-0.5 bg-card-border rounded-full overflow-hidden">
              <div 
                className="h-full gold-gradient-bg transition-all duration-700"
                style={{ width: `${progressPercent}%` }}
              />
            </div>

          </div>

          {/* Sub Navigation Tabs */}
          <nav className="flex items-center gap-0.5 overflow-x-auto pb-px mt-1 scrollbar-none" aria-label="Planungsstudio Navigation">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = pathname === item.path;
              return (
                <Link
                  key={item.path}
                  href={item.path}
                  className={`flex items-center gap-1.5 px-4 py-2.5 text-[10.5px] font-semibold tracking-wide transition-all whitespace-nowrap border-b-2 cursor-pointer font-sans ${
                    isActive 
                      ? "border-accent-gold text-accent-gold bg-accent-gold/4" 
                      : "border-transparent text-text-muted hover:text-foreground hover:bg-surface/60"
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  {item.name}
                </Link>
              );
            })}
          </nav>

        </div>
      </div>

      {/* Main planner content */}
      <div className="py-8">
        {children}
      </div>

    </div>
  );
}
