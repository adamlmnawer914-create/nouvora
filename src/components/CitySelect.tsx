"use client";

import React, { useState, useRef, useEffect, useMemo } from "react";
import { ALLOWED_CITIES } from "@/lib/cities";
import { ChevronDown, Search, Check } from "lucide-react";

export function CitySelect({
  value,
  onChange,
  placeholder,
  searchPlaceholder,
  noResultsText,
}: {
  value: string;
  onChange: (city: string) => void;
  placeholder: string;
  searchPlaceholder: string;
  noResultsText: string;
}) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return ALLOWED_CITIES;
    return ALLOWED_CITIES.filter((c) => c.toLowerCase().includes(q));
  }, [query]);

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        className="w-full rounded-xl border border-[#F5D0D0] bg-[#FCF8F8] px-4 py-3 text-sm text-[#2A1215] flex items-center justify-between focus:border-[#B91C1C] focus:bg-white focus:outline-none transition cursor-pointer"
      >
        <span className={value ? "font-semibold text-[#2A1215]" : "text-[#2A1215]/50"}>
          {value || placeholder}
        </span>
        <ChevronDown className="h-4 w-4 text-[#B91C1C] shrink-0" />
      </button>

      {open && (
        <div className="absolute z-50 mt-1.5 w-full rounded-2xl border border-[#F5D0D0] bg-white shadow-xl overflow-hidden">
          <div className="p-2 border-b border-[#FEF2F2] bg-[#FCF8F8] flex items-center gap-2">
            <Search className="h-4 w-4 text-[#B91C1C] shrink-0" />
            <input
              type="text"
              autoFocus
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={searchPlaceholder}
              className="w-full bg-transparent text-sm text-[#2A1215] focus:outline-none"
            />
          </div>
          <ul className="max-h-56 overflow-y-auto divide-y divide-[#FEF2F2]/70">
            {filtered.length === 0 ? (
              <li className="px-4 py-3 text-xs text-[#2A1215]/60 text-center">
                {noResultsText}
              </li>
            ) : (
              filtered.map((city) => {
                const selected = value === city;
                return (
                  <li key={city}>
                    <button
                      type="button"
                      onClick={() => {
                        onChange(city);
                        setOpen(false);
                        setQuery("");
                      }}
                      className={`w-full px-4 py-2.5 text-sm flex items-center justify-between hover:bg-[#FEF2F2] transition cursor-pointer ${
                        selected ? "bg-[#FEF2F2] font-bold text-[#7F1D1D]" : "text-[#2A1215]"
                      }`}
                    >
                      <span>{city}</span>
                      {selected && <Check className="h-4 w-4 text-[#B91C1C] shrink-0" />}
                    </button>
                  </li>
                );
              })
            )}
          </ul>
        </div>
      )}
    </div>
  );
}
