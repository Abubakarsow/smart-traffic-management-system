"use client";

import React, { useState } from "react";
import { useDevices } from "@/context/DeviceContext";
import {
  Plus,
  RefreshCw,
  Search,
  Filter,
  Power,
  PowerOff,
  Settings,
  Trash2,
  Edit,
  CheckCircle,
  XCircle,
  AlertTriangle,
  Wifi,
  WifiOff,
} from "lucide-react";
import clsx from "clsx";
import type { Device, DeviceType } from "@/context/DeviceContext";

export default function DeviceManagementPage() {
  const { devices, loading, error, refreshDevices, sendCommand } = useDevices();
  const [searchTerm, setSearchTerm] = useState("");
  const [filterType, setFilterType] = useState<DeviceType | "all">("all");
  const [filterStatus, setFilterStatus] = useState<"all" | "active" | "offline" | "maintenance">("all");
  const [selectedDevices, setSelectedDevices] = useState<Set<string>>(new Set());
  const [showAddDevice, setShowAddDevice] = useState(false);

  // Filter devices
  const filteredDevices = devices.filter(device => {
    const matchesSearch = device.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         device.id.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesType = filterType === "all" || device.type === filterType;
    const matchesStatus = filterStatus === "all" || device.status === filterStatus;
    return matchesSearch && matchesType && matchesStatus;
  });

  const handleSelectDevice = (deviceId: string) => {
    const newSelected = new Set(selectedDevices);
    if (newSelected.has(deviceId)) {
      newSelected.delete(deviceId);
    } else {
      newSelected.add(deviceId);
    }
    setSelectedDevices(newSelected);
  };

  const handleSelectAll = () => {
    if (selectedDevices.size === filteredDevices.length) {
      setSelectedDevices(new Set());
    } else {
      setSelectedDevices(new Set(filteredDevices.map(d => d.id)));
    }
  };

  const handleBulkConnect = async () => {
    for (const deviceId of selectedDevices) {
      try {
        await fetch(`http://localhost:3006/api/devices/${deviceId}/connect`, { method: "POST" });
      } catch (err) {
        console.error(`Failed to connect ${deviceId}:`, err);
      }
    }
    // Force immediate refresh of device list
    await refreshDevices();
    setSelectedDevices(new Set());
  };

  const handleBulkDisconnect = async () => {
    for (const deviceId of selectedDevices) {
      try {
        await fetch(`http://localhost:3006/api/devices/${deviceId}/disconnect`, { method: "POST" });
      } catch (err) {
        console.error(`Failed to disconnect ${deviceId}:`, err);
      }
    }
    // Force immediate refresh of device list
    await refreshDevices();
    setSelectedDevices(new Set());
  };

  const stats = {
    total: devices.length,
    active: devices.filter(d => d.status === "active").length,
    offline: devices.filter(d => d.status === "offline").length,
    maintenance: devices.filter(d => d.status === "maintenance").length,
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <h1 className="text-3xl font-black text-[var(--foreground)]">Device Management</h1>
          <p className="mt-1 text-sm text-[var(--muted)]">
            Register, configure, and control all IoT devices in your network
          </p>
        </div>
        <div className="flex gap-2">
          <button
            onClick={() => refreshDevices()}
            disabled={loading}
            className="flex items-center gap-2 rounded-xl border border-[var(--border)] bg-[var(--background)] px-4 py-2 text-sm font-bold text-[var(--foreground)] hover:border-[var(--primary)] disabled:opacity-50"
          >
            <RefreshCw className={clsx("h-4 w-4", loading && "animate-spin")} />
            Refresh
          </button>
          <button
            onClick={() => setShowAddDevice(true)}
            className="brand-gradient flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-bold text-white shadow-lg"
          >
            <Plus className="h-4 w-4" />
            Add Device
          </button>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <StatCard label="Total Devices" value={stats.total} icon={Wifi} color="text-[var(--primary)]" />
        <StatCard label="Active" value={stats.active} icon={CheckCircle} color="text-emerald-400" />
        <StatCard label="Offline" value={stats.offline} icon={WifiOff} color="text-slate-400" />
        <StatCard label="Maintenance" value={stats.maintenance} icon={AlertTriangle} color="text-amber-400" />
      </div>

      {/* Filters */}
      <div className="flex flex-col gap-3 rounded-2xl border border-[var(--border)] bg-[var(--card)] p-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-1 items-center gap-2">
          <Search className="h-5 w-5 text-[var(--muted)]" />
          <input
            type="text"
            placeholder="Search devices..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="flex-1 bg-transparent text-sm text-[var(--foreground)] outline-none placeholder:text-[var(--muted)]"
          />
        </div>
        <div className="flex gap-2">
          <select
            value={filterType}
            onChange={(e) => setFilterType(e.target.value as any)}
            className="rounded-lg border border-[var(--border)] bg-[var(--background)] px-3 py-2 text-sm text-[var(--foreground)]"
          >
            <option value="all">All Types</option>
            <option value="drone">Drones</option>
            <option value="cctv">CCTV</option>
            <option value="sensor">Sensors</option>
            <option value="v2x">V2X</option>
            <option value="radar">Radar</option>
            <option value="traffic_light">Traffic Lights</option>
          </select>
          <select
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value as any)}
            className="rounded-lg border border-[var(--border)] bg-[var(--background)] px-3 py-2 text-sm text-[var(--foreground)]"
          >
            <option value="all">All Status</option>
            <option value="active">Active</option>
            <option value="offline">Offline</option>
            <option value="maintenance">Maintenance</option>
          </select>
        </div>
      </div>

      {/* Bulk Actions */}
      {selectedDevices.size > 0 && (
        <div className="flex items-center justify-between rounded-2xl border border-[var(--primary)]/30 bg-[var(--primary)]/10 p-4">
          <p className="text-sm font-bold text-[var(--foreground)]">
            {selectedDevices.size} device{selectedDevices.size > 1 ? "s" : ""} selected
          </p>
          <div className="flex gap-2">
            <button
              onClick={handleBulkConnect}
              className="flex items-center gap-2 rounded-lg bg-emerald-500 px-4 py-2 text-sm font-bold text-white hover:bg-emerald-600"
            >
              <Power className="h-4 w-4" />
              Connect All
            </button>
            <button
              onClick={handleBulkDisconnect}
              className="flex items-center gap-2 rounded-lg bg-slate-600 px-4 py-2 text-sm font-bold text-white hover:bg-slate-700"
            >
              <PowerOff className="h-4 w-4" />
              Disconnect All
            </button>
          </div>
        </div>
      )}

      {/* Device Table */}
      <div className="overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--card)] shadow-xl">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-[var(--border)] bg-[var(--background)]">
                <th className="p-4 text-left">
                  <input
                    type="checkbox"
                    checked={selectedDevices.size === filteredDevices.length && filteredDevices.length > 0}
                    onChange={handleSelectAll}
                    className="h-4 w-4 rounded border-[var(--border)]"
                  />
                </th>
                <th className="p-4 text-left text-xs font-bold uppercase tracking-wider text-[var(--muted)]">Device</th>
                <th className="p-4 text-left text-xs font-bold uppercase tracking-wider text-[var(--muted)]">Type</th>
                <th className="p-4 text-left text-xs font-bold uppercase tracking-wider text-[var(--muted)]">Status</th>
                <th className="p-4 text-left text-xs font-bold uppercase tracking-wider text-[var(--muted)]">Location</th>
                <th className="p-4 text-left text-xs font-bold uppercase tracking-wider text-[var(--muted)]">Last Seen</th>
                <th className="p-4 text-right text-xs font-bold uppercase tracking-wider text-[var(--muted)]">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border)]">
              {filteredDevices.map(device => (
                <DeviceRow
                  key={device.id}
                  device={device}
                  selected={selectedDevices.has(device.id)}
                  onSelect={() => handleSelectDevice(device.id)}
                  onRefresh={refreshDevices}
                />
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {filteredDevices.length === 0 && (
        <div className="rounded-2xl border border-[var(--border)] bg-[var(--card)] p-12 text-center">
          <Wifi className="mx-auto h-12 w-12 text-[var(--muted)]" />
          <p className="mt-4 text-sm font-bold text-[var(--foreground)]">No devices found</p>
          <p className="mt-1 text-xs text-[var(--muted)]">Try adjusting your filters or add a new device</p>
        </div>
      )}

      {/* Add Device Modal */}
      {showAddDevice && (
        <AddDeviceModal onClose={() => setShowAddDevice(false)} onSuccess={refreshDevices} />
      )}
    </div>
  );
}

function StatCard({ label, value, icon: Icon, color }: { label: string; value: number; icon: React.ElementType; color: string }) {
  return (
    <div className="rounded-2xl border border-[var(--border)] bg-[var(--card)] p-4">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-[var(--muted)]">{label}</p>
          <p className="mt-2 text-2xl font-black text-[var(--foreground)]">{value}</p>
        </div>
        <div className={clsx("rounded-xl border border-[var(--border)] bg-[var(--background)] p-3", color)}>
          <Icon className="h-5 w-5" />
        </div>
      </div>
    </div>
  );
}

function DeviceRow({
  device,
  selected,
  onSelect,
  onRefresh,
}: {
  device: Device;
  selected: boolean;
  onSelect: () => void;
  onRefresh: () => void;
}) {
  const [loading, setLoading] = useState(false);

  const handleConnect = async () => {
    setLoading(true);
    try {
      await fetch(`http://localhost:3006/api/devices/${device.id}/connect`, { method: "POST" });
      // Wait a bit for the backend to update status
      await new Promise(resolve => setTimeout(resolve, 500));
      await onRefresh();
    } catch (err) {
      console.error("Failed to connect:", err);
    } finally {
      setLoading(false);
    }
  };

  const handleDisconnect = async () => {
    setLoading(true);
    try {
      await fetch(`http://localhost:3006/api/devices/${device.id}/disconnect`, { method: "POST" });
      // Wait a bit for the backend to update status
      await new Promise(resolve => setTimeout(resolve, 500));
      await onRefresh();
    } catch (err) {
      console.error("Failed to disconnect:", err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <tr className="hover:bg-[var(--background)]">
      <td className="p-4">
        <input
          type="checkbox"
          checked={selected}
          onChange={onSelect}
          className="h-4 w-4 rounded border-[var(--border)]"
        />
      </td>
      <td className="p-4">
        <div>
          <p className="font-bold text-[var(--foreground)]">{device.name}</p>
          <p className="text-xs text-[var(--muted)]">{device.id}</p>
        </div>
      </td>
      <td className="p-4">
        <span className="rounded-full border border-[var(--border)] bg-[var(--background)] px-3 py-1 text-xs font-bold capitalize text-[var(--foreground)]">
          {device.type}
        </span>
      </td>
      <td className="p-4">
        <span className={clsx(
          "rounded-full px-3 py-1 text-xs font-bold uppercase",
          device.status === "active" ? "bg-emerald-500/10 text-emerald-400" :
          device.status === "maintenance" ? "bg-amber-500/10 text-amber-400" :
          "bg-slate-500/10 text-slate-400"
        )}>
          {device.status}
        </span>
      </td>
      <td className="p-4">
        <p className="text-sm text-[var(--muted)]">
          {device.coordinates[0].toFixed(4)}, {device.coordinates[1].toFixed(4)}
        </p>
      </td>
      <td className="p-4">
        <p className="text-sm text-[var(--muted)]">
          {device.lastSeen ? new Date(device.lastSeen).toLocaleString() : "Never"}
        </p>
      </td>
      <td className="p-4">
        <div className="flex justify-end gap-2">
          {device.status === "offline" ? (
            <button
              onClick={handleConnect}
              disabled={loading}
              className="rounded-lg bg-emerald-500 px-3 py-1.5 text-xs font-bold text-white hover:bg-emerald-600 disabled:opacity-50"
            >
              {loading ? "..." : "Connect"}
            </button>
          ) : (
            <button
              onClick={handleDisconnect}
              disabled={loading}
              className="rounded-lg bg-slate-600 px-3 py-1.5 text-xs font-bold text-white hover:bg-slate-700 disabled:opacity-50"
            >
              {loading ? "..." : "Disconnect"}
            </button>
          )}
          <button className="rounded-lg border border-[var(--border)] bg-[var(--background)] px-3 py-1.5 text-xs font-bold text-[var(--foreground)] hover:border-[var(--primary)]">
            <Settings className="h-3.5 w-3.5" />
          </button>
        </div>
      </td>
    </tr>
  );
}

function AddDeviceModal({ onClose, onSuccess }: { onClose: () => void; onSuccess: () => void }) {
  const [formData, setFormData] = useState({
    id: "",
    name: "",
    type: "drone" as DeviceType,
    protocol: "mavlink",
    coordinates: { lat: 40.7128, lng: -74.0060 },
    connection: {
      mavlinkPort: 14550,
      rtspUrl: "",
      mqttBroker: "",
      mqttTopic: "",
      modbusHost: "",
      modbusPort: 502,
    },
    metadata: {
      manufacturer: "",
      model: "",
    },
  });
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const payload = {
        id: formData.id,
        name: formData.name,
        type: formData.type,
        protocol: formData.protocol,
        connection: formData.type === "drone" ? { mavlinkPort: formData.connection.mavlinkPort, vehicleId: 1 } :
                    formData.type === "cctv" ? { rtspUrl: formData.connection.rtspUrl } :
                    formData.type === "sensor" || formData.type === "v2x" ? { broker: formData.connection.mqttBroker, topic: formData.connection.mqttTopic } :
                    formData.type === "traffic_light" ? { modbusHost: formData.connection.modbusHost, modbusPort: formData.connection.modbusPort, slaveId: 1 } :
                    {},
        metadata: {
          coordinates: [formData.coordinates.lat, formData.coordinates.lng],
          coverage: formData.type === "drone" ? 400 : formData.type === "sensor" ? 200 : undefined,
          manufacturer: formData.metadata.manufacturer,
          model: formData.metadata.model,
        },
        enabled: true,
      };

      const response = await fetch("http://localhost:3006/api/devices/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      if (!response.ok) throw new Error("Failed to register device");

      await onSuccess();
      onClose();
    } catch (err) {
      console.error("Failed to add device:", err);
      alert("Failed to add device. Check console for details.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
      <div className="w-full max-w-2xl rounded-2xl border border-[var(--border)] bg-[var(--card)] p-6 shadow-2xl">
        <h2 className="text-2xl font-black text-[var(--foreground)]">Add New Device</h2>
        <p className="mt-1 text-sm text-[var(--muted)]">Register a new IoT device to your network</p>

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-bold text-[var(--foreground)]">Device ID</label>
              <input
                type="text"
                required
                value={formData.id}
                onChange={(e) => setFormData({ ...formData, id: e.target.value })}
                className="mt-1 w-full rounded-lg border border-[var(--border)] bg-[var(--background)] px-3 py-2 text-sm text-[var(--foreground)]"
                placeholder="drn-001"
              />
            </div>
            <div>
              <label className="block text-sm font-bold text-[var(--foreground)]">Device Name</label>
              <input
                type="text"
                required
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                className="mt-1 w-full rounded-lg border border-[var(--border)] bg-[var(--background)] px-3 py-2 text-sm text-[var(--foreground)]"
                placeholder="My Drone"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-bold text-[var(--foreground)]">Type</label>
              <select
                value={formData.type}
                onChange={(e) => setFormData({ ...formData, type: e.target.value as DeviceType })}
                className="mt-1 w-full rounded-lg border border-[var(--border)] bg-[var(--background)] px-3 py-2 text-sm text-[var(--foreground)]"
              >
                <option value="drone">Drone</option>
                <option value="cctv">CCTV Camera</option>
                <option value="sensor">Traffic Sensor</option>
                <option value="v2x">V2X Hub</option>
                <option value="radar">Radar</option>
                <option value="traffic_light">Traffic Light</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-bold text-[var(--foreground)]">Protocol</label>
              <select
                value={formData.protocol}
                onChange={(e) => setFormData({ ...formData, protocol: e.target.value })}
                className="mt-1 w-full rounded-lg border border-[var(--border)] bg-[var(--background)] px-3 py-2 text-sm text-[var(--foreground)]"
              >
                <option value="mavlink">MAVLink (Drones)</option>
                <option value="rtsp">RTSP (Cameras)</option>
                <option value="mqtt">MQTT (Sensors, V2X)</option>
                <option value="modbus">Modbus (Traffic Lights)</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-bold text-[var(--foreground)]">Latitude</label>
              <input
                type="number"
                step="0.0001"
                required
                value={formData.coordinates.lat}
                onChange={(e) => setFormData({ ...formData, coordinates: { ...formData.coordinates, lat: parseFloat(e.target.value) } })}
                className="mt-1 w-full rounded-lg border border-[var(--border)] bg-[var(--background)] px-3 py-2 text-sm text-[var(--foreground)]"
              />
            </div>
            <div>
              <label className="block text-sm font-bold text-[var(--foreground)]">Longitude</label>
              <input
                type="number"
                step="0.0001"
                required
                value={formData.coordinates.lng}
                onChange={(e) => setFormData({ ...formData, coordinates: { ...formData.coordinates, lng: parseFloat(e.target.value) } })}
                className="mt-1 w-full rounded-lg border border-[var(--border)] bg-[var(--background)] px-3 py-2 text-sm text-[var(--foreground)]"
              />
            </div>
          </div>

          {formData.type === "drone" && (
            <div>
              <label className="block text-sm font-bold text-[var(--foreground)]">MAVLink Port</label>
              <input
                type="number"
                value={formData.connection.mavlinkPort}
                onChange={(e) => setFormData({ ...formData, connection: { ...formData.connection, mavlinkPort: parseInt(e.target.value) } })}
                className="mt-1 w-full rounded-lg border border-[var(--border)] bg-[var(--background)] px-3 py-2 text-sm text-[var(--foreground)]"
              />
            </div>
          )}

          {formData.type === "cctv" && (
            <div>
              <label className="block text-sm font-bold text-[var(--foreground)]">RTSP URL</label>
              <input
                type="text"
                value={formData.connection.rtspUrl}
                onChange={(e) => setFormData({ ...formData, connection: { ...formData.connection, rtspUrl: e.target.value } })}
                className="mt-1 w-full rounded-lg border border-[var(--border)] bg-[var(--background)] px-3 py-2 text-sm text-[var(--foreground)]"
                placeholder="rtsp://admin:password@192.168.1.100:554/stream1"
              />
            </div>
          )}

          <div className="flex justify-end gap-2 pt-4">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-[var(--border)] px-4 py-2 text-sm font-bold text-[var(--foreground)]"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading}
              className="brand-gradient rounded-xl px-4 py-2 text-sm font-bold text-white disabled:opacity-50"
            >
              {loading ? "Adding..." : "Add Device"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
