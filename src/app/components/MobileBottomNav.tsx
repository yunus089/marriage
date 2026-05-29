"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Home, Heart, Sparkles, ClipboardList } from "lucide-react";
import { useEffect, useState } from "react";

const NAV_ITEMS = [
  { href: "/",                icon: Home,          label: "Entdecken"  },
  { href: "/app/favoriten",   icon: Heart,         label: "Merkliste"  },
  { href: "/matching",        icon: Sparkles,      label: "Matching"   },
  { href: "/app/checkliste",  icon: ClipboardList, label: "Planen"     },
];

export default function MobileBottomNav() {
  const pathname = usePathname();
  const [wishlistCount, setWishlistCount] = useState(0);

  useEffect(() => {
    const update = () => {
      try {
        const ids = JSON.parse(localStorage.getItem("mosaic_wishlist_ids") || "[]");
        setWishlistCount(ids.length);
      } catch {}
    };
    update();
    window.addEventListener("storage", update);
    const interval = setInterval(update, 1000);
    return () => { window.removeEventListener("storage", update); clearInterval(interval); };
  }, []);

  // Don't show on vendor/admin pages
  if (pathname.startsWith("/vendor") || pathname.startsWith("/admin") || pathname.startsWith("/preise")) return null;

  return (
    <nav
      className="fixed bottom-0 left-0 right-0 z-50 md:hidden bg-background/95 backdrop-blur-xl border-t border-line"
      aria-label="Mobile Navigation"
    >
      <div className="flex items-stretch">
        {NAV_ITEMS.map(({ href, icon: Icon, label }) => {
          const isActive = pathname === href || (href !== "/" && pathname.startsWith(href));
          const isHeart = label === "Merkliste";
          return (
            <Link
              key={href}
              href={href}
              className={`flex-1 flex flex-col items-center justify-center gap-1 py-3 transition-all relative ${
                isActive ? "text-foreground" : "text-text-subtle hover:text-text-muted"
              }`}
            >
              <div className="relative">
                <Icon className={`w-5 h-5 transition-all ${isActive ? "scale-110" : ""}`} strokeWidth={isActive ? 2.5 : 1.8} />
                {/* Wishlist badge */}
                {isHeart && wishlistCount > 0 && (
                  <span className="absolute -top-2 -right-2 w-4 h-4 rounded-full bg-accent-warm text-white text-[9px] font-bold flex items-center justify-center">
                    {wishlistCount > 9 ? "9+" : wishlistCount}
                  </span>
                )}
              </div>
              <span className={`text-[10px] font-semibold leading-none ${isActive ? "opacity-100" : "opacity-60"}`}>
                {label}
              </span>
              {/* Active indicator */}
              {isActive && (
                <div className="absolute top-0 left-1/2 -translate-x-1/2 w-6 h-0.5 bg-foreground rounded-full" />
              )}
            </Link>
          );
        })}
      </div>
      {/* iOS safe area */}
      <div className="h-safe-bottom bg-background" style={{ paddingBottom: "env(safe-area-inset-bottom)" }} />
    </nav>
  );
}
