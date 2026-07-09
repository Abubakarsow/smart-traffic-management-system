"use client";

import { Moon, Sun } from "lucide-react";
import { useSettings } from "@/context/SettingsContext";

export default function ThemeToggle() {
  const { settings, updateSetting } = useSettings();
  const isDark = settings.backgroundMode === "dark";

  return (
    <button
      type="button"
      onClick={() => updateSetting("backgroundMode", isDark ? "light" : "dark")}
      className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-[var(--border)] bg-[var(--card)] text-[var(--foreground)] transition-colors hover:border-[var(--primary)] hover:text-[var(--primary)]"
      title={isDark ? "Switch to white background" : "Switch to midnight background"}
      aria-label={isDark ? "Switch to white background" : "Switch to midnight background"}
    >
      {isDark ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
    </button>
  );
}
