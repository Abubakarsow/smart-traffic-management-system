"use client";

import React, { useEffect, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { Activity, Map, Video, AlertTriangle, Settings, BarChart2, Radio, Server, Users, Satellite, X, Save, UserRound, Mail, ShieldCheck, Cpu } from "lucide-react";
import clsx from "clsx";
import Logo from "@/components/ui/Logo";
import { useAuth } from "@/context/AuthContext";

export default function Sidebar() {
  const { user, updateUser } = useAuth();
  const pathname = usePathname();
  const router = useRouter();
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const [profileForm, setProfileForm] = useState({ name: "", email: "" });

  useEffect(() => {
    if (user) {
      setProfileForm({ name: user.name, email: user.email });
    }
  }, [user]);

  if (!user) return null;

  // Define menus based on roles
  const getMenus = () => {
    const baseMenus = [
      { name: "Live Map", icon: Map, path: `/${user.role === 'operator' ? 'operator' : user.role === 'admin' ? 'admin' : 'super-admin'}` },
    ];

    if (user.role === "operator") {
      return [
        ...baseMenus,
        { name: "CCTV Feeds", icon: Video, path: "/operator/cctv" },
        { name: "Signal Intel", icon: Radio, path: "/operator/sigint" },
        { name: "Incidents", icon: AlertTriangle, path: "/operator/incidents" },
      ];
    }
    
    if (user.role === "admin") {
      return [
        { name: "Analytics", icon: BarChart2, path: "/admin" },
        { name: "Fleet Manager", icon: Satellite, path: "/admin/fleet" },
        { name: "User Access", icon: Users, path: "/admin/users" },
        { name: "Regional Settings", icon: Settings, path: "/admin/settings" },
      ];
    }

    if (user.role === "super_admin") {
      return [
        { name: "Global Health", icon: Server, path: "/super-admin" },
        { name: "Device Manager", icon: Cpu, path: "/super-admin/devices" },
        { name: "System Config", icon: Settings, path: "/super-admin/config" },
        { name: "Global Access", icon: Users, path: "/super-admin/users" },
      ];
    }

    return baseMenus;
  };

  const menus = getMenus();
  const clearanceLabel = user.role?.replace("_", " ").toUpperCase() || "UNASSIGNED";
  const initials = user.name
    .split(" ")
    .filter(Boolean)
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase() || "U";

  const handleProfileSave = (event: React.FormEvent) => {
    event.preventDefault();
    updateUser({
      name: profileForm.name.trim() || user.name,
      email: profileForm.email.trim() || user.email,
    });
    setIsProfileOpen(false);
  };

  return (
    <>
    <aside className="w-64 h-screen bg-[var(--card)] border-r border-[var(--border)] flex-col hidden md:flex">
      {/* Brand */}
      <div className="h-16 flex items-center justify-center border-b border-[var(--border)]">
        <Logo showText={true} className="scale-[0.8]" />
      </div>

      {/* Navigation */}
      <nav className="flex-1 py-6 px-3 space-y-1 overflow-y-auto">
        <div className="px-3 text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">
          {user.role === 'super_admin' ? 'Global Command' : user.role === 'admin' ? 'Regional Command' : 'Field Operations'}
        </div>
        
        {menus.map((menu, idx) => {
          const isActive = pathname === menu.path || (menu.path !== `/${user.role}` && pathname.startsWith(menu.path));
          return (
            <button
              key={idx}
              onClick={() => router.push(menu.path)}
              className={clsx(
                "w-full flex items-center gap-3 px-3 py-3 rounded-xl text-sm font-medium transition-all duration-200",
                isActive
                  ? "bg-[var(--primary)]/10 text-[var(--primary)] shadow-[inset_0_0_0_1px_rgba(0,123,255,0.25)]"
                  : "text-slate-400 hover:bg-[var(--background)] hover:text-[var(--foreground)]"
              )}
            >
              <menu.icon className={clsx("w-5 h-5", isActive ? "text-[var(--primary)]" : "text-slate-500")} />
              {menu.name}
            </button>
          );
        })}
      </nav>

      {/* Operator Info */}
      <div className="p-4 border-t border-[var(--border)] space-y-4">
        <button
          type="button"
          onClick={() => setIsProfileOpen(true)}
          className="group flex w-full items-center gap-3 rounded-xl border border-[var(--border)] bg-[var(--background)] p-3 text-left transition-all hover:border-[var(--primary)] hover:shadow-[0_0_18px_rgba(0,123,255,0.16)] focus:outline-none focus:ring-2 focus:ring-[var(--primary)]/30"
        >
          <div className="w-10 h-10 rounded-full brand-gradient flex items-center justify-center text-white font-bold text-sm">
            {initials}
          </div>
          <div className="text-left overflow-hidden">
            <p className="text-sm font-semibold text-[var(--foreground)] truncate">{user.name}</p>
            <p className="text-xs text-emerald-400 flex items-center gap-1">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
              Clearance: {clearanceLabel}
            </p>
          </div>
        </button>

        <div className="flex items-center justify-center gap-2 opacity-50 hover:opacity-100 transition-opacity">
           <Logo showText={false} className="scale-50" />
           <span className="text-[9px] text-slate-500 font-bold tracking-widest uppercase">
              Powered by Nexora
           </span>
        </div>
      </div>

    </aside>
    {isProfileOpen && (
      <div className="fixed inset-0 z-[120] flex items-center justify-center p-4">
        <div
          className="absolute inset-0 bg-black/50 backdrop-blur-sm"
          onClick={() => setIsProfileOpen(false)}
        />
        <form
          onSubmit={handleProfileSave}
          className="relative w-full max-w-md overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--card)] shadow-[0_24px_80px_rgba(10,14,26,0.28)]"
        >
          <div className="flex items-center justify-between border-b border-[var(--border)] px-6 py-5">
            <div className="flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl brand-gradient text-white">
                <UserRound className="h-5 w-5" />
              </div>
              <div>
                <h3 className="text-lg font-bold text-[var(--foreground)]">User Profile</h3>
                <p className="text-xs text-[var(--muted)]">View and edit your account details</p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setIsProfileOpen(false)}
              className="rounded-lg p-2 text-[var(--muted)] transition-colors hover:bg-[var(--background)] hover:text-[var(--foreground)]"
              aria-label="Close profile"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          <div className="space-y-5 px-6 py-6">
            <div className="flex items-center gap-4 rounded-xl border border-[var(--border)] bg-[var(--background)] p-4">
              <div className="flex h-14 w-14 items-center justify-center rounded-full brand-gradient text-lg font-black text-white">
                {initials}
              </div>
              <div className="min-w-0">
                <p className="truncate text-sm font-bold text-[var(--foreground)]">{user.name}</p>
                <p className="truncate text-xs text-[var(--muted)]">{user.email}</p>
              </div>
            </div>

            <label className="block space-y-2">
              <span className="text-xs font-bold uppercase tracking-wide text-[var(--muted)]">Full Name</span>
              <input
                type="text"
                value={profileForm.name}
                onChange={(event) => setProfileForm({ ...profileForm, name: event.target.value })}
                className="w-full rounded-xl border border-[var(--border)] bg-[var(--background)] px-4 py-3 text-sm text-[var(--foreground)] outline-none transition-colors focus:border-[var(--primary)]"
              />
            </label>

            <label className="block space-y-2">
              <span className="text-xs font-bold uppercase tracking-wide text-[var(--muted)]">Email Address</span>
              <div className="relative">
                <Mail className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--muted)]" />
                <input
                  type="email"
                  value={profileForm.email}
                  onChange={(event) => setProfileForm({ ...profileForm, email: event.target.value })}
                  className="w-full rounded-xl border border-[var(--border)] bg-[var(--background)] py-3 pl-11 pr-4 text-sm text-[var(--foreground)] outline-none transition-colors focus:border-[var(--primary)]"
                />
              </div>
            </label>

            <div className="grid grid-cols-2 gap-3">
              <div className="rounded-xl border border-[var(--border)] bg-[var(--background)] p-4">
                <p className="text-xs font-bold uppercase tracking-wide text-[var(--muted)]">Role</p>
                <p className="mt-2 text-sm font-bold text-[var(--foreground)]">{clearanceLabel}</p>
              </div>
              <div className="rounded-xl border border-[var(--border)] bg-[var(--background)] p-4">
                <p className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wide text-[var(--muted)]">
                  <ShieldCheck className="h-3.5 w-3.5" />
                  Clearance
                </p>
                <p className="mt-2 text-sm font-bold text-emerald-500">{clearanceLabel}</p>
              </div>
            </div>
          </div>

          <div className="flex justify-end gap-3 border-t border-[var(--border)] bg-[var(--background)] px-6 py-4">
            <button
              type="button"
              onClick={() => setIsProfileOpen(false)}
              className="rounded-xl px-4 py-2 text-sm font-bold text-[var(--muted)] transition-colors hover:text-[var(--foreground)]"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="inline-flex items-center gap-2 rounded-xl brand-gradient px-5 py-2 text-sm font-bold text-white transition-transform active:scale-95"
            >
              <Save className="h-4 w-4" />
              Save Profile
            </button>
          </div>
        </form>
      </div>
    )}
    </>
  );
}
