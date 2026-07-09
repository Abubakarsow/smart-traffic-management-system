"use client";

import React from "react";
import { useRouter } from "next/navigation";
import { Car, Clock, AlertOctagon, TrendingDown } from "lucide-react";
import { AreaChart, Area, ResponsiveContainer } from "recharts";

const data = [
  { time: '08:00', value: 400 },
  { time: '09:00', value: 300 },
  { time: '10:00', value: 550 },
  { time: '11:00', value: 450 },
  { time: '12:00', value: 600 },
  { time: '13:00', value: 700 },
];

export default function KPICards() {
  const router = useRouter();

  const kpis = [
    {
      title: "Active Vehicles",
      value: "42,850",
      change: "+12%",
      trend: "up",
      icon: Car,
      color: "text-[#0ea5e9]",
      bg: "bg-[#0ea5e9]/10",
      borderColor: "border-[#0ea5e9]/20",
      path: "/admin/fleet"
    },
    {
      title: "Avg Travel Time",
      value: "24m",
      change: "-5%",
      trend: "down",
      icon: Clock,
      color: "text-emerald-400",
      bg: "bg-emerald-400/10",
      borderColor: "border-emerald-400/20",
      path: "/operator"
    },
    {
      title: "Active Incidents",
      value: "14",
      change: "+2",
      trend: "up",
      icon: AlertOctagon,
      color: "text-rose-500",
      bg: "bg-rose-500/10",
      borderColor: "border-rose-500/20",
      path: "/operator/incidents"
    },
    {
      title: "CO2 Emissions",
      value: "1.2k t",
      change: "-8%",
      trend: "down",
      icon: TrendingDown,
      color: "text-violet-400",
      bg: "bg-violet-400/10",
      borderColor: "border-violet-400/20",
      path: "/admin/settings"
    }
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
      {kpis.map((kpi, idx) => (
        <div 
          key={idx} 
          onClick={() => router.push(kpi.path)}
          className="bg-[#0f172a] border border-[#1e293b] rounded-2xl p-5 relative overflow-hidden cursor-pointer hover:border-[#0ea5e9]/50 hover:shadow-lg hover:shadow-[#0ea5e9]/10 transition-all group"
        >
          <div className="flex justify-between items-start mb-4">
            <div>
              <p className="text-sm font-medium text-slate-400 group-hover:text-slate-300 transition-colors">{kpi.title}</p>
              <h3 className="text-3xl font-bold text-white mt-1 group-hover:scale-105 origin-left transition-transform">{kpi.value}</h3>
            </div>
            <div className={`p-2 rounded-lg ${kpi.bg} ${kpi.borderColor} border`}>
              <kpi.icon className={`w-5 h-5 ${kpi.color}`} />
            </div>
          </div>
          
          <div className="flex items-center gap-2 text-sm">
            <span className={kpi.trend === 'up' ? 'text-rose-400' : 'text-emerald-400'}>
              {kpi.change}
            </span>
            <span className="text-slate-500">vs last hour</span>
          </div>

          {/* Mini Sparkline Chart */}
          <div className="absolute bottom-0 left-0 right-0 h-12 opacity-30 pointer-events-none">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={data}>
                <defs>
                  <linearGradient id={`gradient-${idx}`} x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor={kpi.trend === 'up' ? '#ef4444' : '#10b981'} stopOpacity={0.8}/>
                    <stop offset="95%" stopColor={kpi.trend === 'up' ? '#ef4444' : '#10b981'} stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <Area 
                  type="monotone" 
                  dataKey="value" 
                  stroke={kpi.trend === 'up' ? '#ef4444' : '#10b981'} 
                  fillOpacity={1} 
                  fill={`url(#gradient-${idx})`} 
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>
      ))}
    </div>
  );
}
