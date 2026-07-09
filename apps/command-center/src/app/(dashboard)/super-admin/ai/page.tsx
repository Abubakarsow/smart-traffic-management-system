"use client";

import React, { useState, useEffect } from "react";
import { Brain, Zap, Activity, ShieldCheck, AlertCircle, BarChart3, Settings2 } from "lucide-react";
import { LineChart, Line, AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";
import { useSocket } from "@/context/SocketContext";
import clsx from "clsx";

const mockHistoricalData = [
  { time: "10:00", congestion: 30 },
  { time: "11:00", congestion: 45 },
  { time: "12:00", congestion: 80 },
  { time: "13:00", congestion: 65 },
  { time: "14:00", congestion: 40 },
  { time: "15:00", congestion: 90 },
];

export default function AIOrchestratorPage() {
  const { socket } = useSocket();
  const [predictions, setPredictions] = useState<any[]>([]);
  const [commands, setCommands] = useState<any[]>([]);
  const [activeNodes, setActiveNodes] = useState(12);

  useEffect(() => {
    if (!socket) return;

    socket.on("congestion-predictions", (data) => {
      setPredictions(prev => [data, ...prev].slice(0, 10));
    });

    socket.on("signal-commands", (data) => {
      setCommands(prev => [data, ...prev].slice(0, 10));
    });

    return () => {
      socket.off("congestion-predictions");
      socket.off("signal-commands");
    };
  }, [socket]);

  return (
    <div className="p-6 space-y-6 max-w-[1600px] mx-auto">
      {/* Header with AI Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <AIStatCard title="AI Nodes Active" value={activeNodes} icon={Brain} color="text-purple-500" />
        <AIStatCard title="Avg Prediction Confidence" value="94.2%" icon={ShieldCheck} color="text-emerald-500" />
        <AIStatCard title="Inference Latency" value="12ms" icon={Zap} color="text-yellow-500" />
        <AIStatCard title="Optimizations/hr" value="1,240" icon={Activity} color="text-blue-500" />
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        {/* Main Chart Area */}
        <div className="xl:col-span-2 space-y-6">
          <div className="bg-[#0f172a] border border-white/5 rounded-2xl p-6 shadow-xl">
            <div className="flex items-center justify-between mb-8">
              <div>
                <h3 className="text-xl font-bold text-white flex items-center gap-2">
                  <BarChart3 className="w-5 h-5 text-blue-500" />
                  Predictive Congestion Trends
                </h3>
                <p className="text-slate-400 text-sm">60-minute look-ahead horizon based on LSTM models</p>
              </div>
              <div className="flex gap-2">
                 <button className="px-3 py-1 bg-[#1e293b] text-xs text-slate-300 rounded-md hover:bg-slate-700 transition-colors">Export CSV</button>
                 <button className="px-3 py-1 bg-blue-500/20 text-xs text-blue-400 border border-blue-500/30 rounded-md hover:bg-blue-500/30 transition-colors flex items-center gap-1">
                   <Settings2 className="w-3 h-3" /> Config
                 </button>
              </div>
            </div>

            <div className="h-[400px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={mockHistoricalData}>
                  <defs>
                    <linearGradient id="colorCongestion" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.3}/>
                      <stop offset="95%" stopColor="#3b82f6" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" vertical={false} />
                  <XAxis dataKey="time" stroke="#64748b" fontSize={12} tickLine={false} axisLine={false} />
                  <YAxis stroke="#64748b" fontSize={12} tickLine={false} axisLine={false} tickFormatter={(value) => `${value}%`} />
                  <Tooltip 
                    contentStyle={{ backgroundColor: '#0f172a', border: '1px solid #1e293b', borderRadius: '8px' }}
                    itemStyle={{ color: '#fff' }}
                  />
                  <Area type="monotone" dataKey="congestion" stroke="#3b82f6" strokeWidth={3} fillOpacity={1} fill="url(#colorCongestion)" />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Signal Control Feed */}
          <div className="bg-[#0f172a] border border-white/5 rounded-2xl p-6 shadow-xl">
             <h3 className="text-xl font-bold text-white mb-6 flex items-center gap-2">
                <Zap className="w-5 h-5 text-yellow-500" />
                Adaptive Signal Command Log
             </h3>
             <div className="space-y-4">
                {commands.length === 0 ? (
                   <p className="text-slate-500 text-center py-8 italic">Waiting for autonomous optimizations...</p>
                ) : (
                   commands.map((cmd, idx) => (
                      <div key={idx} className="flex items-center justify-between p-4 bg-[#1e293b]/50 rounded-xl border border-white/5">
                         <div className="flex items-center gap-4">
                            <div className={clsx(
                               "p-2 rounded-lg bg-black/20",
                               cmd.action === 'GREEN_WAVE' ? 'text-emerald-400' : 'text-blue-400'
                            )}>
                               <Zap className="w-5 h-5" />
                            </div>
                            <div>
                               <p className="text-sm font-bold text-white">{cmd.action}</p>
                               <p className="text-xs text-slate-400">Target: {cmd.intersection_id}</p>
                            </div>
                         </div>
                         <div className="text-right">
                            <p className="text-xs font-mono text-emerald-400">+{cmd.green_duration_seconds}s Green</p>
                            <p className="text-[10px] text-slate-500 uppercase">{new Date(cmd.timestamp * 1000).toLocaleTimeString()}</p>
                         </div>
                      </div>
                   ))
                )}
             </div>
          </div>
        </div>

        {/* Prediction Feed Panel */}
        <div className="space-y-6">
           <div className="bg-[#0f172a] border border-white/5 rounded-2xl p-6 h-full shadow-xl">
              <h3 className="text-xl font-bold text-white mb-6 flex items-center gap-2">
                 <AlertCircle className="w-5 h-5 text-purple-500" />
                 Live AI Inference Stream
              </h3>
              <div className="space-y-4 max-h-[800px] overflow-y-auto pr-2 custom-scrollbar">
                 {predictions.length === 0 ? (
                    <div className="text-center py-20">
                       <div className="animate-spin w-8 h-8 border-2 border-purple-500/20 border-t-purple-500 rounded-full mx-auto mb-4"></div>
                       <p className="text-slate-500 text-sm">Syncing with AI Nodes...</p>
                    </div>
                 ) : (
                    predictions.map((pred, idx) => (
                       <div key={idx} className="p-4 bg-[#1e293b]/30 rounded-xl border border-white/5 group hover:border-purple-500/30 transition-all">
                          <div className="flex justify-between items-start mb-2">
                             <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">{pred.intersection_id}</span>
                             <span className={clsx(
                                "text-[10px] font-bold px-2 py-0.5 rounded",
                                pred.prediction === 'SEVERE' ? 'bg-rose-500/20 text-rose-400' : 'bg-blue-500/20 text-blue-400'
                             )}>
                                {pred.prediction}
                             </span>
                          </div>
                          <p className="text-sm text-slate-200 font-medium mb-3">Predicted Congestion Surge</p>
                          <div className="flex items-center justify-between">
                             <div className="flex flex-col">
                                <span className="text-[10px] text-slate-500 uppercase">Confidence</span>
                                <span className="text-xs font-bold text-white">{(pred.confidence * 100).toFixed(1)}%</span>
                             </div>
                             <div className="w-16 h-8">
                                <ResponsiveContainer width="100%" height="100%">
                                   <LineChart data={[{v:0}, {v:50}, {v:pred.probability*100}]}>
                                      <Line type="monotone" dataKey="v" stroke="#8b5cf6" strokeWidth={2} dot={false} />
                                   </LineChart>
                                </ResponsiveContainer>
                             </div>
                          </div>
                       </div>
                    ))
                 )}
              </div>
           </div>
        </div>
      </div>
    </div>
  );
}

function AIStatCard({ title, value, icon: Icon, color }: any) {
  return (
    <div className="bg-[#0f172a] border border-white/5 p-5 rounded-2xl shadow-lg group hover:border-white/10 transition-all">
      <div className="flex justify-between items-start">
        <div>
          <p className="text-slate-400 text-xs font-medium mb-1 uppercase tracking-wider">{title}</p>
          <h4 className="text-2xl font-bold text-white">{value}</h4>
        </div>
        <div className={clsx("p-2 rounded-xl bg-white/5 group-hover:scale-110 transition-transform", color)}>
          <Icon className="w-5 h-5" />
        </div>
      </div>
    </div>
  );
}

