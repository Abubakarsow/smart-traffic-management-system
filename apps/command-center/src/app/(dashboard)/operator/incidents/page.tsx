"use client";

import React, { useState, useEffect } from "react";
import { useSocket } from "@/context/SocketContext";
import { 
  AlertTriangle, 
  CheckCircle, 
  Clock, 
  Search, 
  Activity, 
  Zap, 
  ShieldAlert, 
  Eye,
  Check,
  CheckSquare,
  Volume2
} from "lucide-react";

interface Incident {
  id: string;
  type: string;
  location: string;
  time: string;
  severity: "low" | "medium" | "high" | "critical";
  aiConfidence: number;
  status: "unverified" | "active" | "resolved";
}

export default function IncidentsPage() {
  const { socket, isConnected } = useSocket();
  const [incidents, setIncidents] = useState<Incident[]>([]);
  const [filter, setFilter] = useState<"all" | "unverified" | "active" | "resolved">("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [notification, setNotification] = useState<string | null>(null);
  const [loadingIds, setLoadingIds] = useState<Record<string, boolean>>({});

  // Trigger Toast Notification
  const triggerNotification = (message: string) => {
    setNotification(message);
    setTimeout(() => {
      setNotification(null);
    }, 4000);
  };

  // Fetch initial incidents
  const fetchIncidents = async () => {
    try {
      const res = await fetch("http://localhost:3100/incidents");
      if (res.ok) {
        const data = await res.json();
        setIncidents(data);
      } else {
        throw new Error("HTTP error");
      }
    } catch (err) {
      console.warn("⚠️ Incident Manager offline, loading local fallback data...");
      setIncidents([
        {
          id: "inc-001",
          type: "Severe Collision",
          location: "Times Square (42nd & Broadway)",
          time: new Date(Date.now() - 180000).toISOString(), // 3 mins ago
          severity: "critical",
          aiConfidence: 98,
          status: "unverified"
        },
        {
          id: "inc-002",
          type: "Congestion Alert",
          location: "Grand Central (42nd & Park)",
          time: new Date(Date.now() - 900000).toISOString(), // 15 mins ago
          severity: "high",
          aiConfidence: 100,
          status: "active"
        },
        {
          id: "inc-003",
          type: "Roadwork Alert",
          location: "Central Park South (59th & 5th)",
          time: new Date(Date.now() - 3600000).toISOString(), // 1 hour ago
          severity: "medium",
          aiConfidence: 85,
          status: "resolved"
        }
      ]);
    }
  };

  useEffect(() => {
    fetchIncidents();
  }, []);

  // Listen to live incident-alerts via Socket
  useEffect(() => {
    if (!socket) return;

    socket.on("incident-alerts", (newAlert: any) => {
      console.log("Live incident alert received:", newAlert);
      triggerNotification(`🚨 LIVE UPDATE: ${newAlert.type} in ${newAlert.location} is now ${newAlert.status.toUpperCase()}`);

      setIncidents((prev) => {
        const index = prev.findIndex((item) => item.id === newAlert.id);
        if (index > -1) {
          const updated = [...prev];
          updated[index] = {
            ...updated[index],
            status: newAlert.status,
            severity: newAlert.severity || updated[index].severity,
            time: newAlert.time || updated[index].time
          };
          return updated;
        } else {
          return [
            {
              id: newAlert.id,
              type: newAlert.type,
              location: newAlert.location,
              time: newAlert.time || new Date().toISOString(),
              severity: newAlert.severity || "medium",
              aiConfidence: newAlert.aiConfidence || 90,
              status: newAlert.status || "unverified"
            },
            ...prev
          ];
        }
      });
    });

    return () => {
      socket.off("incident-alerts");
    };
  }, [socket]);

  // Simulated live event loop if backend offline
  useEffect(() => {
    const interval = setInterval(() => {
      if (isConnected) return; // Skip simulation if server connected

      // 10% chance to generate mock incident
      if (Math.random() > 0.15) return;

      const locations = [
        "Times Square (42nd & Broadway)",
        "Grand Central (42nd & Park)",
        "Central Park South (59th & 5th)"
      ];
      const types = ["Severe Collision", "Congestion Alert", "Roadwork Alert"];
      const severities = ["low", "medium", "high", "critical"] as const;

      const randomIncident: Incident = {
        id: `inc-sim-${Math.floor(1000 + Math.random() * 9000)}`,
        type: types[Math.floor(Math.random() * types.length)],
        location: locations[Math.floor(Math.random() * locations.length)],
        time: new Date().toISOString(),
        severity: severities[Math.floor(Math.random() * severities.length)],
        aiConfidence: Math.floor(80 + Math.random() * 20),
        status: "unverified"
      };

      setIncidents((prev) => [randomIncident, ...prev]);
      triggerNotification(`⚠️ AI Edge Alert: Detected ${randomIncident.type} at ${randomIncident.location}`);
    }, 15000);

    return () => clearInterval(interval);
  }, [isConnected]);

  // REST calls to verify and resolve
  const handleVerify = async (id: string) => {
    setLoadingIds(prev => ({ ...prev, [id]: true }));
    try {
      const res = await fetch(`http://localhost:3100/incidents/${id}/verify`, {
        method: "POST"
      });
      if (res.ok) {
        const data = await res.json();
        setIncidents(prev => prev.map(inc => inc.id === id ? { ...inc, status: "active" } : inc));
        triggerNotification(`✅ Incident ${id} verified and dispatch teams alerted.`);
      }
    } catch (err) {
      console.warn("⚠️ API offline, performing mock verification...");
      setIncidents(prev => prev.map(inc => inc.id === id ? { ...inc, status: "active" } : inc));
      triggerNotification(`✅ [MOCK] Incident ${id} verified and active.`);
    } finally {
      setLoadingIds(prev => ({ ...prev, [id]: false }));
    }
  };

  const handleResolve = async (id: string) => {
    setLoadingIds(prev => ({ ...prev, [id]: true }));
    try {
      const res = await fetch(`http://localhost:3100/incidents/${id}/resolve`, {
        method: "POST"
      });
      if (res.ok) {
        setIncidents(prev => prev.map(inc => inc.id === id ? { ...inc, status: "resolved" } : inc));
        triggerNotification(`🏁 Incident ${id} resolved. Traffic flow normalized.`);
      }
    } catch (err) {
      console.warn("⚠️ API offline, performing mock resolution...");
      setIncidents(prev => prev.map(inc => inc.id === id ? { ...inc, status: "resolved" } : inc));
      triggerNotification(`🏁 [MOCK] Incident ${id} marked as resolved.`);
    } finally {
      setLoadingIds(prev => ({ ...prev, [id]: false }));
    }
  };

  const triggerGreenWave = (location: string) => {
    triggerNotification(`🟢 SIGNAL PREEMPTION: Emergency Green Wave routed for emergency vehicles to ${location}`);
  };

  // Filter & Search Logic
  const filteredIncidents = incidents.filter(inc => {
    const matchesFilter = filter === "all" || inc.status === filter;
    const matchesSearch = inc.location.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          inc.type.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          inc.id.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesFilter && matchesSearch;
  });

  // KPI Calculations
  const totalAlerts = incidents.length;
  const unverifiedCount = incidents.filter(i => i.status === "unverified").length;
  const activeCount = incidents.filter(i => i.status === "active").length;
  const resolvedCount = incidents.filter(i => i.status === "resolved").length;

  return (
    <div className="p-8 bg-[#020617] min-h-screen text-slate-100 relative font-sans">
      
      {/* Toast Notification Banner */}
      {notification && (
        <div className="fixed top-8 right-8 z-50 flex items-center gap-3 px-6 py-4 rounded-2xl bg-slate-900/90 border border-blue-500/30 text-blue-400 font-bold backdrop-blur-2xl shadow-[0_0_40px_rgba(59,130,246,0.25)] animate-in slide-in-from-top-10 duration-300">
          <Volume2 className="w-5 h-5 animate-bounce" />
          <span>{notification}</span>
        </div>
      )}

      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-10">
        <div>
          <h1 className="text-3xl font-black text-white tracking-tight flex items-center gap-3">
            <ShieldAlert className="w-8 h-8 text-rose-500" />
            Incident Dispatch Control
          </h1>
          <p className="text-slate-400 text-sm mt-1">Centralized AI surveillance verification and response console.</p>
        </div>
        <div className="flex items-center gap-3">
          <span className="flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-slate-900 border border-slate-800 text-xs font-semibold">
            <span className={`w-2.5 h-2.5 rounded-full ${isConnected ? "bg-green-500 animate-pulse" : "bg-orange-500"}`}></span>
            {isConnected ? "Real-time Link Active" : "Standalone Fallback Mode"}
          </span>
        </div>
      </div>

      {/* Metrics Grid */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-5 mb-8">
        {[
          { title: "Total Reports", value: totalAlerts, color: "text-slate-400", bg: "bg-slate-900/50" },
          { title: "Unverified Alerts", value: unverifiedCount, color: "text-amber-400", bg: "bg-amber-400/5 border-amber-500/10", pulse: true },
          { title: "Verified Active", value: activeCount, color: "text-rose-500", bg: "bg-rose-500/5 border-rose-500/10" },
          { title: "Resolved Clean", value: resolvedCount, color: "text-emerald-400", bg: "bg-emerald-400/5 border-emerald-400/10" }
        ].map((m, idx) => (
          <div key={idx} className={`p-5 rounded-2xl border border-slate-800/80 backdrop-blur-md ${m.bg} flex flex-col relative overflow-hidden group`}>
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">{m.title}</span>
            <div className="flex items-baseline gap-2 mt-3">
              <span className={`text-4xl font-extrabold tracking-tight ${m.color}`}>{m.value}</span>
              {m.pulse && m.value > 0 && (
                <span className="relative flex h-3 w-3">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-amber-400 opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-3 w-3 bg-amber-500"></span>
                </span>
              )}
            </div>
          </div>
        ))}
      </div>

      {/* Filters & Actions Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6 pb-6 border-b border-slate-800/80">
        {/* Filter Buttons */}
        <div className="flex items-center gap-2 overflow-x-auto pb-1 md:pb-0">
          {(["all", "unverified", "active", "resolved"] as const).map((opt) => (
            <button
              key={opt}
              onClick={() => setFilter(opt)}
              className={`px-5 py-2.5 rounded-full text-xs font-bold capitalize transition-all select-none border whitespace-nowrap ${
                filter === opt
                  ? "bg-blue-600 border-blue-500 text-white shadow-lg shadow-blue-500/20"
                  : "bg-slate-900/60 border-slate-800 text-slate-400 hover:text-white"
              }`}
            >
              {opt === "all" ? "All Feeds" : `${opt} alerts`}
            </button>
          ))}
        </div>

        {/* Search */}
        <div className="relative max-w-md w-full">
          <Search className="w-4 h-4 text-slate-500 absolute left-4 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search by location, alert type..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-[#090d16] border border-slate-800 rounded-full pl-11 pr-5 py-3 text-sm placeholder-slate-500 focus:outline-none focus:border-blue-500/50 focus:shadow-md transition-all text-white"
          />
        </div>
      </div>

      {/* Incident List */}
      {filteredIncidents.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-20 text-slate-500 border border-dashed border-slate-800 rounded-3xl bg-slate-900/10">
          <Activity className="w-12 h-12 mb-4 text-slate-700 animate-pulse" />
          <p className="text-lg font-medium text-slate-400">No Incidents Found</p>
          <p className="text-sm mt-1">Surveillance streams report nominal conditions.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {filteredIncidents.map((inc) => {
            const isUnverified = inc.status === "unverified";
            const isActive = inc.status === "active";
            const isResolved = inc.status === "resolved";

            // Status display details
            const borderClass = isUnverified 
              ? "border-amber-500/20 hover:border-amber-500/50 shadow-amber-500/5" 
              : isActive 
                ? "border-rose-500/20 hover:border-rose-500/50 shadow-rose-500/5" 
                : "border-slate-800 hover:border-emerald-500/30 shadow-none";

            const severityColors = {
              low: "bg-blue-500/10 text-blue-400 border-blue-500/20",
              medium: "bg-yellow-500/10 text-yellow-400 border-yellow-500/20",
              high: "bg-orange-500/10 text-orange-400 border-orange-500/20",
              critical: "bg-rose-500/10 text-rose-400 border-rose-500/20 animate-pulse"
            };

            return (
              <div 
                key={inc.id} 
                className={`bg-[#0f172a]/40 border ${borderClass} rounded-2xl p-6 flex flex-col justify-between transition-all duration-300 backdrop-blur-xl shadow-lg relative group overflow-hidden`}
              >
                {/* Visual side highlights */}
                {isUnverified && <div className="absolute top-0 left-0 w-1.5 h-full bg-amber-500"></div>}
                {isActive && <div className="absolute top-0 left-0 w-1.5 h-full bg-rose-500"></div>}
                {isResolved && <div className="absolute top-0 left-0 w-1.5 h-full bg-emerald-500"></div>}

                <div>
                  <div className="flex items-start justify-between mb-4">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-extrabold uppercase border ${severityColors[inc.severity]}`}>
                          {inc.severity}
                        </span>
                        <span className="text-slate-500 text-xs font-semibold">{inc.id}</span>
                      </div>
                      <h3 className="text-xl font-bold text-white mt-2 leading-snug">{inc.type}</h3>
                    </div>

                    {/* Status Badge */}
                    <div className="flex items-center gap-1.5">
                      {isUnverified && (
                        <span className="flex items-center gap-1.5 text-xs font-bold text-amber-400 bg-amber-400/10 px-3 py-1 rounded-full border border-amber-400/20">
                          <Clock className="w-3.5 h-3.5" />
                          Unverified
                        </span>
                      )}
                      {isActive && (
                        <span className="flex items-center gap-1.5 text-xs font-bold text-rose-500 bg-rose-500/10 px-3 py-1 rounded-full border border-rose-500/20">
                          <AlertTriangle className="w-3.5 h-3.5 animate-bounce" />
                          Active Threat
                        </span>
                      )}
                      {isResolved && (
                        <span className="flex items-center gap-1.5 text-xs font-bold text-emerald-400 bg-emerald-400/10 px-3 py-1 rounded-full border border-emerald-400/20">
                          <CheckCircle className="w-3.5 h-3.5" />
                          Resolved
                        </span>
                      )}
                    </div>
                  </div>

                  <p className="text-sm text-slate-300 font-semibold">{inc.location}</p>
                  
                  {/* Metadata Row */}
                  <div className="flex items-center gap-4 text-xs text-slate-500 mt-4 pb-5 border-b border-slate-800/60">
                    <span>Reported: {new Date(inc.time).toLocaleTimeString()}</span>
                    <span className="flex items-center gap-1">
                      <span className="w-1.5 h-1.5 rounded-full bg-slate-600"></span>
                      AI Confidence: <strong className={inc.aiConfidence > 90 ? "text-green-400" : "text-slate-400"}>{inc.aiConfidence}%</strong>
                    </span>
                  </div>
                </div>

                {/* Dispatch & Operations Buttons */}
                <div className="flex items-center justify-between gap-3 mt-5">
                  <button
                    onClick={() => triggerGreenWave(inc.location)}
                    className="flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-green-500/10 border border-green-500/20 hover:bg-green-500/20 text-green-400 hover:text-green-300 font-bold text-xs transition-all active:scale-95"
                  >
                    <Zap className="w-3.5 h-3.5" />
                    Green Wave
                  </button>

                  <div className="flex items-center gap-3">
                    {isUnverified && (
                      <>
                        <button
                          onClick={() => handleVerify(inc.id)}
                          disabled={loadingIds[inc.id]}
                          className="flex items-center gap-1.5 px-4.5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs shadow-md shadow-blue-500/15 hover:shadow-blue-500/30 transition-all active:scale-95 disabled:opacity-50"
                        >
                          {loadingIds[inc.id] ? (
                            <span className="w-3.5 h-3.5 border-2 border-white/30 border-t-white rounded-full animate-spin"></span>
                          ) : (
                            <Eye className="w-3.5 h-3.5" />
                          )}
                          Verify & Alert
                        </button>
                      </>
                    )}

                    {isActive && (
                      <button
                        onClick={() => handleResolve(inc.id)}
                        disabled={loadingIds[inc.id]}
                        className="flex items-center gap-1.5 px-4.5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs shadow-md shadow-emerald-500/15 hover:shadow-emerald-500/30 transition-all active:scale-95 disabled:opacity-50"
                      >
                        {loadingIds[inc.id] ? (
                          <span className="w-3.5 h-3.5 border-2 border-white/30 border-t-white rounded-full animate-spin"></span>
                        ) : (
                          <Check className="w-3.5 h-3.5" />
                        )}
                        Mark Resolved
                      </button>
                    )}
                  </div>
                </div>

              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
