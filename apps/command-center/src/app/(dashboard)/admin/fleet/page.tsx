"use client";

import React, { useState } from "react";
import { 
  Satellite, 
  Video, 
  Radio, 
  Battery, 
  BatteryWarning, 
  AlertTriangle, 
  ShieldCheck, 
  Activity, 
  Search,
  Filter,
  MoreVertical,
  MapPin,
  TrendingUp,
  Cpu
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
  Cell
} from "recharts";
import clsx from "clsx";

// Simulated Data
const pingData = [
  { time: '10:00', ping: 12 },
  { time: '10:05', ping: 15 },
  { time: '10:10', ping: 14 },
  { time: '10:15', ping: 22 },
  { time: '10:20', ping: 18 },
  { time: '10:25', ping: 16 },
  { time: '10:30', ping: 12 },
];

const batteryDistribution = [
  { group: '90-100%', value: 145, color: '#10b981' },
  { group: '50-89%', value: 85, color: '#3b82f6' },
  { group: '20-49%', value: 24, color: '#f59e0b' },
  { group: '0-19%', value: 8, color: '#ef4444' },
];

const hardwareInventory = [
  { id: 'DRN-X9-001', type: 'UAV Drone', status: 'In Flight', battery: 85, zone: 'Downtown Sector', ping: '12ms' },
  { id: 'DRN-X9-002', type: 'UAV Drone', status: 'Maintenance', battery: 15, zone: 'Base Station Alpha', ping: 'N/A' },
  { id: 'CCTV-N-404', type: 'Camera Node', status: 'Online', battery: 100, zone: 'Midtown Intersection 4', ping: '8ms' },
  { id: 'CCTV-N-405', type: 'Camera Node', status: 'Online', battery: 100, zone: 'Uptown Bridge', ping: '9ms' },
  { id: 'IOT-S-112', type: 'Traffic Sensor', status: 'Warning', battery: 42, zone: 'Westside Tunnel', ping: '145ms' },
  { id: 'DRN-X9-003', type: 'UAV Drone', status: 'In Flight', battery: 92, zone: 'Eastside Highway', ping: '18ms' },
  { id: 'CCTV-N-406', type: 'Camera Node', status: 'Offline', battery: 0, zone: 'Industrial Park', ping: 'Timeout' },
];

export default function FleetPage() {
  const [searchTerm, setSearchTerm] = useState("");

  const filteredInventory = hardwareInventory.filter(item => 
    item.id.toLowerCase().includes(searchTerm.toLowerCase()) || 
    item.zone.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="space-y-6 animate-in fade-in duration-500 pb-10">
      
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center bg-[#0f172a] p-6 rounded-2xl border border-white/5 shadow-xl relative overflow-hidden">
        <div className="absolute top-0 right-0 w-64 h-64 bg-blue-500/5 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2"></div>
        <div className="relative z-10">
          <h2 className="text-2xl font-bold text-white tracking-wide flex items-center gap-3">
            <Satellite className="w-7 h-7 text-blue-400" />
            Hardware Fleet Manager
          </h2>
          <p className="text-slate-400 text-sm mt-1">Real-time oversight of UAVs, CCTV nodes, and IoT traffic sensors.</p>
        </div>
        <div className="relative z-10 mt-4 md:mt-0 flex gap-3">
          <button className="bg-[#020617] border border-white/10 hover:border-white/20 text-slate-300 px-4 py-2 rounded-xl text-sm font-bold transition-all flex items-center gap-2">
             <Activity className="w-4 h-4 text-emerald-400" /> Run Diagnostics
          </button>
        </div>
      </div>

      {/* KPI Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Metric 1 */}
        <div className="bg-[#0f172a]/80 backdrop-blur-xl p-5 rounded-2xl border border-white/5 flex flex-col justify-between group hover:border-blue-500/30 transition-colors">
          <div className="flex justify-between items-start">
            <div>
              <p className="text-slate-400 text-xs font-bold uppercase tracking-widest">Total Active Assets</p>
              <h3 className="text-3xl font-bold text-white mt-1">262</h3>
            </div>
            <div className="w-10 h-10 rounded-full bg-emerald-500/10 flex items-center justify-center border border-emerald-500/20">
              <ShieldCheck className="w-5 h-5 text-emerald-400" />
            </div>
          </div>
          <div className="mt-4 flex items-center gap-2 text-xs font-bold">
            <span className="text-emerald-400 flex items-center gap-1"><TrendingUp className="w-4 h-4"/> 98.4%</span>
            <span className="text-slate-500">fleet uptime</span>
          </div>
        </div>

        {/* Metric 2 */}
        <div className="bg-[#0f172a]/80 backdrop-blur-xl p-5 rounded-2xl border border-white/5 flex flex-col justify-between group hover:border-blue-500/30 transition-colors">
          <div className="flex justify-between items-start">
            <div>
              <p className="text-slate-400 text-xs font-bold uppercase tracking-widest">UAV Drone Fleet</p>
              <h3 className="text-3xl font-bold text-white mt-1">45</h3>
            </div>
            <div className="w-10 h-10 rounded-full bg-blue-500/10 flex items-center justify-center border border-blue-500/20">
              <Satellite className="w-5 h-5 text-blue-400" />
            </div>
          </div>
          <div className="mt-4 flex items-center gap-2 text-xs font-bold">
            <span className="text-blue-400 flex items-center gap-1"><Activity className="w-4 h-4"/> 38</span>
            <span className="text-slate-500">currently in flight</span>
          </div>
        </div>

        {/* Metric 3 */}
        <div className="bg-[#0f172a]/80 backdrop-blur-xl p-5 rounded-2xl border border-white/5 flex flex-col justify-between group hover:border-blue-500/30 transition-colors">
          <div className="flex justify-between items-start">
            <div>
              <p className="text-slate-400 text-xs font-bold uppercase tracking-widest">CCTV Camera Nodes</p>
              <h3 className="text-3xl font-bold text-white mt-1">184</h3>
            </div>
            <div className="w-10 h-10 rounded-full bg-purple-500/10 flex items-center justify-center border border-purple-500/20">
              <Video className="w-5 h-5 text-purple-400" />
            </div>
          </div>
          <div className="mt-4 flex items-center gap-2 text-xs font-bold">
            <span className="text-emerald-400 flex items-center gap-1"><ShieldCheck className="w-4 h-4"/> 181</span>
            <span className="text-slate-500">online & recording</span>
          </div>
        </div>

        {/* Metric 4 */}
        <div className="bg-[#0f172a]/80 backdrop-blur-xl p-5 rounded-2xl border border-white/5 flex flex-col justify-between group hover:border-blue-500/30 transition-colors relative overflow-hidden">
          <div className="absolute top-0 right-0 w-32 h-32 bg-amber-500/5 rounded-full blur-2xl -translate-y-1/2 translate-x-1/2 pointer-events-none"></div>
          <div className="flex justify-between items-start relative z-10">
            <div>
              <p className="text-slate-400 text-xs font-bold uppercase tracking-widest">Maintenance Queue</p>
              <h3 className="text-3xl font-bold text-white mt-1">12</h3>
            </div>
            <div className="w-10 h-10 rounded-full bg-amber-500/10 flex items-center justify-center border border-amber-500/20">
              <AlertTriangle className="w-5 h-5 text-amber-400" />
            </div>
          </div>
          <div className="mt-4 flex items-center gap-2 text-xs font-bold relative z-10">
            <span className="text-amber-400 flex items-center gap-1"><BatteryWarning className="w-4 h-4"/> 8</span>
            <span className="text-slate-500">require battery swap</span>
          </div>
        </div>
      </div>

      {/* Analytics Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* Battery Distribution */}
        <div className="bg-[#0f172a] p-6 rounded-2xl border border-white/5 shadow-xl">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-sm font-bold text-white flex items-center gap-2">
              <Battery className="w-5 h-5 text-emerald-400" /> Fleet Power Reserves
            </h3>
          </div>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={batteryDistribution} layout="vertical" margin={{ top: 0, right: 30, left: 20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" horizontal={false} />
                <XAxis type="number" stroke="#475569" fontSize={12} tickLine={false} axisLine={false} />
                <YAxis dataKey="group" type="category" stroke="#slate-300" fontSize={12} tickLine={false} axisLine={false} width={80} />
                <Tooltip 
                  cursor={{ fill: '#1e293b', opacity: 0.4 }}
                  contentStyle={{ backgroundColor: '#020617', borderColor: '#1e293b', color: '#fff', borderRadius: '8px' }}
                />
                <Bar dataKey="value" radius={[0, 4, 4, 0]} barSize={24}>
                  {batteryDistribution.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Network Latency */}
        <div className="bg-[#0f172a] p-6 rounded-2xl border border-white/5 shadow-xl">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-sm font-bold text-white flex items-center gap-2">
              <Radio className="w-5 h-5 text-indigo-400" /> Global Telemetry Latency
            </h3>
            <span className="text-xs text-slate-500 font-mono tracking-widest bg-[#020617] px-2 py-1 rounded">AVG: 15ms</span>
          </div>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={pingData} margin={{ top: 0, right: 0, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorPing" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#818cf8" stopOpacity={0.4}/>
                    <stop offset="95%" stopColor="#818cf8" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" vertical={false} />
                <XAxis dataKey="time" stroke="#475569" fontSize={12} tickLine={false} axisLine={false} />
                <YAxis stroke="#475569" fontSize={12} tickLine={false} axisLine={false} tickFormatter={(val) => `${val}ms`} />
                <Tooltip 
                  contentStyle={{ backgroundColor: '#020617', borderColor: '#1e293b', color: '#fff', borderRadius: '8px' }}
                  itemStyle={{ color: '#818cf8', fontWeight: 'bold' }}
                />
                <Area type="monotone" dataKey="ping" stroke="#818cf8" strokeWidth={3} fillOpacity={1} fill="url(#colorPing)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

      </div>

      {/* Hardware Inventory Grid */}
      <div className="bg-[#0f172a] rounded-2xl border border-white/5 shadow-2xl overflow-hidden">
        <div className="p-5 border-b border-white/5 bg-[#020617]/50 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <Cpu className="w-5 h-5 text-indigo-400" />
            <h3 className="font-bold text-white">Hardware Asset Directory</h3>
          </div>
          
          <div className="flex items-center gap-3 w-full md:w-auto">
            <div className="relative w-full md:w-64">
              <Search className="w-4 h-4 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
              <input 
                type="text" 
                placeholder="Search ID or Zone..." 
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full bg-[#020617] border border-white/10 rounded-lg pl-9 pr-4 py-2 text-sm text-white placeholder:text-slate-600 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition-all outline-none"
              />
            </div>
            <button className="p-2 bg-[#020617] border border-white/10 rounded-lg text-slate-400 hover:text-white hover:border-white/20 transition-all">
               <Filter className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-[#020617]/80 text-slate-400 text-xs uppercase tracking-widest border-b border-white/5">
                <th className="px-6 py-4 font-bold">Asset Identifier</th>
                <th className="px-6 py-4 font-bold">Type</th>
                <th className="px-6 py-4 font-bold">Assigned Zone</th>
                <th className="px-6 py-4 font-bold">Status</th>
                <th className="px-6 py-4 font-bold">Power</th>
                <th className="px-6 py-4 font-bold">Latency</th>
                <th className="px-6 py-4 font-bold text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {filteredInventory.map((item) => (
                <tr key={item.id} className="hover:bg-white/[0.02] transition-colors group">
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-slate-800 to-slate-900 border border-white/10 flex items-center justify-center shadow-inner">
                        {item.type.includes('Drone') ? <Satellite className="w-4 h-4 text-blue-400" /> : 
                         item.type.includes('Camera') ? <Video className="w-4 h-4 text-purple-400" /> : 
                         <Radio className="w-4 h-4 text-emerald-400" />}
                      </div>
                      <span className="font-mono text-sm font-bold text-white group-hover:text-indigo-300 transition-colors">{item.id}</span>
                    </div>
                  </td>
                  <td className="px-6 py-4 text-sm text-slate-300">{item.type}</td>
                  <td className="px-6 py-4 text-sm text-slate-400 flex items-center gap-1.5">
                     <MapPin className="w-3 h-3 text-slate-500" /> {item.zone}
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-2">
                      <span className={clsx(
                        "w-2 h-2 rounded-full",
                        item.status === 'In Flight' || item.status === 'Online' ? "bg-emerald-500 shadow-[0_0_8px_#10b981]" : 
                        item.status === 'Maintenance' || item.status === 'Warning' ? "bg-amber-500 shadow-[0_0_8px_#f59e0b]" : 
                        "bg-rose-500 shadow-[0_0_8px_#ef4444]"
                      )}></span>
                      <span className="text-xs font-bold text-slate-300">{item.status}</span>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                     <div className="flex items-center gap-2">
                        <div className="w-16 h-1.5 bg-[#020617] rounded-full overflow-hidden border border-white/5">
                           <div 
                              className={clsx(
                                 "h-full rounded-full",
                                 item.battery > 50 ? "bg-emerald-500" : item.battery > 20 ? "bg-amber-500" : "bg-rose-500"
                              )}
                              style={{ width: `${item.battery}%` }}
                           ></div>
                        </div>
                        <span className="text-xs font-mono text-slate-400">{item.battery}%</span>
                     </div>
                  </td>
                  <td className="px-6 py-4 text-xs font-mono text-slate-400">
                     {item.ping}
                  </td>
                  <td className="px-6 py-4 text-right">
                    <button className="p-2 text-slate-500 hover:text-white hover:bg-white/10 rounded-lg transition-colors">
                      <MoreVertical className="w-4 h-4" />
                    </button>
                  </td>
                </tr>
              ))}
              {filteredInventory.length === 0 && (
                <tr>
                   <td colSpan={7} className="px-6 py-12 text-center text-slate-500 text-sm">
                      No hardware assets found matching your search.
                   </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

    </div>
  );
}
