"use client";

import React, { useState } from "react";
import { Globe, Building2, Users, ShieldCheck, Plus, Search, MoreVertical, MapPin } from "lucide-react";
import clsx from "clsx";

const mockTenants = [
  {
    id: "tnt-001",
    name: "New York City DOT",
    city: "New York",
    region: "Northeast",
    users: 420,
    nodes: 1250,
    status: "active",
    plan: "National Enterprise",
  },
  {
    id: "tnt-002",
    name: "Los Angeles MTA",
    city: "Los Angeles",
    region: "Pacific",
    users: 280,
    nodes: 840,
    status: "active",
    plan: "Regional Enterprise",
  },
  {
    id: "tnt-003",
    name: "Chicago DOT",
    city: "Chicago",
    region: "Midwest",
    users: 150,
    nodes: 560,
    status: "maintenance",
    plan: "Standard",
  },
  {
    id: "tnt-004",
    name: "Miami Smart City",
    city: "Miami",
    region: "Southeast",
    users: 95,
    nodes: 310,
    status: "active",
    plan: "Regional Enterprise",
  },
];

export default function TenantManagementPage() {
  const [searchTerm, setSearchTerm] = useState("");

  return (
    <div className="p-6 space-y-8 max-w-[1400px] mx-auto">
      <header className="flex justify-between items-end">
        <div>
          <h2 className="text-3xl font-bold text-white flex items-center gap-3">
            <Globe className="w-8 h-8 text-cyan-500" />
            Global Tenant Management
          </h2>
          <p className="text-slate-400">Orchestrate multi-city infrastructure and municipal deployments</p>
        </div>
        
        <button className="flex items-center gap-2 px-5 py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-xl shadow-lg shadow-blue-600/20 transition-all">
          <Plus className="w-5 h-5" />
          Provision New City
        </button>
      </header>

      {/* Stats Overview */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
         <StatCard icon={Building2} label="Active Cities" value="14" color="text-blue-500" />
         <StatCard icon={Users} label="Total Operators" value="2,840" color="text-purple-500" />
         <StatCard icon={ShieldCheck} label="System Compliance" value="ISO 27001" color="text-emerald-500" />
      </div>

      {/* Search & Filters */}
      <div className="flex gap-4 items-center bg-[#0f172a] p-4 rounded-2xl border border-white/5">
         <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
            <input 
              type="text" 
              placeholder="Search by city, region or department..." 
              className="w-full bg-black/20 border border-white/10 rounded-xl py-2 pl-10 pr-4 text-sm text-white focus:outline-none focus:border-blue-500 transition-all"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
         </div>
         <div className="flex gap-2">
            <FilterButton label="All Regions" active />
            <FilterButton label="Maintenance" />
         </div>
      </div>

      {/* Tenants Table */}
      <div className="bg-[#0f172a] border border-white/5 rounded-2xl overflow-hidden shadow-2xl">
         <table className="w-full text-left border-collapse">
            <thead>
               <tr className="bg-black/20 border-b border-white/10 text-slate-500 text-[10px] uppercase tracking-widest font-bold">
                  <th className="px-6 py-4">Department / Entity</th>
                  <th className="px-6 py-4">Location</th>
                  <th className="px-6 py-4">Users</th>
                  <th className="px-6 py-4">Infrastructure Nodes</th>
                  <th className="px-6 py-4">Service Status</th>
                  <th className="px-6 py-4">Plan</th>
                  <th className="px-6 py-4"></th>
               </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
               {mockTenants.map((tenant) => (
                  <tr key={tenant.id} className="hover:bg-white/[0.02] transition-colors group">
                     <td className="px-6 py-5">
                        <div className="flex items-center gap-3">
                           <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-lg flex items-center justify-center text-white font-bold">
                              {tenant.name.substring(0, 1)}
                           </div>
                           <div>
                              <p className="text-sm font-bold text-white">{tenant.name}</p>
                              <p className="text-[10px] text-slate-500 uppercase font-mono">{tenant.id}</p>
                           </div>
                        </div>
                     </td>
                     <td className="px-6 py-5">
                        <div className="flex items-center gap-2 text-slate-300">
                           <MapPin className="w-3.5 h-3.5 text-slate-500" />
                           <span className="text-sm">{tenant.city}, {tenant.region}</span>
                        </div>
                     </td>
                     <td className="px-6 py-5 text-sm text-white font-medium">{tenant.users}</td>
                     <td className="px-6 py-5 text-sm text-blue-400 font-bold">{tenant.nodes}</td>
                     <td className="px-6 py-5">
                        <span className={clsx(
                           "text-[10px] font-bold px-2 py-1 rounded-md uppercase tracking-wider",
                           tenant.status === 'active' ? "bg-emerald-500/10 text-emerald-500" : "bg-amber-500/10 text-amber-500"
                        )}>
                           {tenant.status}
                        </span>
                     </td>
                     <td className="px-6 py-5">
                        <span className="text-xs text-slate-400">{tenant.plan}</span>
                     </td>
                     <td className="px-6 py-5 text-right">
                        <button className="p-2 text-slate-500 hover:text-white transition-colors">
                           <MoreVertical className="w-5 h-5" />
                        </button>
                     </td>
                  </tr>
               ))}
            </tbody>
         </table>
      </div>
    </div>
  );
}

function StatCard({ icon: Icon, label, value, color }: any) {
   return (
      <div className="bg-[#0f172a] border border-white/5 p-6 rounded-2xl shadow-xl">
         <div className="flex justify-between items-start">
            <div>
               <p className="text-slate-500 text-xs font-bold uppercase tracking-widest mb-1">{label}</p>
               <h4 className="text-3xl font-bold text-white">{value}</h4>
            </div>
            <div className={clsx("p-3 rounded-xl bg-white/5", color)}>
               <Icon className="w-6 h-6" />
            </div>
         </div>
      </div>
   );
}

function FilterButton({ label, active }: any) {
   return (
      <button className={clsx(
         "px-4 py-1.5 rounded-lg text-xs font-bold transition-all",
         active ? "bg-blue-600 text-white shadow-lg shadow-blue-600/20" : "bg-black/20 text-slate-400 hover:text-white border border-white/5"
      )}>
         {label}
      </button>
   );
}
