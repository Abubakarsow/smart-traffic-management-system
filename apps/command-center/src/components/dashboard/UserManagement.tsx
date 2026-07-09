"use client";

import React, { useState, useEffect } from "react";
import { Users, Plus, Shield, Mail, UserCheck, X, CheckCircle2, ChevronDown, Lock, Ban, Trash2, RotateCcw } from "lucide-react";
import clsx from "clsx";

interface UserData {
  id: string;
  name: string;
  email: string;
  role: string;
  status: "Active" | "Offline" | "Suspended";
  clearance: string;
  lastLogin: string;
}

const mockUsers: UserData[] = [
  { id: "USR-000", name: "Root Super Admin", email: "root.super@nexora.tech", role: "Super Admin", status: "Active", clearance: "Level 5", lastLogin: "Never" },
  { id: "USR-001", name: "Sarah Jenkins", email: "s.jenkins@nexora.tech", role: "Super Admin", status: "Active", clearance: "Level 5", lastLogin: "Just now" },
  { id: "USR-002", name: "Marcus Webb", email: "m.webb@nexora.tech", role: "Admin", status: "Active", clearance: "Level 4", lastLogin: "2h ago" },
  { id: "USR-003", name: "Elena Rostova", email: "e.rostova@nexora.tech", role: "Operator", status: "Offline", clearance: "Level 2", lastLogin: "1d ago" },
  { id: "USR-004", name: "David Chen", email: "d.chen@nexora.tech", role: "Operator", status: "Active", clearance: "Level 2", lastLogin: "45m ago" },
];

export default function UserManagement({ isSuperAdmin = false, readOnly = false }: { isSuperAdmin?: boolean; readOnly?: boolean }) {
  const [users, setUsers] = useState<UserData[]>([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isAdding, setIsAdding] = useState(false);

  // Form State
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    role: "Operator",
    clearance: "Level 2"
  });

  // Load initial users
  useEffect(() => {
    const saved = localStorage.getItem("stms_users_list");
    if (saved) {
      const savedUsers = JSON.parse(saved) as UserData[];
      const missingSeedUsers = mockUsers.filter((seedUser) => !savedUsers.some((user) => user.email === seedUser.email));
      const mergedUsers = [...missingSeedUsers, ...savedUsers];
      setUsers(mergedUsers);
      localStorage.setItem("stms_users_list", JSON.stringify(mergedUsers));
    } else {
      setUsers(mockUsers);
      localStorage.setItem("stms_users_list", JSON.stringify(mockUsers));
    }
  }, []);

  const handleAddUser = (e: React.FormEvent) => {
    e.preventDefault();
    if (!isSuperAdmin || readOnly) return;
    setIsAdding(true);
    
    // Simulate network delay
    setTimeout(() => {
      const newUser: UserData = {
        id: `USR-${Math.random().toString(36).substring(2, 6).toUpperCase()}`,
        name: formData.name,
        email: formData.email,
        role: formData.role,
        status: "Active",
        clearance: formData.clearance,
        lastLogin: "Never"
      };
      
      const updatedUsers = [newUser, ...users];
      setUsers(updatedUsers);
      localStorage.setItem("stms_users_list", JSON.stringify(updatedUsers));
      
      setIsAdding(false);
      setIsModalOpen(false);
      
      // Reset form
      setFormData({ name: "", email: "", role: "Operator", clearance: "Level 2" });
    }, 800);
  };

  const handleToggleStatus = (id: string) => {
    if (!isSuperAdmin || readOnly) return;

    const updatedUsers = users.map((user) => (
      user.id === id
        ? { ...user, status: user.status === "Suspended" ? "Active" : "Suspended" as UserData["status"] }
        : user
    ));

    setUsers(updatedUsers);
    localStorage.setItem("stms_users_list", JSON.stringify(updatedUsers));
  };

  const handleDeleteUser = (id: string) => {
    if (!isSuperAdmin || readOnly) return;

    const updatedUsers = users.filter((user) => user.id !== id);
    setUsers(updatedUsers);
    localStorage.setItem("stms_users_list", JSON.stringify(updatedUsers));
  };

  const getRoleColor = (role: string) => {
    switch(role) {
      case "Super Admin": return "text-purple-400 bg-purple-500/10 border-purple-500/20";
      case "Admin": return "text-emerald-400 bg-emerald-500/10 border-emerald-500/20";
      default: return "text-blue-400 bg-blue-500/10 border-blue-500/20";
    }
  };

  return (
    <div className="flex flex-col h-full space-y-6 animate-in fade-in duration-500">
      {/* Header */}
      <div className="flex justify-between items-end">
        <div>
          <h2 className="text-3xl font-bold text-white flex items-center gap-3">
            <Users className="w-8 h-8 text-blue-500" />
            Personnel Roster
          </h2>
          <p className="text-slate-400 mt-1">Manage system operators, administrators, and their access clearances.</p>
        </div>
        {isSuperAdmin && !readOnly && (
          <button 
            onClick={() => setIsModalOpen(true)}
            className="group relative flex items-center gap-2 bg-gradient-to-b from-blue-500 to-indigo-600 hover:from-blue-400 hover:to-indigo-500 text-white px-5 py-2.5 rounded-xl font-bold border border-blue-400/30 shadow-[0_0_15px_-3px_rgba(59,130,246,0.4)] transition-all hover:shadow-[0_0_20px_-3px_rgba(59,130,246,0.6)] hover:-translate-y-0.5 active:scale-95"
          >
            <div className="absolute inset-0 bg-white/20 translate-y-full group-hover:translate-y-0 transition-transform duration-300 ease-out rounded-xl"></div>
            <Plus className="w-5 h-5 relative z-10" />
            <span className="relative z-10">Add Operator</span>
          </button>
        )}
      </div>

      {/* Main Table Area */}
      <div className="bg-[#0f172a] rounded-2xl border border-white/5 shadow-2xl overflow-hidden flex-1 flex flex-col">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-white/5 bg-[#020617]/50">
                <th className="px-6 py-4 text-xs font-bold text-slate-400 uppercase tracking-widest">Operator Name</th>
                <th className="px-6 py-4 text-xs font-bold text-slate-400 uppercase tracking-widest">Access Role</th>
                <th className="px-6 py-4 text-xs font-bold text-slate-400 uppercase tracking-widest">Clearance</th>
                <th className="px-6 py-4 text-xs font-bold text-slate-400 uppercase tracking-widest">Status</th>
                {isSuperAdmin && !readOnly && <th className="px-6 py-4 text-xs font-bold text-slate-400 uppercase tracking-widest text-right">Actions</th>}
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {users.map((u) => (
                <tr key={u.id} className="hover:bg-white/[0.02] transition-colors group">
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-full bg-gradient-to-br from-slate-800 to-slate-900 border border-white/10 flex items-center justify-center text-slate-300 font-bold shadow-inner">
                        {u.name.split(' ').map(n => n[0]).join('')}
                      </div>
                      <div>
                        <p className="text-sm font-bold text-slate-200 group-hover:text-white transition-colors">{u.name}</p>
                        <p className="text-xs text-slate-500 flex items-center gap-1">
                          <Mail className="w-3 h-3" /> {u.email}
                        </p>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <span className={clsx("px-2.5 py-1 rounded-md text-xs font-bold border", getRoleColor(u.role))}>
                      {u.role}
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-1.5 text-slate-300 text-sm">
                      <Shield className="w-4 h-4 text-indigo-400" />
                      {u.clearance}
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-2">
                      <span className={clsx(
                        "w-2 h-2 rounded-full shadow-[0_0_8px_currentColor]",
                        u.status === "Active" ? "bg-emerald-500 text-emerald-500" : 
                        u.status === "Suspended" ? "bg-rose-500 text-rose-500" : "bg-slate-500 text-slate-500"
                      )}></span>
                      <span className="text-xs font-bold text-slate-400">{u.status}</span>
                    </div>
                  </td>
                  {isSuperAdmin && !readOnly && (
                    <td className="px-6 py-4 text-right">
                      <div className="flex justify-end gap-2">
                        <button
                          type="button"
                          onClick={() => handleToggleStatus(u.id)}
                          className={clsx(
                            "p-2 rounded-lg transition-colors",
                            u.status === "Suspended"
                              ? "text-emerald-400 hover:bg-emerald-500/10"
                              : "text-amber-400 hover:bg-amber-500/10"
                          )}
                          title={u.status === "Suspended" ? "Reactivate account" : "Deactivate account"}
                        >
                          {u.status === "Suspended" ? <RotateCcw className="w-5 h-5" /> : <Ban className="w-5 h-5" />}
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteUser(u.id)}
                          className="p-2 text-rose-400 hover:bg-rose-500/10 rounded-lg transition-colors"
                          title="Delete account"
                        >
                          <Trash2 className="w-5 h-5" />
                        </button>
                      </div>
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add Operator Modal */}
      {isSuperAdmin && !readOnly && isModalOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-[#020617]/80 backdrop-blur-sm transition-opacity" onClick={() => setIsModalOpen(false)}></div>
          
          <div className="bg-[#0f172a] border border-white/10 rounded-3xl w-full max-w-lg shadow-[0_0_100px_rgba(59,130,246,0.15)] relative z-10 overflow-hidden animate-in zoom-in-95 duration-300">
            {/* Modal Header */}
            <div className="px-8 py-6 border-b border-white/5 flex justify-between items-center bg-[#020617]/50">
              <h3 className="text-xl font-bold text-white flex items-center gap-2">
                <UserCheck className="w-5 h-5 text-blue-400" />
                Initialize New Operator
              </h3>
              <button onClick={() => setIsModalOpen(false)} className="text-slate-500 hover:text-white transition-colors">
                <X className="w-6 h-6" />
              </button>
            </div>

            {/* Modal Body (Form) */}
            <form onSubmit={handleAddUser} className="p-8 space-y-6">
              
              <div className="space-y-4">
                {/* Name */}
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-400 uppercase tracking-widest pl-1">Full Name</label>
                  <input 
                    type="text" 
                    required
                    value={formData.name}
                    onChange={(e) => setFormData({...formData, name: e.target.value})}
                    placeholder="e.g. John Doe"
                    className="w-full bg-[#020617]/50 border border-white/10 rounded-xl px-4 py-3 text-white placeholder:text-slate-600 focus:outline-none focus:border-blue-500/50 focus:ring-1 focus:ring-blue-500/50 transition-all"
                  />
                </div>

                {/* Email */}
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-400 uppercase tracking-widest pl-1">Email Address</label>
                  <input 
                    type="email" 
                    required
                    value={formData.email}
                    onChange={(e) => setFormData({...formData, email: e.target.value})}
                    placeholder="agent@nexora.tech"
                    className="w-full bg-[#020617]/50 border border-white/10 rounded-xl px-4 py-3 text-white placeholder:text-slate-600 focus:outline-none focus:border-blue-500/50 focus:ring-1 focus:ring-blue-500/50 transition-all"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  {/* Role */}
                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-slate-400 uppercase tracking-widest pl-1">Role</label>
                    <div className="relative">
                      <select 
                        value={formData.role}
                        onChange={(e) => setFormData({...formData, role: e.target.value})}
                        className="w-full bg-[#020617]/50 border border-white/10 rounded-xl px-4 py-3 text-white appearance-none focus:outline-none focus:border-blue-500/50 transition-all"
                      >
                        <option>Operator</option>
                        {isSuperAdmin && <option>Admin</option>}
                        {isSuperAdmin && <option>Super Admin</option>}
                      </select>
                      <ChevronDown className="w-4 h-4 text-slate-500 absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none" />
                    </div>
                  </div>

                  {/* Clearance */}
                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-slate-400 uppercase tracking-widest pl-1">Clearance</label>
                    <div className="relative">
                      <select 
                        value={formData.clearance}
                        onChange={(e) => setFormData({...formData, clearance: e.target.value})}
                        className="w-full bg-[#020617]/50 border border-white/10 rounded-xl px-4 py-3 text-white appearance-none focus:outline-none focus:border-blue-500/50 transition-all"
                      >
                        <option>Level 1</option>
                        <option>Level 2</option>
                        <option>Level 3</option>
                        {isSuperAdmin && <option>Level 4</option>}
                        {isSuperAdmin && <option>Level 5</option>}
                      </select>
                      <ChevronDown className="w-4 h-4 text-slate-500 absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none" />
                    </div>
                  </div>
                </div>
                
                {/* Notice */}
                <div className="bg-blue-500/10 border border-blue-500/20 rounded-xl p-3 flex gap-3 mt-2">
                  <Lock className="w-5 h-5 text-blue-400 shrink-0" />
                  <p className="text-xs text-slate-300 leading-relaxed">
                    A secure cryptographic login link will be generated and sent to this user's email address automatically.
                  </p>
                </div>
              </div>

              {/* Actions */}
              <div className="pt-4 flex gap-3 justify-end border-t border-white/5">
                <button 
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-5 py-2.5 rounded-xl font-bold text-slate-300 hover:text-white hover:bg-white/5 transition-colors"
                >
                  Cancel
                </button>
                <button 
                  type="submit"
                  disabled={isAdding}
                  className="group relative flex items-center justify-center gap-2 bg-gradient-to-b from-blue-500 to-indigo-600 hover:from-blue-400 hover:to-indigo-500 text-white px-6 py-2.5 rounded-xl font-bold border border-blue-400/30 shadow-[0_0_15px_-3px_rgba(59,130,246,0.4)] disabled:opacity-70 disabled:pointer-events-none transition-all hover:shadow-[0_0_20px_-3px_rgba(59,130,246,0.6)] overflow-hidden"
                >
                  <div className="absolute inset-0 bg-white/20 translate-y-full group-hover:translate-y-0 transition-transform duration-300 ease-out"></div>
                  {isAdding ? (
                     <span className="flex items-center gap-2 relative z-10">
                        <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                        Processing...
                     </span>
                  ) : (
                     <span className="flex items-center gap-2 relative z-10">
                        <CheckCircle2 className="w-5 h-5" />
                        Grant Access
                     </span>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
