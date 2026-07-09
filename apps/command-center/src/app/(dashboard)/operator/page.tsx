"use client";

import dynamic from "next/dynamic";
import KPICards from "@/components/dashboard/KPICards";
import IncidentFeed from "@/components/dashboard/IncidentFeed";
import { useAuth } from '@/context/AuthContext';
import { useRouter } from 'next/navigation';
import { Users } from 'lucide-react';
import UserManagement from '@/components/dashboard/UserManagement';

const TrafficMap = dynamic(() => import("@/components/dashboard/TrafficMap"), {
  ssr: false,
  loading: () => (
    <div className="w-full h-full bg-[#020617] animate-pulse rounded-2xl border border-white/5 flex items-center justify-center">
      <div className="flex flex-col items-center">
        <div className="w-12 h-12 border-2 border-blue-500/20 border-t-blue-500 rounded-full animate-spin mb-4" />
        <span className="text-blue-400 font-medium tracking-widest uppercase text-xs">Calibrating GIS Engine...</span>
      </div>
    </div>
  ),
});

export default function OperatorDashboard() {
  const { user, hasRole } = useAuth();
  const router = useRouter();
  // Guard: only operators can access this view
  if (!hasRole('operator')) {
    router.push('/login');
    return null;
  }

  return (
    <div className="flex flex-col h-full space-y-6 p-6">
      {/* Header */}
      <header className="flex items-center gap-4 mb-4">
        <Users className="w-6 h-6 text-blue-400" />
        <h2 className="text-2xl font-bold text-white">Operator Dashboard</h2>
      </header>

      {/* KPI Cards */}
      <section>
        <KPICards />
      </section>

      {/* Main Grid: Map and Incident Feed */}
      <section className="flex-1 grid grid-cols-1 lg:grid-cols-3 xl:grid-cols-4 gap-6 min-h-[500px]">
        {/* Map */}
        <div className="lg:col-span-2 xl:col-span-3 h-full rounded-2xl relative shadow-2xl shadow-blue-900/10 border border-white/5 bg-[#0f172a]">
          <TrafficMap />
          {/* Decorative cyber‑punk corners */}
          <div className="absolute top-0 left-0 w-8 h-8 border-t-2 border-l-2 border-blue-500 rounded-tl-2xl z-10 pointer-events-none" />
          <div className="absolute top-0 right-0 w-8 h-8 border-t-2 border-r-2 border-blue-500 rounded-tr-2xl z-10 pointer-events-none" />
          <div className="absolute bottom-0 left-0 w-8 h-8 border-b-2 border-l-2 border-blue-5 rounded-bl-2xl z-10 pointer-events-none" />
          <div className="absolute bottom-0 right-0 w-8 h-8 border-b-2 border-r-2 border-blue-5 rounded-br-2xl z-10 pointer-events-none" />
        </div>
        {/* Incident Feed */}
        <div className="h-full">
          <IncidentFeed />
        </div>
      </section>

      {/* Operator Roster – read‑only */}
      <section>
        <UserManagement isSuperAdmin={false} readOnly={true} />
      </section>
    </div>
  );
}
