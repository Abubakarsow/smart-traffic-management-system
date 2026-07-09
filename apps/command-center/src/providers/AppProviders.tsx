"use client";

import { AuthProvider } from "@/context/AuthContext";
import { DeviceProvider } from "@/context/DeviceContext";
import { SocketProvider } from "@/context/SocketContext";
import { SettingsProvider } from "@/context/SettingsContext";

export default function AppProviders({ children }: { children: React.ReactNode }) {
  return (
    <AuthProvider>
      <SettingsProvider>
        <SocketProvider>
          <DeviceProvider>
            {children}
          </DeviceProvider>
        </SocketProvider>
      </SettingsProvider>
    </AuthProvider>
  );
}

