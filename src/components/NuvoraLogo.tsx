import React from "react";
import Image from "next/image";

export function NuvoraLogo({ className = "h-10" }: { className?: string }) {
  return (
    <div className={`inline-flex items-center gap-3 ${className}`}>
      <div className="relative h-11 w-11 shrink-0 overflow-hidden rounded-xl border border-red-200/70 shadow-sm shadow-red-900/10 bg-[#071538]">
        <Image
          src="/brand/nouvora-logo.jpg"
          alt="NOUVORA Logo"
          fill
          className="object-cover"
          priority
        />
      </div>
      <div className="flex flex-col leading-none">
        <span className="text-xl font-black tracking-tight text-[#2A1215]">
          NOUVORA
        </span>
        <span className="text-[10px] font-bold tracking-widest text-[#B91C1C]">
          MOROCCO
        </span>
      </div>
    </div>
  );
}
