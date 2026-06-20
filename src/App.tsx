/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef } from "react";
import {
  Send,
  Square,
  Play,
  RotateCcw,
  Search,
  BookOpen,
  FolderPlus,
  ArrowDownCircle,
  AlertCircle,
  Download,
  Upload,
  Bot
} from "lucide-react";
import TopBar from "./components/TopBar";
import Sidebar from "./components/Sidebar";
import MessageItem from "./components/MessageItem";
import TypingIndicator from "./components/TypingIndicator";
import ControlPanel from "./components/ControlPanel";
import { Message, Workspace, AgentProfile } from "./types";

// Dynamic responsive auto-expand textarea hooks or utils
const defaultAgent1: AgentProfile = {
  id: "jervis1",
  name: "🧠 Jervis 1",
  role: "Senior Full Stack Engineer",
  avatar: "🤖",
  color: "text-accent-blue",
  bgColor: "bg-accent-blue/10",
  description: "Senior Full Stack Architect specializing in database schemas, node optimization, security APIs, and production deployment.",
  specialties: ["SQL/NoSQL", "Express/API Design", "Security & Encryption", "Horizontal Scaling"]
};

const defaultAgent2: AgentProfile = {
  id: "jervis2",
  name: "🎨 Jervis 2",
  role: "Senior UI/UX Coordinator",
  avatar: "🎨",
  color: "text-accent-purple",
  bgColor: "bg-accent-purple/10",
  description: "Product design architect focused on bento visual layouts, tactile animations, visual design systems, and responsive guidelines.",
  specialties: ["Responsive layouts", "Design systems", "Tailwind styling", "Accessibility compliance"]
};

export default function App() {
  // State: List of current workspaces from LocalStorage
  const [workspaces, setWorkspaces] = useState<Workspace[]>(() => {
    const saved = localStorage.getItem("jervis_nexus_workspaces");
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (err) {
        console.error("Failed to parse workspaces:", err);
      }
    }

    // Default template workspace list to onboarding users nicely
    const defaultId = "onboarding-discussion";
    return [
      {
        id: defaultId,
        name: "Anime Streaming App",
        description: "Brainstorming a modern anime streaming workspace design",
        messages: [
          {
            id: "msg-0",
            sender: "system",
            senderName: "Nexus Core",
            content: "Welcome to Jervis Nexus. Ask a question, mention specific agents (e.g., '@jervis1' or '@jervis2') or select a brainstorming template in the sidebar to begin collaborating.",
            timestamp: "12:00"
          },
          {
            id: "msg-1",
            sender: "jervis1",
            senderName: "🧠 Jervis 1",
            content: "Greetings team! Jervis 1 here, Senior Full Stack Engineer. I am fully loaded and ready to code high-performance server structures, optimize horizontal system pipelines, configure database schemas, and establish absolute API safety parameters.",
            timestamp: "12:01"
          },
          {
            id: "msg-2",
            sender: "jervis2",
            senderName: "🎨 Jervis 2",
            content: "Hi there! Jervis 2, Senior Product Designer and UI architect. I am excited to collaborate on designing high-fidelity layouts, premium color palettes, user-centric bento grids, and smooth motion animations aligned with top-tier accessibility standards.",
            timestamp: "12:02"
          }
        ],
        summary: null,
        prunedMessageCount: 0,
        createdAt: new Date().toISOString()
      }
    ];
  });

  const [activeWorkspaceId, setActiveWorkspaceId] = useState<string>(() => {
    return workspaces[0]?.id || "";
  });

  // System Configurations
  const [workspaceMemoryThreshold, setWorkspaceMemoryThreshold] = useState<number>(() => {
    const saved = localStorage.getItem("jervis_nexus_memory_threshold");
    return saved ? parseInt(saved) : 10;
  });

  const [maxRounds, setMaxRounds] = useState<number>(() => {
    const saved = localStorage.getItem("jervis_nexus_max_rounds");
    return saved ? parseInt(saved) : 4;
  });

  // Agent profiles
  const [agent1Profile, setAgent1Profile] = useState<AgentProfile>(() => {
    const saved = localStorage.getItem("jervis_nexus_agent1_profile");
    return saved ? JSON.parse(saved) : defaultAgent1;
  });

  const [agent2Profile, setAgent2Profile] = useState<AgentProfile>(() => {
    const saved = localStorage.getItem("jervis_nexus_agent2_profile");
    return saved ? JSON.parse(saved) : defaultAgent2;
  });

  // Open / Close Panels
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);

  // Chat parameters
  const [userInputValue, setUserInputValue] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const [isGenerating, setIsGenerating] = useState(false);
  const [generatingAgent, setGeneratingAgent] = useState<"jervis1" | "jervis2" | null>(null);
  const [currentRoundCount, setCurrentRoundCount] = useState(0);
  const [apiError, setApiError] = useState<string | null>(null);

  // Auto-scroll anchor ref
  const chatEndRef = useRef<HTMLDivElement>(null);
  // Keep track of current generating state via ref to handle clean stops/interruptions
  const abortControllerRef = useRef<AbortController | null>(null);
  const stopDiscussionRef = useRef<boolean>(false);

  // Save changes to LocalStorage
  useEffect(() => {
    localStorage.setItem("jervis_nexus_workspaces", JSON.stringify(workspaces));
  }, [workspaces]);

  useEffect(() => {
    localStorage.setItem("jervis_nexus_memory_threshold", workspaceMemoryThreshold.toString());
  }, [workspaceMemoryThreshold]);

  useEffect(() => {
    localStorage.setItem("jervis_nexus_max_rounds", maxRounds.toString());
  }, [maxRounds]);

  useEffect(() => {
    localStorage.setItem("jervis_nexus_agent1_profile", JSON.stringify(agent1Profile));
  }, [agent1Profile]);

  useEffect(() => {
    localStorage.setItem("jervis_nexus_agent2_profile", JSON.stringify(agent2Profile));
  }, [agent2Profile]);

  // Scroll to bottom on updates
  const scrollToBottom = (behavior: ScrollBehavior = "smooth") => {
    chatEndRef.current?.scrollIntoView({ behavior });
  };

  useEffect(() => {
    scrollToBottom();
  }, [workspaces, activeWorkspaceId, generatingAgent]);

  // Retrieve current active workspace
  const activeWorkspace = workspaces.find((ws) => ws.id === activeWorkspaceId) || workspaces[0];

  useEffect(() => {
    if (activeWorkspace) {
      setSearchQuery("");
    }
  }, [activeWorkspaceId]);

  // Helper formatting for timestamps
  const getFormattedTime = () => {
    const date = new Date();
    const hrs = String(date.getHours()).padStart(2, "0");
    const mns = String(date.getMinutes()).padStart(2, "0");
    return `${hrs}:${mns}`;
  };

  // Create a new blank Workspace project
  const handleNewWorkspace = (name?: string, desc?: string) => {
    const id = "ws-" + Date.now();
    const newWs: Workspace = {
      id,
      name: name || `Project-Workspace-${workspaces.length + 1}`,
      description: desc || "Premium AI Collaborative Workspace",
      messages: [
        {
          id: `msg-${Date.now()}-sys`,
          sender: "system",
          senderName: "Nexus Core",
          content: "Workspace initiated. Invite agent discussion by typing your developer objective below.",
          timestamp: getFormattedTime()
        }
      ],
      summary: null,
      prunedMessageCount: 0,
      createdAt: new Date().toISOString()
    };

    setWorkspaces((prev) => [newWs, ...prev]);
    setActiveWorkspaceId(id);
    setIsSidebarOpen(false);
  };

  // Delete workspace
  const handleDeleteWorkspace = (id: string) => {
    if (workspaces.length <= 1) return;
    setWorkspaces((prev) => prev.filter((ws) => ws.id !== id));
    if (activeWorkspaceId === id) {
      const remaining = workspaces.filter((ws) => ws.id !== id);
      setActiveWorkspaceId(remaining[0].id);
    }
  };

  // Rename workspace
  const handleRenameWorkspace = (id: string, newName: string) => {
    setWorkspaces((prev) =>
      prev.map((ws) => (ws.id === id ? { ...ws, name: newName } : ws))
    );
  };

  // Stop/Force break active agent typing queues
  const handleStopDiscussion = () => {
    stopDiscussionRef.current = true;
    setIsGenerating(false);
    setGeneratingAgent(null);
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
    }
  };

  // Custom function to handle triggering specific agents based on user input or alternating turns
  const triggerNextAgentTurn = async (
    nextTarget: "jervis1" | "jervis2",
    updatedHistory: Message[],
    currentSummary: string | null,
    roundLimit: number,
    roundCurrent: number
  ) => {
    if (stopDiscussionRef.current) {
      setIsGenerating(false);
      setGeneratingAgent(null);
      return;
    }

    setIsGenerating(true);
    setGeneratingAgent(nextTarget);
    setApiError(null);

    // Filter out system notes to prepare clean transcript for Gemini memory limits
    const messagesForAgent = updatedHistory.filter((m) => m.sender !== "system");

    // Perform the fetch api request
    try {
      abortControllerRef.current = new AbortController();
      const response = await fetch("/api/agent/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          agent: nextTarget,
          messages: messagesForAgent,
          summary: currentSummary,
        }),
        signal: abortControllerRef.current.signal
      });

      if (!response.ok) {
        const errData = await response.json();
        throw new Error(errData.error || "Failed network response.");
      }

      const data = await response.json();
      const replyText = data.text || "";

      if (stopDiscussionRef.current) return;

      const profile = nextTarget === "jervis1" ? agent1Profile : agent2Profile;

      const replyMsg: Message = {
        id: `msg-${Date.now()}-${nextTarget}`,
        sender: nextTarget,
        senderName: profile.name,
        content: replyText,
        timestamp: getFormattedTime()
      };

      // Add to workspace list
      let nextHistory = [...updatedHistory, replyMsg];

      // Auto check sliding memory optimization
      const unsummarizedCount = nextHistory.filter((m) => m.sender !== "system").length;
      let finalSummary = currentSummary;
      let finalHistory = nextHistory;
      let finalPrunedIncrement = 0;

      if (unsummarizedCount > workspaceMemoryThreshold) {
        // Trigger summarize API endpoint to keep memory slim and fast
        try {
          const sumResponse = await fetch("/api/summarize", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              messages: nextHistory.filter((m) => m.sender !== "system"),
              currentSummary: currentSummary
            })
          });

          if (sumResponse.ok) {
            const sumData = await sumResponse.json();
            finalSummary = sumData.summary;

            // Prune older items: keep only the last 3 messages + system summaries
            const messagesToKeep = nextHistory.slice(-3);
            const summaryMsg: Message = {
              id: `msg-${Date.now()}-summary`,
              sender: "system",
              senderName: "Nexus Core System",
              content: finalSummary || "",
              timestamp: getFormattedTime(),
              isSummary: true
            };

            finalHistory = [summaryMsg, ...messagesToKeep];
            finalPrunedIncrement = nextHistory.length - finalHistory.length;
          }
        } catch (sumErr) {
          console.error("Failed sliding auto summarization:", sumErr);
        }
      }

      setWorkspaces((prev) =>
        prev.map((ws) =>
          ws.id === activeWorkspaceId
            ? {
                ...ws,
                messages: finalHistory,
                summary: finalSummary,
                prunedMessageCount: ws.prunedMessageCount + finalPrunedIncrement
              }
            : ws
        )
      );

      // Loop sequencing: Increment turns count and alternate target agent
      const nextRoundCurrent = nextTarget === "jervis2" ? roundCurrent + 1 : roundCurrent;
      
      if (nextRoundCurrent < roundLimit && !stopDiscussionRef.current) {
        // Switch agent target
        const nextAgent = nextTarget === "jervis1" ? "jervis2" : "jervis1";
        // Recurse turn with safety dispatch latency for better visual flow
        setTimeout(() => {
          triggerNextAgentTurn(nextAgent, finalHistory, finalSummary, roundLimit, nextRoundCurrent);
        }, 1200);
      } else {
        // End sequence iteration successfully
        setIsGenerating(false);
        setGeneratingAgent(null);
      }
    } catch (err: any) {
      if (err.name === "AbortError") {
        console.log("Request successfully aborted.");
      } else {
        console.error("Agent chat failed:", err);
        setApiError(err.message || "Something went wrong during generation. Check your API settings.");
        setIsGenerating(false);
        setGeneratingAgent(null);
      }
    }
  };

  // Send message
  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!userInputValue.trim() || isGenerating) return;

    stopDiscussionRef.current = false;
    const cleanInput = userInputValue.trim();
    setUserInputValue("");

    const userMsg: Message = {
      id: `msg-user-${Date.now()}`,
      sender: "user",
      senderName: "👑 Master",
      content: cleanInput,
      timestamp: getFormattedTime()
    };

    const updatedMessages = [...activeWorkspace.messages, userMsg];

    // Persist immediately in active state
    setWorkspaces((prev) =>
      prev.map((ws) =>
        ws.id === activeWorkspaceId
          ? { ...ws, messages: updatedMessages }
          : ws
      )
    );

    // Smart target check: does user explicitly mention @jervis1 or @jervis2?
    let startingAgent: "jervis1" | "jervis2" = "jervis1";
    if (cleanInput.toLowerCase().includes("@jervis2") && !cleanInput.toLowerCase().includes("@jervis1")) {
      startingAgent = "jervis2";
    }

    // Begin looping
    setCurrentRoundCount(0);
    setTimeout(() => {
      triggerNextAgentTurn(startingAgent, updatedMessages, activeWorkspace.summary, maxRounds, 0);
    }, 500);
  };

  // Continue active discussion thread manually
  const handleContinueDiscussion = () => {
    if (isGenerating) return;
    stopDiscussionRef.current = false;
    
    // Choose agent based on who spoke last (or default to Jervis 1)
    const reversed = [...activeWorkspace.messages].reverse();
    const lastSpoke = reversed.find((m) => m.sender === "jervis1" || m.sender === "jervis2");
    const nextAgent: "jervis1" | "jervis2" = lastSpoke?.sender === "jervis1" ? "jervis2" : "jervis1";

    triggerNextAgentTurn(nextAgent, activeWorkspace.messages, activeWorkspace.summary, maxRounds, 0);
  };

  // Regenerate last response logic
  const handleRegenerateLast = () => {
    if (isGenerating || activeWorkspace.messages.length < 2) return;
    
    stopDiscussionRef.current = false;

    // Detect last agent reply to remove and retarget
    const history = [...activeWorkspace.messages];
    const lastMsg = history[history.length - 1];
    
    if (lastMsg.sender === "jervis1" || lastMsg.sender === "jervis2") {
      const poppedHistory = history.slice(0, -1);
      setWorkspaces((prev) =>
        prev.map((ws) =>
          ws.id === activeWorkspaceId
            ? { ...ws, messages: poppedHistory }
            : ws
        )
      );

      triggerNextAgentTurn(lastMsg.sender as "jervis1" | "jervis2", poppedHistory, activeWorkspace.summary, 1, 0);
    }
  };

  // Trigger template directly
  const handleTriggerTemplate = (prompt: string) => {
    setUserInputValue(prompt);
    setIsSidebarOpen(false);
  };

  // Wipe messages of this project
  const handleClearWorkspace = () => {
    setWorkspaces((prev) =>
      prev.map((ws) =>
        ws.id === activeWorkspaceId
          ? {
              ...ws,
              messages: [
                {
                  id: `msg-${Date.now()}-clear`,
                  sender: "system",
                  senderName: "Nexus Core",
                  content: "Workspace history wiped. Input prompt to begin new discussions.",
                  timestamp: getFormattedTime()
                }
              ],
              summary: null,
              prunedMessageCount: 0
            }
          : ws
      )
    );
  };

  // Export as formatted Markdown file
  const handleExportMarkdown = () => {
    let md = `# Jervis Nexus Workgroup Chat Export\n`;
    md += `**Project Workspace:** ${activeWorkspace.name}\n`;
    md += `**Operational Summary Status:** ${activeWorkspace.summary ? "Active Sliding Context Enabled" : "Full Log Sync"}\n`;
    md += `*Exported on ${new Date().toLocaleDateString()}*\n\n`;
    md += `--------------------------------------------------\n\n`;

    activeWorkspace.messages.forEach((msg) => {
      md += `### ${msg.senderName} (${msg.timestamp})\n`;
      md += `${msg.content}\n\n`;
      md += `---\n\n`;
    });

    const blob = new Blob([md], { type: "text/markdown;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `${activeWorkspace.name.toLowerCase().replace(/[^a-z0-9]/g, "_")}_transcript.md`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Backup active Workspace JSON
  const handleExportJson = () => {
    const backupData = {
      workspace: activeWorkspace,
      exportedAt: new Date().toISOString()
    };

    const blob = new Blob([JSON.stringify(backupData, null, 2)], { type: "application/json;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `${activeWorkspace.name.toLowerCase().replace(/[^a-z0-9]/g, "_")}_backup.json`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Filter messages based on search query
  const filteredMessages = activeWorkspace.messages.filter((msg) => {
    if (!searchQuery.trim()) return true;
    return msg.content.toLowerCase().includes(searchQuery.toLowerCase()) ||
           msg.senderName.toLowerCase().includes(searchQuery.toLowerCase());
  });

  return (
    <div className="flex h-screen bg-bg-dark text-neutral-100 overflow-hidden font-sans relative">
      {/* Background ambient cosmic glow decorations matching guidelines */}
      <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-accent-blue/5 rounded-full blur-3xl pointer-events-none z-0" />
      <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-accent-purple/5 rounded-full blur-3xl pointer-events-none z-0" />

      {/* Workspace Sidebar Hub */}
      <Sidebar
        workspaces={workspaces}
        activeWorkspaceId={activeWorkspaceId}
        onSelectWorkspace={(id) => {
          setActiveWorkspaceId(id);
          setIsSidebarOpen(false);
        }}
        onNewWorkspace={handleNewWorkspace}
        onDeleteWorkspace={handleDeleteWorkspace}
        onRenameWorkspace={handleRenameWorkspace}
        onTriggerTemplate={handleTriggerTemplate}
        isOpen={isSidebarOpen}
        onClose={() => setIsSidebarOpen(false)}
      />

      {/* Main Chat Panel */}
      <div className="flex-1 flex flex-col h-full relative z-10 overflow-hidden">
        {/* Top Header Bar */}
        <TopBar
          jervis1Status={generatingAgent === "jervis1" ? "typing" : "online"}
          jervis2Status={generatingAgent === "jervis2" ? "typing" : "online"}
          onOpenSettings={() => setIsSettingsOpen(true)}
          onToggleSidebar={() => setIsSidebarOpen(true)}
          onNewWorkspace={() => handleNewWorkspace()}
          activeWorkspaceName={activeWorkspace.name}
        />

        {/* Floating Search Filter Area */}
        <div className="mt-16 bg-bg-dark/40 border-b border-white/5 px-4 py-2 flex items-center justify-between gap-3 text-xs flex-shrink-0 backdrop-blur-md">
          <div className="relative flex-1 max-w-md">
            <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 w-4 h-4 text-neutral-500" />
            <input
              type="text"
              placeholder="Search chat transcript..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-black/40 border border-white/5 rounded-lg pl-9 pr-3 py-1.5 text-xs text-neutral-200 placeholder-neutral-500 focus:outline-none focus:border-accent-blue/40"
            />
          </div>
          <div className="font-mono text-[10px] text-neutral-500 hidden sm:block">
            {filteredMessages.length} visible • {activeWorkspace.prunedMessageCount ? `${activeWorkspace.prunedMessageCount} summed` : "raw"}
          </div>
        </div>

        {/* Chat message listings */}
        <div className="flex-1 overflow-y-auto px-4 py-5 scroll-smooth">
          <div className="max-w-3xl mx-auto space-y-4">
            {/* Show search info header when query is matching */}
            {searchQuery.trim() && (
              <div className="text-center font-mono text-[10px] text-accent-blue bg-accent-blue/10 border border-accent-blue/20 p-2 rounded-lg py-1.5 mb-4 max-w-xs mx-auto">
                Filter: Showing matches for "{searchQuery}"
              </div>
            )}

            {filteredMessages.map((msg, idx) => (
              <MessageItem key={msg.id} message={msg} index={idx} />
            ))}

            {/* Typing status triggers */}
            {generatingAgent && (
              <TypingIndicator agent={generatingAgent} />
            )}

            {/* Fallback API Key Alert Check */}
            {apiError && (
              <div className="p-4 rounded-xl border border-red-500/20 bg-red-500/5 text-red-400 flex items-start gap-2.5 max-w-md mx-auto my-3 text-xs leading-relaxed">
                <AlertCircle className="w-5 h-5 flex-shrink-0 text-red-400 mt-0.5" />
                <div>
                  <h4 className="font-bold uppercase tracking-wider mb-1">Nexus Pipeline Exception</h4>
                  <p>{apiError}</p>
                  <p className="mt-1 font-mono text-[10px] text-neutral-500">
                    Ensure process.env.GEMINI_API_KEY is configured in your platform Secrets workspace.
                  </p>
                </div>
              </div>
            )}

            <div ref={chatEndRef} />
          </div>
        </div>

        {/* Input area */}
        <div className="border-t border-white/5 bg-bg-secondary/80 backdrop-blur-md px-4 py-4 flex-shrink-0">
          <div className="max-w-3xl mx-auto">
            {/* Command control utility shortcuts bar */}
            <div className="flex items-center gap-1.5 mb-2 px-1 text-xs">
              {isGenerating ? (
                <button
                  type="button"
                  onClick={handleStopDiscussion}
                  className="px-3 py-1 bg-red-500/10 hover:bg-red-500/20 text-red-400 border border-red-500/30 rounded-full flex items-center gap-1 text-[10px] uppercase font-mono tracking-wider active:scale-95 transition-all"
                >
                  <Square className="w-3 h-3 fill-red-400" />
                  Stop Agents
                </button>
              ) : (
                <>
                  <button
                    type="button"
                    onClick={handleContinueDiscussion}
                    className="px-3 py-1 bg-accent-blue/15 hover:bg-accent-blue/25 text-neutral-300 hover:text-white border border-accent-blue/30 rounded-full flex items-center gap-1 text-[10px] uppercase font-mono tracking-wider active:scale-95 transition-all"
                  >
                    <Play className="w-3 h-3" />
                    Continue Debate
                  </button>

                  {activeWorkspace.messages.filter((m) => m.sender === "jervis1" || m.sender === "jervis2").length > 0 && (
                    <button
                      type="button"
                      onClick={handleRegenerateLast}
                      className="px-3 py-1 bg-neutral-800 hover:bg-neutral-700 text-neutral-400 hover:text-white border border-white/5 rounded-full flex items-center gap-1 text-[10px] uppercase font-mono tracking-wider active:scale-95 transition-all"
                    >
                      <RotateCcw className="w-3 h-3" />
                      Regen Last
                    </button>
                  )}
                </>
              )}
            </div>

            {/* True text submission form */}
            <form onSubmit={handleSendMessage} className="flex gap-2">
              <div className="flex-1 relative">
                <textarea
                  rows={1}
                  value={userInputValue}
                  onChange={(e) => setUserInputValue(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" && !e.shiftKey) {
                      e.preventDefault();
                      handleSendMessage(e);
                    }
                  }}
                  id="user_message_textarea"
                  placeholder={
                    isGenerating
                      ? "Agents are debating... (Click Stop to interrupt)"
                      : "Command the Jervis Nexus collective workspace..."
                  }
                  disabled={isGenerating}
                  className="w-full bg-black/50 border border-white/10 rounded-xl px-4 py-3.5 pr-12 text-[13px] text-neutral-100 placeholder-neutral-500 focus:outline-none focus:border-accent-blue/40 scrollbar-none max-h-36 resize-none block leading-relaxed"
                />
              </div>

              <button
                type="submit"
                disabled={!userInputValue.trim() || isGenerating}
                className="w-12 h-12 flex-shrink-0 flex items-center justify-center bg-accent-blue text-white rounded-xl shadow-lg shadow-accent-blue/25 hover:bg-blue-600 disabled:opacity-40 disabled:hover:bg-accent-blue disabled:shadow-none active:scale-95 transition-all"
                title="Send Instruction"
              >
                <Send className="w-4.5 h-4.5" />
              </button>
            </form>
          </div>
        </div>
      </div>

      {/* Settings Panel Modal */}
      {isSettingsOpen && (
        <ControlPanel
          onClose={() => setIsSettingsOpen(false)}
          workspaceMemoryThreshold={workspaceMemoryThreshold}
          setWorkspaceMemoryThreshold={setWorkspaceMemoryThreshold}
          maxRounds={maxRounds}
          setMaxRounds={setMaxRounds}
          onClearWorkspace={handleClearWorkspace}
          onExportMarkdown={handleExportMarkdown}
          onExportJson={handleExportJson}
          agent1Profile={agent1Profile}
          agent2Profile={agent2Profile}
          onChangeAgentProfile={(id, updates) => {
            if (id === "jervis1") {
              setAgent1Profile((prev) => ({ ...prev, ...updates }));
            } else {
              setAgent2Profile((prev) => ({ ...prev, ...updates }));
            }
          }}
        />
      )}
    </div>
  );
}
