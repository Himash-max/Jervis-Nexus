/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from "react";
import {
  X,
  Settings,
  Sliders,
  Database,
  Download,
  Terminal,
  Palette,
  Eye,
  EyeOff,
  User,
  Trash2,
  ListRestart
} from "lucide-react";
import { AgentProfile, Workspace } from "../types";

interface ControlPanelProps {
  onClose: () => void;
  workspaceMemoryThreshold: number; // summarize after how many messages
  setWorkspaceMemoryThreshold: (val: number) => void;
  maxRounds: number; // automatic discussion rounds
  setMaxRounds: (val: number) => void;
  onClearWorkspace: () => void;
  onExportMarkdown: () => void;
  onExportJson: () => void;
  agent1Profile: AgentProfile;
  agent2Profile: AgentProfile;
  onChangeAgentProfile: (id: "jervis1" | "jervis2", updates: Partial<AgentProfile>) => void;
}

export default function ControlPanel({
  onClose,
  workspaceMemoryThreshold,
  setWorkspaceMemoryThreshold,
  maxRounds,
  setMaxRounds,
  onClearWorkspace,
  onExportMarkdown,
  onExportJson,
  agent1Profile,
  agent2Profile,
  onChangeAgentProfile,
}: ControlPanelProps) {
  const [activeTab, setActiveTab] = useState<"system" | "profiles" | "export">("system");
  const [showKeys, setShowKeys] = useState(false);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Dim backdrop */}
      <div onClick={onClose} className="fixed inset-0 bg-black/85 backdrop-blur-md" />

      {/* Main glass panel */}
      <div className="relative w-full max-w-lg bg-card-dark border border-white/10 rounded-2xl overflow-hidden shadow-2xl flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="px-5 py-4 border-b border-white/5 flex items-center justify-between bg-black/40">
          <div className="flex items-center gap-2">
            <Settings className="w-5 h-5 text-accent-blue animate-spin" style={{ animationDuration: "10s" }} />
            <div>
              <h2 className="text-sm font-bold font-display uppercase tracking-wider text-white">
                Nexus Settings & Config
              </h2>
              <p className="text-[10px] text-neutral-400 font-mono">
                Jervis Nexus System Core
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded-lg hover:bg-white/10 text-neutral-400 hover:text-white"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tab Selection */}
        <div className="flex border-b border-white/5 bg-black/20 text-xs font-mono">
          <button
            onClick={() => setActiveTab("system")}
            className={`flex-1 py-3 text-center border-b-2 transition-all font-medium ${
              activeTab === "system"
                ? "border-accent-blue text-accent-blue bg-white/5"
                : "border-transparent text-neutral-400 hover:text-white"
            }`}
          >
            System Tuning
          </button>
          <button
            onClick={() => setActiveTab("profiles")}
            className={`flex-1 py-3 text-center border-b-2 transition-all font-medium ${
              activeTab === "profiles"
                ? "border-accent-purple text-accent-purple bg-white/5"
                : "border-transparent text-neutral-400 hover:text-white"
            }`}
          >
            Agent Profiles
          </button>
          <button
            onClick={() => setActiveTab("export")}
            className={`flex-1 py-3 text-center border-b-2 transition-all font-medium ${
              activeTab === "export"
                ? "border-accent-success text-accent-success bg-white/5"
                : "border-transparent text-neutral-400 hover:text-white"
            }`}
          >
            Data Utility
          </button>
        </div>

        {/* Body content */}
        <div className="flex-1 overflow-y-auto p-5 text-neutral-200">
          {activeTab === "system" && (
            <div className="space-y-5">
              {/* Sliding Window Trigger limit */}
              <div className="bg-black/20 p-4 rounded-xl border border-white/5">
                <label className="text-xs font-bold font-mono uppercase text-accent-blue tracking-wide flex items-center gap-2 mb-2">
                  <Database className="w-3.5 h-3.5" />
                  Sliding memory window threshold
                </label>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-[11px] text-neutral-400">
                    Auto-summarize old logs after:
                  </span>
                  <span className="text-xs font-bold font-mono text-white bg-accent-blue/10 border border-accent-blue/20 px-2 py-0.5 rounded-md">
                    {workspaceMemoryThreshold} Messages
                  </span>
                </div>
                <input
                  type="range"
                  min="4"
                  max="20"
                  step="2"
                  value={workspaceMemoryThreshold}
                  onChange={(e) => setWorkspaceMemoryThreshold(parseInt(e.target.value))}
                  className="w-full h-1.5 bg-neutral-800 rounded-lg appearance-none cursor-pointer accent-accent-blue focus:outline-none"
                />
                <p className="text-[10px] text-neutral-400 mt-2 font-sans leading-normal">
                  Prunes older conversational rounds to automatically prevent context overflow limits while generating a beautiful rolling system-prompt consensus.
                </p>
              </div>

              {/* Discussion Rounds */}
              <div className="bg-black/20 p-4 rounded-xl border border-white/5">
                <label className="text-xs font-bold font-mono uppercase text-accent-purple tracking-wide flex items-center gap-2 mb-2">
                  <Sliders className="w-3.5 h-3.5" />
                  Auto collaboration rounds
                </label>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-[11px] text-neutral-400">
                    Max consecutive replies:
                  </span>
                  <span className="text-xs font-bold font-mono text-white bg-accent-purple/10 border border-accent-purple/20 px-2 py-0.5 rounded-md">
                    {maxRounds} Rounds
                  </span>
                </div>
                <input
                  type="range"
                  min="1"
                  max="10"
                  step="1"
                  value={maxRounds}
                  onChange={(e) => setMaxRounds(parseInt(e.target.value))}
                  className="w-full h-1.5 bg-neutral-800 rounded-lg appearance-none cursor-pointer accent-accent-purple focus:outline-none"
                />
                <p className="text-[10px] text-neutral-400 mt-2 font-sans leading-normal">
                  Sets how many rounds of collaborative backend debate and styling proposal exchanges happen consecutively before prompting user input.
                </p>
              </div>
            </div>
          )}

          {activeTab === "profiles" && (
            <div className="space-y-4">
              {/* Jervis 1 Profile Editing */}
              <div className="bg-black/20 p-4 border-l-4 border-accent-blue rounded-xl border border-white/5">
                <div className="flex items-center gap-2 mb-2">
                  <Terminal className="w-4 h-4 text-accent-blue" />
                  <span className="text-xs font-bold font-display text-white uppercase tracking-wider">
                    Senior Full Stack Architect
                  </span>
                </div>
                <div className="space-y-2.5">
                  <div>
                    <label className="block text-[10px] text-neutral-500 font-mono uppercase mb-0.5">
                      Spec Identity Name
                    </label>
                    <input
                      type="text"
                      className="w-full bg-black/40 border border-white/5 rounded px-2.5 py-1 text-xs text-white uppercase focus:border-accent-blue focus:outline-none"
                      value={agent1Profile.name}
                      onChange={(e) =>
                        onChangeAgentProfile("jervis1", { name: e.target.value })
                      }
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] text-neutral-500 font-mono uppercase mb-0.5">
                      Operational Profile Role
                    </label>
                    <input
                      type="text"
                      className="w-full bg-black/40 border border-white/5 rounded px-2.5 py-1 text-xs text-white focus:border-accent-blue focus:outline-none"
                      value={agent1Profile.role}
                      onChange={(e) =>
                        onChangeAgentProfile("jervis1", { role: e.target.value })
                      }
                    />
                  </div>
                </div>
              </div>

              {/* Jervis 2 Profile Editing */}
              <div className="bg-black/20 p-4 border-l-4 border-accent-purple rounded-xl border border-white/5">
                <div className="flex items-center gap-2 mb-2">
                  <Palette className="w-4 h-4 text-accent-purple" />
                  <span className="text-xs font-bold font-display text-white uppercase tracking-wider">
                    Senior UI/UX Coordinator
                  </span>
                </div>
                <div className="space-y-2.5">
                  <div>
                    <label className="block text-[10px] text-neutral-500 font-mono uppercase mb-0.5">
                      Spec Identity Name
                    </label>
                    <input
                      type="text"
                      className="w-full bg-black/40 border border-white/5 rounded px-2.5 py-1 text-xs text-white uppercase focus:border-accent-purple focus:outline-none"
                      value={agent2Profile.name}
                      onChange={(e) =>
                        onChangeAgentProfile("jervis2", { name: e.target.value })
                      }
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] text-neutral-500 font-mono uppercase mb-0.5">
                      Operational Profile Role
                    </label>
                    <input
                      type="text"
                      className="w-full bg-black/40 border border-white/5 rounded px-2.5 py-1 text-xs text-white focus:border-accent-purple focus:outline-none"
                      value={agent2Profile.role}
                      onChange={(e) =>
                        onChangeAgentProfile("jervis2", { role: e.target.value })
                      }
                    />
                  </div>
                </div>
              </div>
            </div>
          )}

          {activeTab === "export" && (
            <div className="space-y-4">
              {/* Exporters and Cleaner */}
              <div className="space-y-3">
                <h3 className="text-xs font-bold font-mono uppercase text-accent-success tracking-wider">
                  Transfer & Archiving utilities
                </h3>

                <button
                  onClick={onExportMarkdown}
                  className="w-full bg-black/30 border border-white/5 hover:border-accent-success/30 hover:bg-black/50 p-3 rounded-xl flex items-center justify-between text-left transition-all active:scale-95 group"
                >
                  <div className="flex items-center gap-3">
                    <div className="p-2 rounded bg-accent-success/15 text-accent-success">
                      <Download className="w-4 h-4" />
                    </div>
                    <div>
                      <p className="text-xs font-bold text-neutral-100">
                        Export as Markdown
                      </p>
                      <p className="text-[10px] text-neutral-400">
                        Saves chat log with formatted agent titles and code blocks.
                      </p>
                    </div>
                  </div>
                </button>

                <button
                  onClick={onExportJson}
                  className="w-full bg-black/30 border border-white/5 hover:border-accent-success/30 hover:bg-black/50 p-3 rounded-xl flex items-center justify-between text-left transition-all active:scale-95 group"
                >
                  <div className="flex items-center gap-3">
                    <div className="p-2 rounded bg-accent-success/15 text-accent-success">
                      <Download className="w-4 h-4" />
                    </div>
                    <div>
                      <p className="text-xs font-bold text-neutral-100">
                        Backup Workspace JSON
                      </p>
                      <p className="text-[10px] text-neutral-400">
                        Saves a restoreable JSON backup parameters file.
                      </p>
                    </div>
                  </div>
                </button>
              </div>

              <div className="pt-4 border-t border-white/5">
                <h3 className="text-xs font-bold font-mono uppercase text-red-400 tracking-wider mb-2">
                  Destructive Admin Operations
                </h3>
                <button
                  onClick={() => {
                    if (confirm("Are you sure you want to completely wipe the message history of this project? This is irreversible.")) {
                      onClearWorkspace();
                      onClose();
                    }
                  }}
                  className="w-full py-2.5 rounded-xl border border-red-500/20 bg-red-500/10 text-red-400 hover:bg-red-500/20 active:scale-95 text-xs font-medium font-mono flex items-center justify-center gap-1.5 transition-all"
                >
                  <Trash2 className="w-4 h-4" />
                  WIPE WORKSPACE LOG HISTORY
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="px-5 py-3 border-t border-white/5 bg-black/40 flex items-center justify-between text-[10px] text-neutral-400 font-mono flex-shrink-0">
          <div>Workspace Connected</div>
          <div>V3.5.5 LTS</div>
        </div>
      </div>
    </div>
  );
}
