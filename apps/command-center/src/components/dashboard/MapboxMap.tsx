"use client";

import React, { useEffect, useRef, useState } from "react";
import Map, { Source, Layer, NavigationControl, FullscreenControl, ScaleControl } from "react-map-gl";
import "mapbox-gl/dist/mapbox-gl.css";
import { useDevices } from "@/context/DeviceContext";

// Replace with your actual Mapbox token
const MAPBOX_TOKEN = "pk.eyJ1IjoibmV4b3JhLXRlY2giLCJhIjoiY2x3dzN4eHgxMGExYjJqcW94eHgxMGExYiJ9.placeholder";

export default function MapboxMap() {
  const { devices, signals } = useDevices();
  const mapRef = useRef<any>(null);

  // Initial map state
  const [viewState, setViewState] = useState({
    latitude: 40.7128,
    longitude: -74.0060,
    zoom: 13,
    pitch: 60, // 3D Tilt
    bearing: -17
  });

  // Layer styles for 3D buildings
  const buildingLayer: any = {
    id: "3d-buildings",
    source: "composite",
    "source-layer": "building",
    filter: ["==", "extrude", "true"],
    type: "fill-extrusion",
    minzoom: 14,
    paint: {
      "fill-extrusion-color": "#1e293b",
      "fill-extrusion-height": [
        "interpolate",
        ["linear"],
        ["zoom"],
        15, 0,
        15.05, ["get", "height"]
      ],
      "fill-extrusion-base": [
        "interpolate",
        ["linear"],
        ["zoom"],
        15, 0,
        15.05, ["get", "min_height"]
      ],
      "fill-extrusion-opacity": 0.8
    }
  };

  return (
    <div className="w-full h-full rounded-2xl overflow-hidden relative border border-white/5 bg-[#020617]">
      <Map
        {...viewState}
        onMove={evt => setViewState(evt.viewState)}
        mapStyle="mapbox://styles/mapbox/dark-v11"
        mapboxAccessToken={MAPBOX_TOKEN}
        style={{ width: "100%", height: "100%" }}
        ref={mapRef}
      >
        <NavigationControl position="top-right" />
        <FullscreenControl position="top-right" />
        <ScaleControl position="bottom-right" />

        {/* 3D Buildings Layer */}
        <Layer {...buildingLayer} />

        {/* Traffic Hotspots / Signals Source */}
        <Source
          id="traffic-pings"
          type="geojson"
          data={{
            type: "FeatureCollection",
            features: signals.map(sig => ({
              type: "Feature",
              geometry: {
                type: "Point",
                coordinates: [sig.coordinates[1], sig.coordinates[0]]
              },
              properties: {
                id: sig.id,
                type: sig.type,
                strength: sig.strength
              }
            }))
          }}
        >
          <Layer
            id="pings-heat"
            type="heatmap"
            paint={{
              "heatmap-weight": 1,
              "heatmap-intensity": ["interpolate", ["linear"], ["zoom"], 0, 1, 15, 3],
              "heatmap-color": [
                "interpolate",
                ["linear"],
                ["heatmap-density"],
                0, "rgba(0, 0, 255, 0)",
                0.2, "royalblue",
                0.4, "cyan",
                0.6, "lime",
                0.8, "yellow",
                1, "red"
              ],
              "heatmap-radius": ["interpolate", ["linear"], ["zoom"], 0, 2, 15, 20],
              "heatmap-opacity": 0.6
            }}
          />
          <Layer
            id="pings-point"
            type="circle"
            paint={{
              "circle-radius": 4,
              "circle-color": "#0ea5e9",
              "circle-stroke-width": 2,
              "circle-stroke-color": "#fff",
              "circle-opacity": 0.8
            }}
          />
        </Source>

        {/* Markers for Assets (Drones/Cameras) */}
        {devices.map(device => (
           <Source
             key={device.id}
             id={`device-${device.id}`}
             type="geojson"
             data={{
               type: "Feature",
               geometry: {
                 type: "Point",
                 coordinates: [device.coordinates[1], device.coordinates[0]]
               },
               properties: { name: device.name, type: device.type }
             }}
           >
             <Layer
                id={`layer-${device.id}`}
                type="circle"
                paint={{
                  "circle-radius": 6,
                  "circle-color": device.type === 'drone' ? '#3b82f6' : '#a855f7',
                  "circle-stroke-width": 1,
                  "circle-stroke-color": "#fff"
                }}
             />
           </Source>
        ))}
      </Map>

      {/* Map Control HUD Overlay */}
      <div className="absolute top-4 left-4 z-10 space-y-2">
        <div className="bg-[#0f172a]/80 backdrop-blur-md border border-white/10 p-3 rounded-xl shadow-2xl">
          <p className="text-[10px] font-bold text-blue-400 uppercase tracking-widest mb-1">GIS Intelligence</p>
          <div className="flex items-center gap-4">
            <div className="text-center">
              <p className="text-lg font-bold text-white leading-none">{viewState.zoom.toFixed(1)}</p>
              <p className="text-[8px] text-slate-400 uppercase">Zoom</p>
            </div>
            <div className="w-px h-6 bg-white/10"></div>
            <div className="text-center">
              <p className="text-lg font-bold text-white leading-none">{viewState.pitch}°</p>
              <p className="text-[8px] text-slate-400 uppercase">Pitch</p>
            </div>
          </div>
        </div>
      </div>

      <div className="absolute bottom-4 left-4 z-10 bg-[#0f172a]/90 backdrop-blur-lg border border-white/10 p-4 rounded-2xl shadow-2xl max-w-[200px]">
         <h4 className="text-xs font-bold text-slate-100 mb-3 uppercase tracking-wider">3D Visualization</h4>
         <div className="space-y-2">
            <div className="flex items-center justify-between text-[10px]">
               <span className="text-slate-400 text-xs">Terrain Depth</span>
               <span className="text-blue-400 font-mono">ACTIVE</span>
            </div>
            <div className="flex items-center justify-between text-[10px]">
               <span className="text-slate-400 text-xs">Building Extrusion</span>
               <span className="text-emerald-400 font-mono">ENABLED</span>
            </div>
            <div className="w-full h-1 bg-white/5 rounded-full mt-2 overflow-hidden">
               <div className="w-3/4 h-full bg-blue-500 animate-pulse"></div>
            </div>
         </div>
      </div>
    </div>
  );
}
