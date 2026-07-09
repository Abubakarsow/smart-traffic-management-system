"use client";

import React, { useState } from "react";
import { useRouter, usePathname } from "next/navigation";
import { ArrowLeft, Bell, Search, ShieldAlert, Wifi, LogOut, X, Info, CheckCircle2, AlertTriangle, Cpu } from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import clsx from "clsx";
import ThemeToggle from "@/components/ui/ThemeToggle";

export default function Topbar() {
  const { logout, user } = useAuth();
  const router = useRouter();
  const pathname = usePathname();
  const [showNotifications, setShowNotifications] = useState(false);

  // Show back button on sub-pages (more than 2 segments deep, e.g. /super-admin/users)
  const rootPaths = ["/super-admin", "/admin", "/operator"];
  const canGoBack = !rootPaths.includes(pathname);
  const [emergencyMode, setEmergencyMode] = useState(false);
  const [readIds, setReadIds] = useState<number[]>([]);

  const notifications = [
    { id: 1, title: "Unauthorized access blocked", time: "2 min ago", type: "warning", icon: AlertTriangle, color: "text-rose-400", path: "/super-admin/auth" },
    { id: 2, title: "Sector 4 traffic flow restored", time: "15 min ago", type: "success", icon: CheckCircle2, color: "text-emerald-400", path: "/operator/incidents" },
    { id: 3, title: "Global sync completed", time: "1 hr ago", type: "info", icon: Info, color: "text-blue-400", path: "/super-admin" }
  ];

  return (
    <header className={clsx(
      "h-16 border-b flex items-center justify-between px-6 sticky top-0 z-50 transition-colors duration-300",
      emergencyMode ? "bg-rose-950/40 border-rose-900" : "bg-[var(--card)] border-[var(--border)]"
    )}>
      <div className="flex items-center gap-4">
        {canGoBack && (
          <button
            onClick={() => router.back()}
            className="flex items-center justify-center rounded-lg border border-[var(--border)] bg-[var(--background)] p-2 text-[var(--muted)] transition-colors hover:border-[var(--primary)] hover:text-[var(--foreground)]"
            title="Go back"
          >
            <ArrowLeft className="h-4 w-4" />
          </button>
        )}
        <h1 className="text-xl font-semibold text-[var(--foreground)] tracking-wide">
          {user?.role === 'super_admin' ? 'Global Command' : user?.role === 'admin' ? 'Regional Command' : 'Metropolis Overview'}
        </h1>
        
        {emergencyMode ? (
          <div className="hidden lg:flex items-center gap-2 px-3 py-1 bg-rose-500/20 border border-rose-500/50 rounded-full animate-pulse">
            <ShieldAlert className="w-4 h-4 text-rose-400" />
            <span className="text-xs text-rose-400 font-bold tracking-widest uppercase">Emergency Protocol Active</span>
          </div>
        ) : (
          <div className="hidden lg:flex items-center gap-2 px-3 py-1 bg-emerald-500/10 border border-emerald-500/20 rounded-full">
            <Wifi className="w-4 h-4 text-emerald-400" />
            <span className="text-xs text-emerald-400 font-medium">All Systems Nominal</span>
          </div>
        )}
      </div>

      <div className="flex items-center gap-4 md:gap-6 relative">
        {/* Search */}
        <div className="relative hidden md:block">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search intersections, cameras..."
            className="w-64 bg-[var(--background)] border border-[var(--border)] text-sm text-[var(--foreground)] rounded-full pl-10 pr-4 py-2 outline-none focus:border-[var(--primary)] transition-colors"
          />
        </div>

        <ThemeToggle />

        {/* Device Manager (Super Admin Only) */}
        {user?.role === "super_admin" && (
          <button
            onClick={() => router.push("/super-admin/devices")}
            className={clsx(
              "flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-semibold transition-all",
              pathname === "/super-admin/devices"
                ? "bg-[var(--primary)]/10 text-[var(--primary)] border border-[var(--primary)]/20"
                : "bg-[var(--background)] text-[var(--muted)] border border-[var(--border)] hover:border-[var(--primary)] hover:text-[var(--primary)]"
            )}
            title="Device Management"
          >
            <Cpu className="w-4 h-4" />
            <span className="hidden lg:block">Devices</span>
          </button>
        )}

        {/* Global Alerts */}
        <div className="relative">
          <button 
            onClick={() => setShowNotifications(!showNotifications)}
            className="relative p-2 text-slate-400 hover:text-white transition-colors"
          >
            <Bell className="w-5 h-5" />
            {notifications.length > readIds.length && (
              <span className="absolute top-1 right-1 w-2.5 h-2.5 bg-rose-500 rounded-full border-2 border-[#0f172a]"></span>
            )}
          </button>

          {/* Notifications Dropdown */}
          {showNotifications && (
            <div className="absolute right-0 mt-2 w-80 bg-[#0f172a] border border-[#1e293b] shadow-2xl shadow-black rounded-xl overflow-hidden z-50 animate-in slide-in-from-top-2">
              <div className="p-4 border-b border-[#1e293b] flex items-center justify-between bg-white/[0.02]">
                <h3 className="font-semibold text-white">System Alerts</h3>
                {notifications.length > readIds.length && (
                  <span className="text-xs text-blue-400 bg-blue-500/10 px-2 py-0.5 rounded-full">
                    {notifications.length - readIds.length} New
                  </span>
                )}
              </div>
              <div className="max-h-80 overflow-y-auto">
                {/* Unread */}
                {notifications.filter(n => !readIds.includes(n.id)).map(n => (
                  <div 
                    key={n.id} 
                    onClick={() => {
                      if (!readIds.includes(n.id)) setReadIds([...readIds, n.id]);
                      router.push(n.path);
                      setShowNotifications(false);
                    }}
                    className="p-4 border-b border-[#1e293b] last:border-0 hover:bg-white/[0.02] transition-colors cursor-pointer flex gap-3 group"
                  >
                    <n.icon className={`w-5 h-5 shrink-0 mt-0.5 ${n.color} group-hover:scale-110 transition-transform`} />
                    <div>
                      <p className="text-sm text-slate-200 font-medium leading-tight group-hover:text-blue-300 transition-colors">{n.title}</p>
                      <p className="text-xs text-slate-400 mt-1">{n.time}</p>
                    </div>
                    <span className="w-2 h-2 rounded-full bg-blue-500 mt-1 ml-auto shrink-0"></span>
                  </div>
                ))}

                {/* History (Read) */}
                {readIds.length > 0 && (
                  <>
                    <div className="px-4 py-2 bg-[#1e293b]/50 border-b border-[#1e293b] flex items-center justify-between">
                      <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">History</span>
                    </div>
                    {notifications.filter(n => readIds.includes(n.id)).map(n => (
                      <div 
                        key={`history-${n.id}`}
                        onClick={() => {
                          router.push(n.path);
                          setShowNotifications(false);
                        }}
                        className="p-4 border-b border-[#1e293b] last:border-0 hover:bg-white/[0.02] transition-colors cursor-pointer flex gap-3 group opacity-60 hover:opacity-100"
                      >
                        <n.icon className={`w-5 h-5 shrink-0 mt-0.5 ${n.color}`} />
                        <div>
                          <p className="text-sm text-slate-300 font-medium leading-tight">{n.title}</p>
                          <p className="text-xs text-slate-500 mt-1">{n.time}</p>
                        </div>
                      </div>
                    ))}
                  </>
                )}
                
                {notifications.length === readIds.length && readIds.length === 0 && (
                  <div className="p-8 text-center text-slate-500 text-sm">
                    No notifications
                  </div>
                )}
              </div>
              
              {notifications.length > readIds.length && (
                <div className="p-2 border-t border-[#1e293b] bg-white/[0.02]">
                  <button 
                    onClick={() => setReadIds(notifications.map(n => n.id))}
                    className="w-full text-center text-xs text-slate-400 hover:text-white py-2 transition-colors"
                  >
                    Mark all as read
                  </button>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Emergency Override */}
        <button 
          onClick={() => setEmergencyMode(!emergencyMode)}
          className={clsx(
            "flex items-center gap-2 px-3 py-2 md:px-4 md:py-2 rounded-lg text-sm font-semibold transition-all duration-300",
            emergencyMode 
              ? "bg-slate-800 text-slate-300 hover:bg-slate-700 border border-slate-700" 
              : "bg-rose-500/10 hover:bg-rose-500/20 text-rose-500 border border-rose-500/20 hover:shadow-[0_0_15px_rgba(244,63,94,0.3)]"
          )}
        >
          {emergencyMode ? <X className="w-4 h-4" /> : <ShieldAlert className="w-4 h-4" />}
          <span className="hidden sm:block">{emergencyMode ? 'Cancel Override' : 'Emergency Override'}</span>
        </button>

        <div className="w-px h-6 bg-[#1e293b] mx-2"></div>

        {/* Logout */}
        <button 
          onClick={logout}
          className="flex items-center gap-2 text-slate-400 hover:text-rose-400 transition-colors"
          title="Secure Logout"
        >
          <LogOut className="w-5 h-5" />
          <span className="hidden sm:block text-sm font-medium">Logout</span>
        </button>
      </div>
    </header>
  );
}
