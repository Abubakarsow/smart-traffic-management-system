"use client";

import React, { useState, useEffect, useRef } from "react";
import { useSocket } from "@/context/SocketContext";
import { Video, Grid, Eye, EyeOff, LayoutGrid, AlertTriangle, MonitorPlay } from "lucide-react";

// Cameras definitions
interface CameraStream {
  id: string;
  name: string;
  intersectionId: string;
  rtspUrl: string;
  direction: string;
  fps: number;
}

const cameras: CameraStream[] = [
  { id: "cam-01", name: "Times Square - North Feed", intersectionId: "int-001", rtspUrl: "rtsp://stream.nexora.tech/live/int-001-cam1", direction: "NORTH", fps: 30 },
  { id: "cam-02", name: "Grand Central - East Feed", intersectionId: "int-002", rtspUrl: "rtsp://stream.nexora.tech/live/int-002-cam1", direction: "EAST", fps: 30 },
  { id: "cam-03", name: "Central Park South - West Feed", intersectionId: "int-003", rtspUrl: "rtsp://stream.nexora.tech/live/int-003-cam1", direction: "WEST", fps: 24 },
  { id: "cam-04", name: "Alpha Drone - Aerial Fleet", intersectionId: "int-drone", rtspUrl: "rtsp://stream.nexora.tech/live/drone-001", direction: "DOWNWARD", fps: 60 }
];

export default function CCTVPage() {
  const { socket } = useSocket();
  const [gridSize, setGridSize] = useState<2 | 4>(4);
  const [showAIOverlay, setShowAIOverlay] = useState(true);
  const [activeCamera, setActiveCamera] = useState<string | null>(null);
  
  // Real-time telemetry bindings per intersection
  const [telemetry, setTelemetry] = useState<Record<string, { count: number; speed: number; pedestrian: number }>>({
    "int-001": { count: 18, speed: 45, pedestrian: 3 },
    "int-002": { count: 12, speed: 38, pedestrian: 1 },
    "int-003": { count: 8, speed: 28, pedestrian: 5 },
    "int-drone": { count: 24, speed: 42, pedestrian: 8 }
  });

  // Active alarms per intersection (accident alert overlay triggers)
  const [activeAlarms, setActiveAlarms] = useState<Record<string, boolean>>({});

  // Bind WebSockets for real-time telemetry changes
  useEffect(() => {
    if (!socket) return;

    socket.on("cv-detections", (data: any) => {
      if (data.type === "TELEMETRY") {
        setTelemetry(prev => ({
          ...prev,
          [data.intersection_id]: {
            count: data.vehicle_count || prev[data.intersection_id]?.count || 10,
            speed: Math.round(data.average_speed || prev[data.intersection_id]?.speed || 40),
            pedestrian: data.pedestrian_count ?? prev[data.intersection_id]?.pedestrian ?? 2
          }
        }));
      }
    });

    socket.on("incident-alerts", (alert: any) => {
      const isCritical = alert.severity === "critical" || alert.severity === "high";
      const isAlertActive = alert.status === "unverified" || alert.status === "active";
      
      const intersectionId = alert.location.includes("Times Square") ? "int-001" 
                           : alert.location.includes("Grand Central") ? "int-002" 
                           : "int-003";

      setActiveAlarms(prev => ({
        ...prev,
        [intersectionId]: isCritical && isAlertActive
      }));
    });

    return () => {
      socket.off("cv-detections");
      socket.off("incident-alerts");
    };
  }, [socket]);

  return (
    <div className="p-8 bg-[#020617] min-h-screen text-slate-100 font-sans select-none">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-8">
        <div>
          <h1 className="text-3xl font-black text-white tracking-tight flex items-center gap-3">
            <Video className="w-8 h-8 text-blue-500" />
            Central Edge AI - CCTV Multi-Grid
          </h1>
          <p className="text-slate-400 text-sm mt-1">Real-time GPU accelerated YOLOv8 model inference pipelines.</p>
        </div>
        
        {/* Actions Bar */}
        <div className="flex flex-wrap items-center gap-3 bg-[#0f172a]/60 border border-slate-800 p-2.5 rounded-2xl backdrop-blur-xl">
          {/* Overlay Toggle */}
          <button
            onClick={() => setShowAIOverlay(!showAIOverlay)}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold transition-all ${
              showAIOverlay 
                ? "bg-blue-600/10 border border-blue-500/30 text-blue-400" 
                : "bg-slate-900/60 border border-slate-800 text-slate-500 hover:text-slate-300"
            }`}
          >
            {showAIOverlay ? <Eye className="w-4 h-4" /> : <EyeOff className="w-4 h-4" />}
            AI Bounding Boxes
          </button>

          {/* Grid Layout Selector */}
          <div className="h-6 w-px bg-slate-800 mx-1"></div>
          <div className="flex items-center gap-1 bg-[#020617]/80 p-1 rounded-xl border border-slate-800/80">
            <button
              onClick={() => { setGridSize(2); setActiveCamera(cameras[0].id); }}
              className={`p-2 rounded-lg transition-all ${gridSize === 2 ? "bg-blue-600 text-white" : "text-slate-500 hover:text-slate-300"}`}
              title="1x1 Solo Focus"
            >
              <LayoutGrid className="w-4 h-4" />
            </button>
            <button
              onClick={() => { setGridSize(4); setActiveCamera(null); }}
              className={`p-2 rounded-lg transition-all ${gridSize === 4 ? "bg-blue-600 text-white" : "text-slate-500 hover:text-slate-300"}`}
              title="2x2 Multi Grid"
            >
              <Grid className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Grid Canvas Layout */}
      {gridSize === 4 ? (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {cameras.map(cam => (
            <CCTVStreamCard 
              key={cam.id} 
              cam={cam} 
              showAI={showAIOverlay}
              metrics={telemetry[cam.intersectionId] || { count: 0, speed: 0, pedestrian: 0 }}
              hasAlarm={activeAlarms[cam.intersectionId]}
              onFocus={() => { setActiveCamera(cam.id); setGridSize(2); }}
            />
          ))}
        </div>
      ) : (
        <div className="w-full">
          {cameras.filter(c => c.id === activeCamera).map(cam => (
            <div key={cam.id} className="relative">
              <button 
                onClick={() => { setGridSize(4); setActiveCamera(null); }}
                className="mb-4 px-4 py-2 bg-slate-900 border border-slate-800 text-xs font-bold text-slate-400 hover:text-white rounded-xl transition-all"
              >
                &larr; Back to Multi-Grid
              </button>
              <CCTVStreamCard 
                cam={cam} 
                showAI={showAIOverlay}
                metrics={telemetry[cam.intersectionId] || { count: 0, speed: 0, pedestrian: 0 }}
                hasAlarm={activeAlarms[cam.intersectionId]}
                isSolo={true}
              />
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

// Subcomponent: Live Canvas Simulation Card
function CCTVStreamCard({ 
  cam, 
  showAI, 
  metrics,
  hasAlarm,
  onFocus,
  isSolo = false
}: { 
  cam: CameraStream; 
  showAI: boolean; 
  metrics: { count: number; speed: number; pedestrian: number };
  hasAlarm: boolean;
  onFocus?: () => void;
  isSolo?: boolean;
}) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let animationId: number;

    // Simulation Objects (moving boxes representing vehicles)
    const objects: Array<{
      id: number;
      x: number;
      y: number;
      speed: number;
      w: number;
      h: number;
      color: string;
      label: string;
    }> = [];

    // Initialize random vehicles
    for (let i = 0; i < 6; i++) {
      objects.push({
        id: i,
        x: Math.random() * 400,
        y: 100 + Math.random() * 150,
        speed: 1.5 + Math.random() * 2,
        w: 24 + Math.random() * 16,
        h: 14 + Math.random() * 6,
        color: ["#38bdf8", "#34d399", "#a78bfa"][Math.floor(Math.random() * 3)],
        label: "car"
      });
    }

    // Initialize pedestrians
    const pedestrians: Array<{
      x: number;
      y: number;
      speed: number;
    }> = [];
    for (let i = 0; i < 4; i++) {
      pedestrians.push({
        x: 50 + Math.random() * 300,
        y: 40 + Math.random() * 40,
        speed: 0.3 + Math.random() * 0.4
      });
    }

    // Canvas drawing loop
    const render = () => {
      // Clear canvas
      ctx.fillStyle = "#090d16";
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      // 1. Draw static background roads
      ctx.strokeStyle = "#1e293b";
      ctx.lineWidth = 40;
      
      // Horizontal highway
      ctx.beginPath();
      ctx.moveTo(0, canvas.height / 2);
      ctx.lineTo(canvas.width, canvas.height / 2);
      ctx.stroke();

      // Vertical lane
      if (cam.direction !== "DOWNWARD") {
        ctx.beginPath();
        ctx.moveTo(canvas.width / 2, 0);
        ctx.lineTo(canvas.width / 2, canvas.height);
        ctx.stroke();
      }

      // Lane separator dots
      ctx.strokeStyle = "#475569";
      ctx.lineWidth = 2;
      ctx.setLineDash([8, 12]);
      ctx.beginPath();
      ctx.moveTo(0, canvas.height / 2);
      ctx.lineTo(canvas.width, canvas.height / 2);
      ctx.stroke();
      ctx.setLineDash([]);

      // 2. Draw vehicles
      objects.forEach((obj) => {
        // Move vehicle horizontally
        obj.x += obj.speed;
        if (obj.x > canvas.width) {
          obj.x = -obj.w;
          obj.y = 110 + Math.random() * 100;
        }

        // Draw car shape
        ctx.fillStyle = obj.color;
        ctx.beginPath();
        ctx.roundRect(obj.x, obj.y, obj.w, obj.h, 4);
        ctx.fill();

        // Draw Bounding Boxes if enabled
        if (showAI) {
          ctx.strokeStyle = hasAlarm ? "#f43f5e" : "#0ea5e9";
          ctx.lineWidth = 1.5;
          ctx.strokeRect(obj.x - 2, obj.y - 2, obj.w + 4, obj.h + 4);

          // Bounding box tags
          ctx.fillStyle = hasAlarm ? "#f43f5e" : "#0ea5e9";
          ctx.font = "8px monospace";
          ctx.fillText(`${obj.label} (94%)`, obj.x - 2, obj.y - 6);
        }
      });

      // 3. Draw Pedestrians
      pedestrians.forEach((p, idx) => {
        p.x += p.speed;
        if (p.x > canvas.width) p.x = -10;

        ctx.fillStyle = "#fb7185";
        ctx.beginPath();
        ctx.arc(p.x, p.y, 3, 0, Math.PI * 2);
        ctx.fill();

        if (showAI) {
          ctx.strokeStyle = "#fb7185";
          ctx.lineWidth = 1;
          ctx.strokeRect(p.x - 5, p.y - 5, 10, 10);
          ctx.fillStyle = "#fb7185";
          ctx.font = "6px monospace";
          ctx.fillText(`pedestrian`, p.x - 5, p.y - 8);
        }
      });

      // 4. Draw Alarm Overlay if active
      if (hasAlarm) {
        ctx.fillStyle = "rgba(244, 63, 94, 0.15)";
        ctx.fillRect(0, 0, canvas.width, canvas.height);

        // Flashing outline border
        if (Math.floor(Date.now() / 300) % 2 === 0) {
          ctx.strokeStyle = "#ef4444";
          ctx.lineWidth = 6;
          ctx.strokeRect(0, 0, canvas.width, canvas.height);

          ctx.fillStyle = "#ef4444";
          ctx.font = "bold 14px system-ui";
          ctx.fillText("⚠️ COLLISION ALERT", 20, 40);
        }
      }

      animationId = requestAnimationFrame(render);
    };

    render();

    return () => {
      cancelAnimationFrame(animationId);
    };
  }, [showAI, hasAlarm]);

  return (
    <div className={`bg-[#0f172a]/80 border ${hasAlarm ? "border-rose-500 animate-pulse" : "border-slate-800"} rounded-2xl overflow-hidden shadow-lg relative group transition-all`}>
      {/* Stream Info Header */}
      <div className="p-4 bg-slate-900/90 flex items-center justify-between border-b border-slate-800">
        <div>
          <span className="text-xs font-bold text-blue-400 tracking-wider flex items-center gap-1.5">
            <span className="w-1.5 h-1.5 rounded-full bg-blue-500 animate-ping"></span>
            {cam.direction}
          </span>
          <h4 className="text-sm font-black text-white mt-0.5">{cam.name}</h4>
        </div>
        <div className="flex items-center gap-3">
          <span className="text-[10px] text-slate-500 font-mono">{cam.fps} FPS</span>
          {!isSolo && onFocus && (
            <button
              onClick={onFocus}
              className="p-1.5 rounded-lg bg-slate-800 hover:bg-blue-600 text-slate-400 hover:text-white transition-all"
              title="Maximize Stream"
            >
              <MonitorPlay className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>

      {/* Live Canvas Feed */}
      <div className="relative aspect-video bg-black overflow-hidden flex items-center justify-center">
        <canvas 
          ref={canvasRef} 
          width={640} 
          height={360} 
          className="w-full h-full object-cover"
        />

        {/* AI Overlay Stats (Top-right) */}
        {showAI && (
          <div className="absolute top-4 right-4 z-10 bg-slate-950/80 border border-slate-800/80 p-3 rounded-xl backdrop-blur-md text-[10px] font-mono text-slate-400 space-y-1">
            <div className="text-blue-400 font-bold">MODEL: YOLOv8x_Edge</div>
            <div>VEHICLES: <span className="text-white font-bold">{metrics.count}</span></div>
            <div>AVG SPEED: <span className="text-white font-bold">{metrics.speed} km/h</span></div>
            <div>PEDESTRIANS: <span className="text-white font-bold">{metrics.pedestrian}</span></div>
          </div>
        )}

        {/* Live Indicator (Bottom-left) */}
        <div className="absolute bottom-4 left-4 z-10 flex items-center gap-2 bg-slate-950/70 px-2.5 py-1.5 rounded-lg border border-slate-800/50 backdrop-blur-sm text-[9px] font-mono tracking-wider font-extrabold uppercase">
          <span className={`w-2 h-2 rounded-full ${hasAlarm ? "bg-rose-600 animate-ping" : "bg-green-500"}`}></span>
          <span className={hasAlarm ? "text-rose-500" : "text-green-500"}>
            {hasAlarm ? "INTRUSION/ALERT" : "EDGE_ONLINE"}
          </span>
        </div>
      </div>

      {/* Stream RTSP Info Footer */}
      <div className="p-3 bg-slate-900/50 flex items-center justify-between text-[10px] text-slate-500 font-mono border-t border-slate-800/40">
        <span className="truncate max-w-[70%]">{cam.rtspUrl}</span>
        <span>AI INFERENCE: {showAI ? "ENABLED" : "BYPASSED"}</span>
      </div>
    </div>
  );
}
