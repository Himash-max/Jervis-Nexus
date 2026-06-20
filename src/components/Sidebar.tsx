/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from "react";
import {
  FolderKanban,
  Plus,
  Trash2,
  Edit2,
  FolderOpen,
  Sparkles,
  Layers,
  CheckCircle2,
  ArrowRight,
  MessageSquare
} from "lucide-react";
import { Workspace } from "../types";

interface SidebarProps {
  workspaces: Workspace[];
  activeWorkspaceId: string;
  onSelectWorkspace: (id: string) => void;
  onNewWorkspace: (name?: string, desc?: string) => void;
  onDeleteWorkspace: (id: string) => void;
  onRenameWorkspace: (id: string, newName: string) => void;
  onTriggerTemplate: (templatePrompt: string) => void;
  isOpen: boolean;
  onClose: () => void;
}

export default function Sidebar({
  workspaces,
  activeWorkspaceId,
  onSelectWorkspace,
  onNewWorkspace,
  onDeleteWorkspace,
  onRenameWorkspace,
  onTriggerTemplate,
  isOpen,
  onClose,
}: SidebarProps) {
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editName, setEditName] = useState("");

  const handleStartRename = (workspace: Workspace, e: React.MouseEvent) => {
    e.stopPropagation();
    setEditingId(workspace.id);
    setEditName(workspace.name);
  };

  const handleSaveRename = (id: string, e: React.FormEvent) => {
    e.preventDefault();
    if (editName.trim()) {
      onRenameWorkspace(id, editName.trim());
    }
    setEditingId(null);
  };

  const templates = [
    {
      title: "Anime Stream Site",
      prompt: "Build a professional anime streaming website inspired by Netflix and YouTube.",
      category: "Full Stack",
    },
    {
      title: "SaaS Landing Page",
      prompt: "Design a high-converting, modern dark landing page with interactive canvas elements for a luxury SaaS tool.",
      category: "UI/UX & Frontend",
    },
    {
      title: "Secure API Setup",
      prompt: "Architect a secure distributed backend system using Node, Redis, PostgreSQL, and Google Cloud endpoints.",
      category: "Infra & Security",
    },
    {
      title: "Offline Markdown Editor",
      prompt: "Create an offline-first premium markdown document manager using local state storage and instant sync capabilities.",
      category: "Product",
    },
  ];

  return (
    <>
      {/* Background Dim Backdrop for Mobile browsers */}
      {isOpen && (
        <div
          onClick={onClose}
          className="fixed inset-0 bg-black/60 backdrop-blur-sm z-40 md:hidden"
        />
      )}

      {/* Styled Nav Sidebar drawer layout */}
      <aside
        className={`fixed md:sticky top-0 left-0 bottom-0 w-72 bg-bg-secondary border-r border-white/5 flex flex-col z-50 transition-transform duration-300 ${
          isOpen ? "translate-x-0" : "-translate-x-full md:translate-x-0"
        } h-screen`}
      >
        {/* Workspace Title Logo */}
        <div className="h-16 px-5 border-b border-white/5 flex items-center justify-between flex-shrink-0">
          <div className="flex items-center gap-2">
            <Layers className="w-5 h-5 text-accent-blue" />
            <span className="font-bold font-display text-[15px] text-neutral-100 tracking-tight">
              Workspaces Hub
            </span>
          </div>
          <button
            onClick={() => onNewWorkspace()}
            className="p-1 px-1.5 rounded bg-accent-blue/10 hover:bg-accent-blue/20 text-accent-blue border border-accent-blue/20 transition-all flex items-center gap-0.5 active:scale-95"
            title="Create New Project"
          >
            <Plus className="w-3.5 h-3.5" />
            <span className="text-[10px] uppercase font-bold tracking-wider font-mono">New</span>
          </button>
        </div>

        {/* Directory/Workspace List Panel */}
        <div className="flex-1 overflow-y-auto px-3.5 py-4 space-y-5">
          <div>
            <h3 className="text-[10px] font-bold tracking-widest font-mono text-neutral-500 uppercase px-1.5 mb-2.5 flex items-center gap-1">
              <FolderKanban className="w-3.5 h-3.5" />
              Active Workspace Tasks
            </h3>

            <div className="space-y-1">
              {workspaces.map((ws) => {
                const isActive = ws.id === activeWorkspaceId;
                const isEditing = ws.id === editingId;

                return (
                  <div
                    key={ws.id}
                    onClick={() => onSelectWorkspace(ws.id)}
                    className={`group w-full text-left p-2.5 rounded-xl border transition-all flex items-center justify-between cursor-pointer ${
                      isActive
                        ? "bg-gradient-to-r from-accent-blue/10 to-accent-purple/5 border-accent-blue/30 text-white"
                        : "bg-transparent border-transparent hover:bg-white/5 text-neutral-300"
                    }`}
                  >
                    <div className="flex items-center gap-2.5 min-w-0 flex-1">
                      <FolderOpen className={`w-4 h-4 flex-shrink-0 ${
                        isActive ? "text-accent-blue" : "text-neutral-500"
                      }`} />

                      {isEditing ? (
                        <form
                          onSubmit={(e) => handleSaveRename(ws.id, e)}
                          className="flex-1 min-w-0"
                        >
                          <input
                            type="text"
                            value={editName}
                            onChange={(e) => setEditName(e.target.value)}
                            onBlur={() => setEditingId(null)}
                            className="w-full bg-black/60 border border-accent-blue/40 text-xs px-1.5 py-0.5 rounded text-white font-mono focus:outline-none"
                            autoFocus
                            onClick={(e) => e.stopPropagation()}
                          />
                        </form>
                      ) : (
                        <div className="truncate">
                          <p className="text-xs font-semibold leading-none truncate mb-1">
                            {ws.name}
                          </p>
                          <span className="text-[9px] text-neutral-500 font-mono truncate block">
                            {ws.messages.filter(m => m.sender !== "system").length} messages • {ws.prunedMessageCount ? `${ws.prunedMessageCount} pruned` : "Full Context"}
                          </span>
                        </div>
                      )}
                    </div>

                    {/* Editing & Deletion handlers */}
                    {!isEditing && (
                      <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity ml-1 flex-shrink-0">
                        <button
                          onClick={(e) => handleStartRename(ws, e)}
                          className="p-1 rounded hover:bg-white/10 text-neutral-400 hover:text-white"
                          title="Rename Workspace"
                        >
                          <Edit2 className="w-3 h-3" />
                        </button>
                        {workspaces.length > 1 && (
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              onDeleteWorkspace(ws.id);
                            }}
                            className="p-1 rounded hover:bg-red-500/10 text-neutral-500 hover:text-red-400"
                            title="Delete Workspace"
                          >
                            <Trash2 className="w-3 h-3" />
                          </button>
                        )}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          {/* Quick Brainstorming Template Prompts */}
          <div>
            <h3 className="text-[10px] font-bold tracking-widest font-mono text-neutral-500 uppercase px-1.5 mb-2.5 flex items-center gap-1">
              <Sparkles className="w-3.5 h-3.5 text-accent-success" />
              Brainstorm Templates
            </h3>

            <div className="space-y-2">
              {templates.map((tpl, idx) => (
                <button
                  key={idx}
                  onClick={() => onTriggerTemplate(tpl.prompt)}
                  className="w-full text-left p-2.5 rounded-xl bg-black/30 border border-white/5 hover:border-accent-blue/30 hover:bg-black/50 transition-all flex flex-col group active:scale-[0.98]"
                >
                  <div className="flex items-center justify-between w-full mb-1">
                    <span className="text-[9px] font-mono uppercase bg-accent-blue/10 border border-accent-blue/20 text-accent-blue px-1.5 py-0.5 rounded-md font-medium">
                      {tpl.category}
                    </span>
                    <ArrowRight className="w-3 h-3 text-neutral-600 group-hover:text-accent-blue transition-colors group-hover:translate-x-0.5" />
                  </div>
                  <h4 className="text-[11px] font-semibold text-neutral-100 mb-0.5 group-hover:text-white">
                    {tpl.title}
                  </h4>
                  <p className="text-[10px] text-neutral-400 font-sans line-clamp-2 leading-relaxed">
                    {tpl.prompt}
                  </p>
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Footer info displaying creator user identity */}
        <div className="p-4 border-t border-white/5 bg-black/20 flex-shrink-0 font-mono text-[10px] text-neutral-500 flex flex-col gap-1 tracking-wider">
          <div className="flex items-center gap-1 text-neutral-400">
            <span className="w-1.5 h-1.5 rounded-full bg-accent-success animate-pulse" />
            <span>Developer Sandbox Connected</span>
          </div>
          <div>Port 3000 Ingress</div>
        </div>
      </aside>
    </>
  );
}
