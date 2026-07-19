import React from "react";

interface AuraMiningLogoProps {
  className?: string;
  size?: number;
  t?: (key: string) => string;
}

export function AuraMiningLogo({
  className = "",
  size = 200,
  t = (key: string) => {
    const keys: Record<string, string> = {
      logo_title: "AURA",
      logo_mining: "MINING",
      logo_subtitle: "Plataforma de procesamiento de hash rate descentralizada y segura."
    };
    return keys[key] || key;
  }
}: AuraMiningLogoProps) {
  return (
    <div className={`flex flex-col items-center justify-center text-center select-none ${className}`}>
      {/* Spectacular High-Tech SVG Logo matching the reference image */}
      <svg
        width={size}
        height={size}
        viewBox="0 0 240 240"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="filter drop-shadow-[0_0_20px_rgba(217,4,41,0.55)] transform hover:scale-105 transition-transform duration-500 ease-out"
      >
        <defs>
          {/* Subtle dark metallic gradients */}
          <radialGradient id="sphereBg" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#1e0205" />
            <stop offset="80%" stopColor="#080001" />
            <stop offset="100%" stopColor="#020000" />
          </radialGradient>

          {/* Glowing neon red gradient */}
          <linearGradient id="neonRed" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#FF3355" />
            <stop offset="50%" stopColor="#D90429" />
            <stop offset="100%" stopColor="#800010" />
          </linearGradient>

          {/* Facets gradients for the 3D crystal-like "A" symbol */}
          <linearGradient id="facetLeft" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#FF4D6D" />
            <stop offset="100%" stopColor="#A4031F" />
          </linearGradient>

          <linearGradient id="facetRight" x1="100%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#FF1E43" />
            <stop offset="100%" stopColor="#590110" />
          </linearGradient>

          <linearGradient id="facetCore" x1="50%" y1="0%" x2="50%" y2="100%">
            <stop offset="0%" stopColor="#FFF2F4" />
            <stop offset="60%" stopColor="#D90429" />
            <stop offset="100%" stopColor="#1f0003" />
          </linearGradient>

          {/* Filter for ultimate futuristic glow */}
          <filter id="glowFilter" x="-20%" y="-20%" width="140%" height="140%">
            <feGaussianBlur stdDeviation="8" result="blur" />
            <feComposite in="SourceGraphic" in2="blur" operator="over" />
          </filter>
        </defs>

        {/* 1. Outer Dark Circular Backdrop Sphere */}
        <circle cx="120" cy="120" r="105" fill="url(#sphereBg)" stroke="#220005" strokeWidth="2" />

        {/* 2. Outer Orbital Red Neon Ring with customized horn/devil-tail hook */}
        <path
          d="M 120,15 A 105,105 0 1,1 119.9,15 
             M 120,20 A 100,100 0 1,0 120.1,20
             L 125,5 C 135,5 145,15 148,22 L 140,25 C 138,20 132,12 125,12 L 120,20"
          fill="url(#neonRed)"
          opacity="0.9"
        />

        {/* Inner thin glow ring */}
        <circle cx="120" cy="120" r="92" stroke="#FF1E43" strokeWidth="1.5" strokeDasharray="3 6 12 6" opacity="0.4" />
        <circle cx="120" cy="120" r="95" stroke="#D90429" strokeWidth="1" opacity="0.65" />

        {/* 3. Spectacular Faceted 3D "A" Symbol matching the reference image */}
        <g transform="translate(120, 116)">
          {/* Left Wing / Outer leg */}
          <polygon points="-55,50 -20,-48 -35,-48 -70,50" fill="url(#facetLeft)" />
          <polygon points="-35,-48 -20,-48 -35,50 -48,50" fill="#FF1E43" opacity="0.8" />

          {/* Right Wing / Outer leg */}
          <polygon points="55,50 20,-48 35,-48 70,50" fill="url(#facetRight)" />
          <polygon points="35,-48 20,-48 35,50 48,50" fill="#800010" opacity="0.9" />

          {/* Central peak of the A */}
          <polygon points="0,-68 -20,-48 20,-48" fill="url(#facetCore)" />
          <polygon points="0,-68 0,-48 20,-48" fill="#FFF" opacity="0.3" />

          {/* Horizontal crossbar (faceted) */}
          <polygon points="-28,12 28,12 33,26 -33,26" fill="#D90429" />
          <polygon points="-28,12 0,12 0,26 -33,26" fill="#FF4D6D" opacity="0.7" />

          {/* Floating Lower Crystal Elements forming the mining/crystal aesthetic inside */}
          <polygon points="0,52 -18,22 18,22" fill="url(#facetLeft)" />
          <polygon points="0,52 0,22 18,22" fill="#FFF" opacity="0.2" />

          {/* Left small auxiliary facet shard */}
          <polygon points="-40,50 -24,20 -15,50" fill="#A4031F" />
          {/* Right small auxiliary facet shard */}
          <polygon points="40,50 24,20 15,50" fill="#FF1E43" />

          {/* Bottom hot mineral embers detail */}
          <polygon points="-15,46 15,46 0,56" fill="#FFF" opacity="0.9" />
        </g>
      </svg>

      {/* Typography and Subtitles matching the image exactly */}
      <div className="mt-6 flex flex-col items-center">
        {/* AURA title in bold red display typography */}
        <h2 className="font-sans font-black text-4xl md:text-5xl tracking-[0.25em] text-[#FF1E43] uppercase leading-none drop-shadow-[0_0_12px_rgba(255,30,67,0.45)]">
          {t("logo_title")}
        </h2>

        {/* MINING between two horizontal crimson lines */}
        <div className="flex items-center space-x-3 mt-3 w-48">
          <div className="h-[1px] flex-1 bg-gradient-to-r from-transparent to-[#FF1E43]/75" />
          <span className="font-mono text-[10px] md:text-xs tracking-[0.4em] text-gray-400 font-extrabold uppercase whitespace-nowrap pl-[0.4em]">
            {t("logo_mining")}
          </span>
          <div className="h-[1px] flex-1 bg-gradient-to-l from-transparent to-[#FF1E43]/75" />
        </div>

        {/* Dynamic Subtitle */}
        <p className="mt-4 text-gray-400 text-xs leading-relaxed max-w-sm px-4">
          {t("logo_subtitle")}
        </p>
      </div>
    </div>
  );
}
