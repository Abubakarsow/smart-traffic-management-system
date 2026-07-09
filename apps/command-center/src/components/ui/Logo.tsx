import React from 'react';
import clsx from 'clsx';

interface LogoProps {
  className?: string;
  showText?: boolean;
}

export default function Logo({ className, showText = true }: LogoProps) {
  return (
    <div className={clsx("relative flex h-16 w-16 items-center justify-center gap-3 select-none", className)}>
      <div className="relative aspect-square h-full min-h-10 overflow-hidden rounded-xl border border-[var(--border)] bg-white shadow-[0_0_28px_rgba(0,123,255,0.18)]">
        <img
          src="/image/logo.jpeg"
          alt="Nexora logo"
          className="h-full w-full object-contain"
        />
      </div>
      {showText && (
        <span className="hidden text-sm font-black uppercase tracking-wide brand-text-gradient lg:inline">
          Nexora
        </span>
      )}
    </div>
  );
}
