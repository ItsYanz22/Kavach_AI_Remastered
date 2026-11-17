import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { Shield, Swords, Search, Activity, ShieldCheck, Zap, Cpu, Sparkles } from "lucide-react";
import { Card } from "@/components/ui/card";
import CircularProgress from "@/components/CircularProgress";
import { checkOnDeviceAvailability, isOnDevicePrepared } from "@/ai/deviceModel";

const HomePage = () => {
  const navigate = useNavigate();
  const [deviceStatus, setDeviceStatus] = useState<string>("checking...");

  useEffect(() => {
    checkOnDeviceAvailability().then((status) => {
      setDeviceStatus(status);
    });
  }, []);

  return (
    <div className="p-6 md:p-8 max-w-6xl mx-auto space-y-8">
      {/* Hero */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-center space-y-3"
      >
        <div className="flex items-center justify-center gap-3">
          <Shield className="h-10 w-10 text-safe" />
          <h1 className="text-4xl md:text-5xl font-bold text-foreground">
            Kavach <span className="text-safe text-glow-safe">AI</span>{" "}
            <span className="text-xs uppercase px-2 py-0.5 rounded-full border border-safe/40 bg-safe/10 text-safe font-mono align-middle">
              Remastered
            </span>
          </h1>
        </div>
        <p className="text-lg text-muted-foreground font-mono tracking-wider">
          Learn. Detect. Defend.
        </p>
        <p className="text-sm text-cyber">
          Google #BuildHybridAI: Private on-device protection with Chrome Gemini Nano + Cloud AI fallback.
        </p>
      </motion.div>

      {/* Featured: Hybrid AI Engine Card */}
      <motion.div
        initial={{ opacity: 0, scale: 0.98 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ delay: 0.05 }}
        className="rounded-2xl border border-cyan-500/40 bg-gradient-to-r from-cyan-950/40 via-slate-900/80 to-blue-950/40 p-6 md:p-8 shadow-xl relative overflow-hidden"
      >
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6 relative z-10">
          <div className="space-y-2 max-w-xl">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-cyan-500/10 border border-cyan-500/30 text-cyan-400 text-xs font-mono">
              <Sparkles className="h-3.5 w-3.5" />
              <span>Firebase AI Logic • Hybrid Architecture</span>
            </div>
            <h2 className="text-2xl font-bold text-white flex items-center gap-2">
              <Cpu className="h-6 w-6 text-cyan-400" />
              On-Device Gemini Nano Shield
            </h2>
            <p className="text-sm text-slate-300 leading-relaxed">
              Scan suspicious messages directly on your own device without sending raw text to the cloud.
              Heavier tasks run seamlessly via Firebase cloud intelligence.
            </p>
            <div className="flex items-center gap-2 text-xs font-mono text-slate-400 pt-1">
              <span>Local Model Status:</span>
              <span
                className={`px-2 py-0.5 rounded font-bold ${
                  deviceStatus === "readily" || isOnDevicePrepared()
                    ? "bg-emerald-950 text-emerald-400 border border-emerald-800"
                    : deviceStatus === "downloadable"
                    ? "bg-amber-950 text-amber-400 border border-amber-800"
                    : "bg-slate-800 text-slate-300 border border-slate-700"
                }`}
              >
                {deviceStatus.toUpperCase()}
              </span>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row gap-3 w-full md:w-auto shrink-0">
            <button
              onClick={() => navigate("/spike")}
              className="px-5 py-3 rounded-xl bg-cyan-600 hover:bg-cyan-500 text-white font-semibold text-sm transition shadow-lg shadow-cyan-900/30 flex items-center justify-center gap-2"
            >
              <Zap className="h-4 w-4" />
              Launch Hybrid Spike
            </button>
            <button
              onClick={() => navigate("/scam-detector")}
              className="px-5 py-3 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-200 font-semibold text-sm transition flex items-center justify-center gap-2"
            >
              <Search className="h-4 w-4" />
              Scan Messages
            </button>
          </div>
        </div>
      </motion.div>

      {/* Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* War Room */}
        <Card className="p-6 cursor-pointer hover:border-line-active" onClick={() => navigate("/war-room")}>
          <div className="space-y-4">
            <div className="flex items-center gap-3">
              <div className="p-3 rounded-lg bg-danger/10">
                <Swords className="h-6 w-6 text-danger" />
              </div>
              <h2 className="text-xl font-semibold text-foreground">Enter War Room</h2>
            </div>
            <p className="text-muted-foreground text-sm">
              Experience realistic scam simulations with conversational intelligence and score your cyber defense reflexes.
            </p>
            <button className="w-full py-3 rounded-lg bg-danger/20 text-danger font-medium border border-danger/30 hover:bg-danger/30 hover-glow-button transition-all duration-300">
              Start Simulation
            </button>
          </div>
        </Card>

        {/* Scam Detector */}
        <Card className="p-6 cursor-pointer hover:border-line-active" onClick={() => navigate("/scam-detector")}>
          <div className="space-y-4">
            <div className="flex items-center gap-3">
              <div className="p-3 rounded-lg bg-cyber/10">
                <Search className="h-6 w-6 text-cyber" />
              </div>
              <h2 className="text-xl font-semibold text-foreground">Scam Detector</h2>
            </div>
            <p className="text-muted-foreground text-sm">
              Paste SMS or suspicious text to check risk level, threat indicators, and safe next actions.
            </p>
            <button className="w-full py-3 rounded-lg bg-cyber/20 text-cyber font-medium border border-cyber/30 hover:bg-cyber/30 hover-glow-button transition-all duration-300">
              Analyze Message
            </button>
          </div>
        </Card>

        {/* Live Protection */}
        <Card className="p-6">
          <div className="space-y-4">
            <div className="flex items-center gap-3">
              <div className="p-3 rounded-lg bg-safe/10">
                <ShieldCheck className="h-6 w-6 text-safe" />
              </div>
              <h2 className="text-xl font-semibold text-foreground">Live Protection Status</h2>
            </div>
            <div className="flex items-center gap-3">
              <motion.div
                animate={{ scale: [1, 1.3, 1] }}
                transition={{ duration: 2, repeat: Infinity }}
                className="w-4 h-4 rounded-full bg-safe"
                style={{ boxShadow: "0 0 12px hsl(var(--safe))" }}
              />
              <span className="text-safe font-semibold text-lg">Active & Protected</span>
            </div>
            <p className="text-muted-foreground text-sm">
              Hybrid shield active. Privacy protection running locally on this browser.
            </p>
          </div>
        </Card>

        {/* Security Score */}
        <Card className="p-6">
          <div className="space-y-4">
            <div className="flex items-center gap-3">
              <div className="p-3 rounded-lg bg-warning/10">
                <Activity className="h-6 w-6 text-warning" />
              </div>
              <h2 className="text-xl font-semibold text-foreground">Security Health Score</h2>
            </div>
            <div className="flex justify-center py-2">
              <CircularProgress value={92} color="hsl(var(--warning))" label="Defense Level" />
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
};

export default HomePage;
