"use client";

import React, { useState } from "react";
import Logo from "@/components/ui/Logo";
import ThemeToggle from "@/components/ui/ThemeToggle";
import { useAuth } from "@/context/AuthContext";
import { Shield, Lock, ArrowRight, Eye, EyeOff, Mail, Fingerprint } from "lucide-react";

export default function LoginPage() {
  const { login } = useAuth();
  const [isLoading, setIsLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) return;
    
    setIsLoading(true);
    setError("");
    
    try {
      const res = await login(email, password);
      setIsLoading(false);
      if (!res.success) {
        setError(res.error || "Authentication failed.");
      }
    } catch (err) {
      setIsLoading(false);
      setError("An unexpected network error occurred.");
    }
  };

  return (
    <div className="w-full flex-1 min-h-screen bg-[var(--background)] text-[var(--foreground)] flex items-center justify-center relative overflow-hidden font-sans p-6">
      
      {/* Dynamic Background */}
      <div className="absolute inset-0 z-0 flex items-center justify-center pointer-events-none">
        <div className="absolute top-[20%] left-[10%] w-[40rem] h-[40rem] bg-[var(--secondary)]/10 rounded-full blur-[150px] animate-pulse mix-blend-screen"></div>
        <div className="absolute bottom-[20%] right-[10%] w-[35rem] h-[35rem] bg-[var(--primary)]/10 rounded-full blur-[120px] mix-blend-screen"></div>
        <div className="absolute inset-0 opacity-20 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')] mix-blend-overlay"></div>
      </div>

      <div className="absolute right-6 top-6 z-20">
        <ThemeToggle />
      </div>

      <div className="w-full max-w-md relative z-10 animate-in fade-in zoom-in duration-500">
        {/* Glass Card */}
        <div className="bg-[var(--card)]/80 backdrop-blur-3xl rounded-3xl border border-[var(--border)] shadow-[0_0_80px_rgba(0,123,255,0.15)] overflow-hidden">
          
          <div className="p-10 pb-8 flex flex-col items-center">
            <Logo className="w-24 h-24 mb-6 shadow-blue-500/50" showText={false} />
            <h2 className="text-3xl font-black brand-text-gradient mb-2 tracking-tight">Nexora Auth</h2>
            <p className="text-[var(--muted)] text-sm text-center">Verify your identity to access the intelligence matrix.</p>
          </div>

          <form onSubmit={handleLogin} className="px-10 pb-10 space-y-5">
            
            {/* Email Field */}
            <div className="space-y-1">
              <label className="text-xs font-semibold text-[var(--muted)] uppercase tracking-wider pl-1">Target Email</label>
              <div className="relative group">
                <div className="absolute -inset-0.5 brand-gradient rounded-2xl blur opacity-20 group-focus-within:opacity-60 transition duration-500"></div>
                <div className="relative flex items-center bg-[var(--background)]/80 backdrop-blur-xl rounded-2xl border border-[var(--border)] overflow-hidden px-4 py-3.5">
                  <Mail className="w-5 h-5 text-[var(--muted)] group-focus-within:text-[var(--primary)] transition-colors" />
                  <input 
                    type="email" 
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="agent@nexora.tech"
                    className="w-full bg-transparent pl-3 text-[var(--foreground)] placeholder:text-[var(--muted)] focus:outline-none"
                    required
                  />
                </div>
              </div>
            </div>

            {/* Password Field */}
            <div className="space-y-1">
              <div className="flex items-center justify-between pl-1">
                <label className="text-xs font-semibold text-[var(--muted)] uppercase tracking-wider">Security Key</label>
                <a href="#" className="text-xs text-[var(--primary)] hover:text-[var(--secondary)] transition-colors">Forgot key?</a>
              </div>
              <div className="relative group">
                <div className="absolute -inset-0.5 brand-gradient rounded-2xl blur opacity-20 group-focus-within:opacity-60 transition duration-500"></div>
                <div className="relative flex items-center bg-[var(--background)]/80 backdrop-blur-xl rounded-2xl border border-[var(--border)] overflow-hidden px-4 py-3.5">
                  <Lock className="w-5 h-5 text-[var(--muted)] group-focus-within:text-[var(--primary)] transition-colors" />
                  <input 
                    type={showPassword ? "text" : "password"} 
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter passphrase..."
                    className="w-full bg-transparent pl-3 pr-10 text-[var(--foreground)] placeholder:text-[var(--muted)] focus:outline-none tracking-wide"
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-4 text-[var(--muted)] hover:text-[var(--primary)] transition-colors focus:outline-none"
                  >
                    {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                  </button>
                </div>
              </div>
            </div>

            {error && (
              <div className="p-4 rounded-2xl bg-rose-500/10 border border-rose-500/20 text-rose-400 text-sm text-center font-medium animate-in fade-in duration-300">
                {error}
              </div>
            )}

            {/* Submit Button */}
            <button 
              type="submit"
              disabled={isLoading}
              className="group relative w-full flex items-center justify-center gap-3 py-4 rounded-2xl brand-gradient text-white font-bold text-lg shadow-lg hover:shadow-blue-500/40 hover:-translate-y-0.5 transition-all active:scale-[0.98] disabled:opacity-70 disabled:pointer-events-none disabled:transform-none mt-4 overflow-hidden"
            >
              <div className="absolute inset-0 bg-white/20 translate-y-full group-hover:translate-y-0 transition-transform duration-300 ease-out"></div>
              {isLoading ? (
                <span className="flex items-center gap-3 relative z-10">
                  <span className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></span>
                  Authenticating...
                </span>
              ) : (
                <span className="flex items-center gap-3 relative z-10">
                  <Fingerprint className="w-5 h-5" />
                  Initialize Link
                  <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
                </span>
              )}
            </button>
          </form>

          {/* Footer */}
          <div className="bg-[var(--background)]/60 py-4 border-t border-[var(--border)] flex items-center justify-center gap-2 text-[var(--muted)] text-xs font-medium">
            <Shield className="w-3.5 h-3.5 text-green-500/70" />
            <span>256-bit AES Encrypted Connection</span>
          </div>
        </div>
      </div>
    </div>
  );
}
