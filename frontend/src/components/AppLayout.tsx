import React, { useState, useEffect } from "react";
import { SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";
import { AppSidebar } from "@/components/AppSidebar";
import { AnimatePresence, motion } from "framer-motion";
import { useLocation, useNavigate } from "react-router-dom";
import { Cpu, Zap } from "lucide-react";
import { checkOnDeviceAvailability, isOnDevicePrepared } from "@/ai/deviceModel";

interface AppLayoutProps {
  children: React.ReactNode;
}

const AppLayout = ({ children }: AppLayoutProps) => {
  const location = useLocation();
  const navigate = useNavigate();
  const [deviceStatus, setDeviceStatus] = useState<string>("checking...");

  useEffect(() => {
    checkOnDeviceAvailability().then((status) => {
      setDeviceStatus(status);
    });
  }, [location.pathname]);

  const isReady = deviceStatus === "readily" || isOnDevicePrepared();

  return (
    <SidebarProvider>
      <div className="min-h-screen flex w-full">
        <AppSidebar />
        <div className="flex-1 flex flex-col overflow-hidden">
          <header className="h-14 flex items-center justify-between border-b border-border px-4 shrink-0 bg-background/80 backdrop-blur z-20">
            <div className="flex items-center gap-3">
              <SidebarTrigger className="text-muted-foreground hover:text-foreground" />
              <span className="text-xs font-mono text-muted-foreground hidden sm:inline">
                Kavach AI Remastered • #BuildHybridAI
              </span>
            </div>

            {/* Persistent Hybrid Status Chip */}
            <div className="flex items-center gap-2 shrink-0">
              <button
                onClick={() => navigate("/spike")}
                className={`flex items-center gap-1.5 sm:gap-2 px-2.5 sm:px-3 py-1 rounded-full text-xs font-mono font-medium border transition ${
                  isReady
                    ? "bg-emerald-950/60 border-emerald-700/80 text-emerald-300 hover:bg-emerald-900/60"
                    : "bg-cyan-950/60 border-cyan-700/80 text-cyan-300 hover:bg-cyan-900/60"
                }`}
                title="Click to open Hybrid Inference Spike"
              >
                <Cpu className="h-3.5 w-3.5 shrink-0" />
                <span className="truncate max-w-[120px] sm:max-w-none">
                  {isReady ? "On-Device AI Active" : "Hybrid Mode"}
                </span>
                <span className="hidden lg:inline text-[10px] opacity-75">
                  ({deviceStatus})
                </span>
              </button>

              <button
                onClick={() => navigate("/spike")}
                className="hidden md:flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-cyan-600/20 text-cyan-400 border border-cyan-500/30 hover:bg-cyan-600/30 text-xs font-medium transition"
              >
                <Zap className="h-3 w-3" />
                <span>Test Spike</span>
              </button>
            </div>
          </header>
          <main className="flex-1 overflow-auto">
            <AnimatePresence mode="wait">
              <motion.div
                key={location.pathname}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.22 }}
              >
                {children}
              </motion.div>
            </AnimatePresence>
          </main>
        </div>
      </div>
    </SidebarProvider>
  );
};

export default AppLayout;
