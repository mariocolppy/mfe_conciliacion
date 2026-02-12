"use client";

import Image from "next/image";
import { Bell, Search, HelpCircle, User, ChevronDown } from "lucide-react";

export function Header() {
  return (
    <header className="h-14 bg-[#6633cc] text-white flex items-center justify-between px-4 shrink-0 z-20 relative">
      <div className="flex items-center gap-6">
        <div className="flex items-center gap-2">
          {/* Fallback to text if logo is missing, but trying to use the svg as requested */}
          <Image
            src="/colppy-logo-white.svg"
            alt="Colppy"
            width={80}
            height={24}
            className="h-6 w-auto"
            onError={(e) => {
              // Just a visual fallback in development if file is missing
              const target = e.target as HTMLImageElement;
              target.style.display = "none";
              target.parentElement!.innerText = "COLPPY";
            }}
          />
        </div>

        <div className="flex items-center gap-2 text-sm font-medium text-purple-200/80 hover:text-white cursor-pointer transition-colors">
          <span>CULTIVARTE</span>
          <ChevronDown className="w-4 h-4" />
        </div>
      </div>

      <div className="flex items-center gap-6 text-sm">
        <div className="hidden md:flex items-center gap-4 text-purple-100/90">
          <button className="flex items-center gap-1 hover:text-white transition-colors">
            <Bell className="w-4 h-4" />
            <span>Referí y ganá</span>
          </button>
          <button className="flex items-center gap-1 hover:text-white transition-colors">
            <Search className="w-4 h-4" />
            <span>Buscar contador</span>
          </button>
          <button className="hover:text-white transition-colors">
            Invitar usuarios
          </button>
        </div>

        <button className="bg-[#6A3B7A] hover:bg-[#7D4E8F] text-white px-3 py-1.5 rounded transition-colors text-xs font-semibold uppercase tracking-wide">
          Probá Sueldos gratis! ↗
        </button>

        <div className="flex items-center gap-4 border-l border-purple-700 pl-4 ml-2">
          <button className="flex items-center gap-1 hover:text-white text-purple-100 transition-colors">
            <span>Ayuda</span>
            <ChevronDown className="w-3 h-3" />
          </button>
          <button className="flex items-center gap-1 hover:text-white text-purple-100 transition-colors">
            <span>Mi cuenta</span>
            <ChevronDown className="w-3 h-3" />
          </button>
        </div>
      </div>
    </header>
  );
}
