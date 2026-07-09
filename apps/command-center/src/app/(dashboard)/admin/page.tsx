"use client";

import React, { useState } from "react";
import { 
  BarChart2, 
  TrendingUp, 
  AlertTriangle, 
  Clock, 
  Activity, 
  ArrowRight,
  TrendingDown,
  Layers
} from "lucide-react";
import { 
  AreaChart, 
  Area, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell
} from "recharts";

// Simulated Data
const flowData = [
  { time: '00:00', flow: 1200 },
  { time: '04:00', flow: 800 },
  { time: '08:00', flow: 4500 },
  { time: '12:00', flow: 3200 },
  { time: '16:00', flow: 5100 },
  { time: '20:00', flow: 2900 },
  { time: '23:59', flow: 1500 },
];

const congestionData = [
  { sector: 'Downtown', index: 85 },
  { sector: 'Uptown', index: 45 },
  { sector: 'Midtown', index: 65 },
  { sector: 'Westside', index: 30 },
  { sector: 'Eastside', index: 75 },
];

const incidentData = [
  { name: 'Accidents', value: 12, color: '#ef4444' }, // Red-500
  { name: 'Weather', value: 4, color: '#0ea5e9' }, // Sky-500
  { name: 'Construction', value: 8, color: '#f59e0b' }, // Amber-500
  { name: 'Congestion', value: 25, color: '#8b5cf6' }, // Violet-500
];

export default function AdminAnalyticsDashboard() {
  const [timeRange, setTimeRange] = useState("24h");

  return (
    <div className="space-y-6">
      
      {/* Header */}
      <div className="flex justify-between items-center bg-[#0f172a] p-6 rounded-2xl border border-white/5">
        <div>
          <h2 className="text-2xl font-bold text-white tracking-wide flex items-center gap-2">
            <BarChart2 className="w-6 h-6 text-indigo-400" />
            Regional Analytics
          </h2>
          <p className="text-slate-400 text-sm mt-1">Real-time system telemetry and historical data insights.</p>
        </div>
        <div className="flex items-center gap-2 bg-[#020617] p-1 rounded-lg border border-white/5">
          {["1h", "24h", "7d", "30d"].map(range => (
            <button 
              key={range}
              onClick={() => setTimeRange(range)}
              className={`px-4 py-1.5 rounded-md text-xs font-bold uppercase tracking-wider transition-all ${
                timeRange === range 
                  ? "bg-indigo-500/20 text-indigo-400 shadow-[0_0_10px_rgba(99,102,241,0.2)]" 
                  : "text-slate-500 hover:text-white"
              }`}
            >
              {range}
            </button>
          ))}
        </div>
      </div>

      {/* KPI Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        
        {/* Metric 1 */}
        <div className="bg-[#0f172a] p-5 rounded-2xl border border-white/5 flex flex-col justify-between">
          <div className="flex justify-between items-start">
            <div>
              <p className="text-slate-400 text-xs font-bold uppercase tracking-widest">Total Flow</p>
              <h3 className="text-3xl font-bold text-white mt-1">1.2M</h3>
            </div>
            <div className="w-10 h-10 rounded-full bg-blue-500/10 flex items-center justify-center">
              <Activity className="w-5 h-5 text-blue-400" />
            </div>
          </div>
          <div className="mt-4 flex items-center gap-2 text-xs font-bold">
            <span className="text-emerald-400 flex items-center gap-1"><TrendingUp className="w-4 h-4"/> +14.2%</span>
            <span className="text-slate-500">vs last 24h</span>
          </div>
        </div>

        {/* Metric 2 */}
        <div className="bg-[#0f172a] p-5 rounded-2xl border border-white/5 flex flex-col justify-between">
          <div className="flex justify-between items-start">
            <div>
              <p className="text-slate-400 text-xs font-bold uppercase tracking-widest">Active Anomalies</p>
              <h3 className="text-3xl font-bold text-white mt-1">49</h3>
            </div>
            <div className="w-10 h-10 rounded-full bg-rose-500/10 flex items-center justify-center">
              <AlertTriangle className="w-5 h-5 text-rose-400" />
            </div>
          </div>
          <div className="mt-4 flex items-center gap-2 text-xs font-bold">
            <span className="text-rose-400 flex items-center gap-1"><TrendingUp className="w-4 h-4"/> +2</span>
            <span className="text-slate-500">in current block</span>
          </div>
        </div>

        {/* Metric 3 */}
        <div className="bg-[#0f172a] p-5 rounded-2xl border border-white/5 flex flex-col justify-between">
          <div className="flex justify-between items-start">
            <div>
              <p className="text-slate-400 text-xs font-bold uppercase tracking-widest">Avg Delay</p>
              <h3 className="text-3xl font-bold text-white mt-1">1.4m</h3>
            </div>
            <div className="w-10 h-10 rounded-full bg-amber-500/10 flex items-center justify-center">
              <Clock className="w-5 h-5 text-amber-400" />
            </div>
          </div>
          <div className="mt-4 flex items-center gap-2 text-xs font-bold">
            <span className="text-emerald-400 flex items-center gap-1"><TrendingDown className="w-4 h-4"/> -12s</span>
            <span className="text-slate-500">vs optimal</span>
          </div>
        </div>

        {/* Metric 4 */}
        <div className="bg-[#0f172a] p-5 rounded-2xl border border-white/5 flex flex-col justify-between">
          <div className="flex justify-between items-start">
            <div>
              <p className="text-slate-400 text-xs font-bold uppercase tracking-widest">AI Accuracy</p>
              <h3 className="text-3xl font-bold text-white mt-1">98.2%</h3>
            </div>
            <div className="w-10 h-10 rounded-full bg-emerald-500/10 flex items-center justify-center">
              <Layers className="w-5 h-5 text-emerald-400" />
            </div>
          </div>
          <div className="mt-4 flex items-center gap-2 text-xs font-bold">
            <span className="text-emerald-400 flex items-center gap-1"><TrendingUp className="w-4 h-4"/> +0.4%</span>
            <span className="text-slate-500">confidence interval</span>
          </div>
        </div>
      </div>

      {/* Main Charts Area */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Flow Timeline */}
        <div className="bg-[#0f172a] p-5 rounded-2xl border border-white/5 lg:col-span-2">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-sm font-bold text-white flex items-center gap-2">
              <Activity className="w-4 h-4 text-indigo-400" /> Vehicle Throughput
            </h3>
            <span className="text-xs text-slate-500 font-mono tracking-widest">REALTIME</span>
          </div>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={flowData} margin={{ top: 0, right: 0, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorFlow" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#6366f1" stopOpacity={0.4}/>
                    <stop offset="95%" stopColor="#6366f1" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" vertical={false} />
                <XAxis dataKey="time" stroke="#475569" fontSize={12} tickLine={false} axisLine={false} />
                <YAxis stroke="#475569" fontSize={12} tickLine={false} axisLine={false} tickFormatter={(val) => `${val/1000}k`} />
                <Tooltip 
                  contentStyle={{ backgroundColor: '#020617', borderColor: '#1e293b', color: '#fff', borderRadius: '8px' }}
                  itemStyle={{ color: '#818cf8', fontWeight: 'bold' }}
                />
                <Area type="monotone" dataKey="flow" stroke="#6366f1" strokeWidth={3} fillOpacity={1} fill="url(#colorFlow)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Incident Distribution */}
        <div className="bg-[#0f172a] p-5 rounded-2xl border border-white/5">
          <h3 className="text-sm font-bold text-white flex items-center gap-2 mb-6">
            <AlertTriangle className="w-4 h-4 text-rose-400" /> Anomaly Breakdown
          </h3>
          <div className="h-48 w-full relative">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={incidentData}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={80}
                  paddingAngle={5}
                  dataKey="value"
                  stroke="none"
                >
                  {incidentData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip 
                  contentStyle={{ backgroundColor: '#020617', borderColor: '#1e293b', color: '#fff', borderRadius: '8px' }}
                  itemStyle={{ fontWeight: 'bold' }}
                />
              </PieChart>
            </ResponsiveContainer>
            {/* Center text for donut */}
            <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
              <span className="text-2xl font-bold text-white">49</span>
              <span className="text-[10px] text-slate-500 uppercase tracking-widest font-bold">Total</span>
            </div>
          </div>
          
          <div className="mt-6 grid grid-cols-2 gap-3">
            {incidentData.map((incident, i) => (
              <div key={i} className="flex items-center justify-between text-xs font-bold">
                <div className="flex items-center gap-2">
                  <div className="w-2.5 h-2.5 rounded-sm" style={{ backgroundColor: incident.color }}></div>
                  <span className="text-slate-300">{incident.name}</span>
                </div>
                <span className="text-white">{incident.value}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Congestion Heatmap (Bar Chart) */}
        <div className="bg-[#0f172a] p-5 rounded-2xl border border-white/5 lg:col-span-3">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-sm font-bold text-white flex items-center gap-2">
              <TrendingUp className="w-4 h-4 text-emerald-400" /> Congestion Heat Index
            </h3>
          </div>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={congestionData} margin={{ top: 0, right: 0, left: -20, bottom: 0 }} barSize={32}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" vertical={false} />
                <XAxis dataKey="sector" stroke="#475569" fontSize={12} tickLine={false} axisLine={false} />
                <YAxis stroke="#475569" fontSize={12} tickLine={false} axisLine={false} />
                <Tooltip 
                  cursor={{ fill: '#1e293b', opacity: 0.4 }}
                  contentStyle={{ backgroundColor: '#020617', borderColor: '#1e293b', color: '#fff', borderRadius: '8px' }}
                  itemStyle={{ color: '#10b981', fontWeight: 'bold' }}
                />
                <Bar dataKey="index" fill="#10b981" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

      </div>
    </div>
  );
}
