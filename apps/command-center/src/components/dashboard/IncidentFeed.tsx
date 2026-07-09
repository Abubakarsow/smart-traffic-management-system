"use client";

import React from "react";
import { AlertTriangle, ChevronRight, Video, Navigation } from "lucide-react";
import { useSocket } from "@/context/SocketContext";

import clsx from "clsx";

export default function IncidentFeed() {
  const { socket } = useSocket();
  const [incidents, setIncidents] = React.useState([
    {
      id: "INC-8921",
      type: "Severe Collision",
      location: "I-95 North, Exit 14",
      time: "2 mins ago",
      severity: "critical",
      aiConfidence: 98,
    },
    {
      id: "INC-8920",
      type: "Traffic Signal Failure",
      location: "Downtown Ave & 5th St",
      time: "15 mins ago",
      severity: "high",
      aiConfidence: 100,
    }
  ]);

  React.useEffect(() => {
    if (!socket) return;

    socket.on("incident-alerts", (newIncident: any) => {
      console.log("Real-time Incident Alert received:", newIncident);
      setIncidents(prev => [
        {
          ...newIncident,
          time: "Just now"
        },
        ...prev
      ].slice(0, 10)); // Keep last 10
    });

    return () => {
      socket.off("incident-alerts");
    };
  }, [socket]);


  const getSeverityStyle = (severity: string) => {
    switch (severity) {
      case "critical": return "bg-rose-500/10 border-rose-500/30 text-rose-500";
      case "high": return "bg-amber-500/10 border-amber-500/30 text-amber-500";
      case "medium": return "bg-blue-500/10 border-blue-500/30 text-blue-500";
      default: return "bg-slate-500/10 border-slate-500/30 text-slate-400";
    }
  };

  return (
    <div className="bg-[#0f172a] border border-[#1e293b] rounded-2xl flex flex-col h-full overflow-hidden">
      <div className="p-5 border-b border-[#1e293b] flex items-center justify-between">
        <h3 className="font-bold text-white flex items-center gap-2">
          <AlertTriangle className="w-5 h-5 text-rose-500" />
          Live Incident Feed
        </h3>
        <span className="text-xs font-semibold px-2 py-1 bg-[#1e293b] text-slate-300 rounded-md">
          {incidents.length} Active
        </span>
      </div>

      <div className="flex-1 overflow-y-auto p-3 space-y-3">
        {incidents.map((incident) => (
          <div 
            key={incident.id} 
            className={clsx(
              "p-4 rounded-xl border transition-all hover:bg-[#1e293b]/50 cursor-pointer group",
              getSeverityStyle(incident.severity)
            )}
          >
            <div className="flex justify-between items-start mb-2">
              <span className="text-xs font-bold tracking-wider">{incident.id}</span>
              <span className="text-xs opacity-70">{incident.time}</span>
            </div>
            
            <h4 className="text-sm font-bold text-white mb-1">{incident.type}</h4>
            <p className="text-xs text-slate-400 mb-3">{incident.location}</p>

            <div className="flex items-center justify-between mt-4">
              <div className="flex items-center gap-2">
                <span className="text-[10px] uppercase font-bold px-2 py-1 bg-black/20 rounded">
                  AI Conf: {incident.aiConfidence}%
                </span>
              </div>
              <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                <button className="p-1.5 bg-[#1e293b] hover:bg-slate-700 rounded text-white transition-colors" title="View CCTV">
                  <Video className="w-3.5 h-3.5" />
                </button>
                <button className="p-1.5 bg-[#1e293b] hover:bg-slate-700 rounded text-white transition-colors" title="Emergency Route">
                  <Navigation className="w-3.5 h-3.5" />
                </button>
                <ChevronRight className="w-4 h-4 text-slate-500" />
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
