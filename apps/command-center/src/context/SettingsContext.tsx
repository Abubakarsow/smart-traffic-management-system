"use client";

import React, { createContext, useContext, useState, useEffect } from "react";

export type MapStyle = "dark" | "light" | "satellite";
export type RefreshRate = 5 | 15 | 30 | 60;
export type BackgroundMode = "light" | "dark";

interface SystemSettings {
  mapStyle: MapStyle;
  backgroundMode: BackgroundMode;
  refreshRate: RefreshRate;
  autoResolution: boolean;
  soundAlerts: boolean;
  highContrast: boolean;
}

interface SettingsContextType {
  settings: SystemSettings;
  updateSetting: <K extends keyof SystemSettings>(key: K, value: SystemSettings[K]) => void;
  resetSettings: () => void;
}

const defaultSettings: SystemSettings = {
  mapStyle: "dark",
  backgroundMode: "light",
  refreshRate: 15,
  autoResolution: false,
  soundAlerts: true,
  highContrast: false,
};

const SettingsContext = createContext<SettingsContextType | undefined>(undefined);

export function SettingsProvider({ children }: { children: React.ReactNode }) {
  const [settings, setSettings] = useState<SystemSettings>(defaultSettings);

  useEffect(() => {
    const saved = localStorage.getItem("stms_system_settings");
    if (saved) {
      try {
        const nextSettings = { ...defaultSettings, ...JSON.parse(saved) };
        setSettings(nextSettings);
        document.documentElement.dataset.theme = nextSettings.backgroundMode;
      } catch (e) {
        console.error("Failed to parse settings", e);
      }
    } else {
      document.documentElement.dataset.theme = defaultSettings.backgroundMode;
    }
  }, []);

  const updateSetting = <K extends keyof SystemSettings>(key: K, value: SystemSettings[K]) => {
    setSettings((prev) => {
      const newSettings = { ...prev, [key]: value };
      localStorage.setItem("stms_system_settings", JSON.stringify(newSettings));
      if (key === "backgroundMode") {
        document.documentElement.dataset.theme = value as BackgroundMode;
      }
      return newSettings;
    });
  };

  const resetSettings = () => {
    setSettings(defaultSettings);
    localStorage.setItem("stms_system_settings", JSON.stringify(defaultSettings));
    document.documentElement.dataset.theme = defaultSettings.backgroundMode;
  };

  return (
    <SettingsContext.Provider value={{ settings, updateSetting, resetSettings }}>
      {children}
    </SettingsContext.Provider>
  );
}

export const useSettings = () => {
  const context = useContext(SettingsContext);
  if (context === undefined) {
    throw new Error("useSettings must be used within a SettingsProvider");
  }
  return context;
};
