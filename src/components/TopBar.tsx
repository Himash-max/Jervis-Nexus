/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from "react";
import { Bot, Terminal, Palette, Settings, Menu, PlusCircle, RefreshCw } from "lucide-react";

interface TopBarProps {
  jervis1Status: "idle" | "typing" | "online" | "offline";
  jervis2Status: "idle" | "typing" | "online" | "offline";
  onOpenSettings: () => void;
  onToggleSidebar: () => void;
  onNewWorkspace: () => void;
  activeWorkspaceName: string;
}

export default function TopBar({
  jervis1Status,
  jervis2Status,
  onOpenSettings,
  onToggleSidebar,
  onNewWorkspace,
  activeWorkspaceName,
}: TopBarProps) {
  return (
    <header className="fixed top-0 left-0 right-0 h-16 glass-header z-40 px-4 flex items-center justify-between">
      {/* Left side: Menu toggle & Title Logo */}
      <div className="flex items-center gap-3">
        <button
          onClick={onToggleSidebar}
          className="p-1.5 rounded-lg hover:bg-white/10 active:scale-95 transition-all text-neutral-300 md:hidden"
          title="Toggle Workspaces"
          id="toggle_sidebar_btn"
        >
          <Menu className="w-5 h-5" />
        </button>

        <div className="flex items-center gap-2">
          <div className="relative">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-accent-blue to-accent-purple p-0.5 flex items-center justify-center shadow-lg shadow-accent-blue/10 animate-pulse">
              <Bot className="w-5 h-5 text-white" />
            </div>
            <span className="absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 bg-accent-success rounded-full border-2 border-bg-dark" />
          </div>
          <div>
            <h1 className="text-[15px] font-bold font-display tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-white via-neutral-100 to-neutral-400">
              Jervis Nexus
            </h1>
            <div className="text-[10px] text-neutral-400 font-mono tracking-wider">
              {activeWorkspaceName}
            </div>
          </div>
        </div>
      </div>

      {/* Center: Agent Online Indicators */}
      <div className="hidden sm:flex items-center gap-5 font-mono text-xs">
        {/* Jervis 1 Status */}
        <div className="flex items-center gap-2 bg-neutral-900/40 border border-white/5 px-2.5 py-1 rounded-full">
          <div className="relative">
            <div className="w-5 h-5 rounded-md bg-accent-blue/20 flex items-center justify-center text-accent-blue">
              <Terminal className="w-3 h-3" />
            </div>
            {jervis1Status === "typing" && (
              <span className="absolute -top-0.5 -right-0.5 w-1.5 h-1.5 bg-accent-success rounded-full animate-ping" />
            )}
          </div>
          <span className="text-neutral-300 text-[11px] font-medium">Jervis 1</span>
          <span className="flex items-center gap-1">
            <span className={`w-1.5 h-1.5 rounded-full ${
              jervis1Status === "offline" ? "bg-red-500" : "bg-accent-success"
            }`} />
            <span className="text-[9px] text-neutral-500 uppercase">
              {jervis1Status === "typing" ? "typing" : jervis1Status}
            </span>
          </span>
        </div>

        {/* Jervis 2 Status */}
        <div className="flex items-center gap-2 bg-neutral-900/40 border border-white/5 px-2.5 py-1 rounded-full">
          <div className="relative">
            <div className="w-5 h-5 rounded-md bg-accent-purple/20 flex items-center justify-center text-accent-purple">
              <Palette className="w-3 h-3" />
            </div>
            {jervis2Status === "typing" && (
              <span className="absolute -top-0.5 -right-0.5 w-1.5 h-1.5 bg-accent-success rounded-full animate-ping" />
            )}
          </div>
          <span className="text-neutral-300 text-[11px] font-medium">Jervis 2</span>
          <span className="flex items-center gap-1">
            <span className={`w-1.5 h-1.5 rounded-full ${
              jervis2Status === "offline" ? "bg-red-500" : "bg-accent-success"
            }`} />
            <span className="text-[9px] text-neutral-500 uppercase">
              {jervis2Status === "typing" ? "typing" : jervis2Status}
            </span>
          </span>
        </div>
      </div>

      {/* Right side: Quick actions */}
      <div className="flex items-center gap-1.5">
        <button
          onClick={onNewWorkspace}
          className="p-2 rounded-lg text-neutral-400 hover:text-white hover:bg-white/5 active:scale-95 transition-all text-sm hidden sm:flex items-center gap-1"
          title="New Project Workspace"
          id="new_workspace_top_btn"
        >
          <PlusCircle className="w-4 h-4 text-accent-success" />
          <span className="text-xs">New Project</span>
        </button>

        <button
          onClick={onOpenSettings}
          className="p-2 rounded-lg text-neutral-400 hover:text-white hover:bg-white/5 active:scale-95 transition-all"
          title="Nexus System Settings"
          id="settings_toggle_btn"
        >
          <Settings className="w-4 h-4" />
        </button>
      </div>
    </header>
  );
}
