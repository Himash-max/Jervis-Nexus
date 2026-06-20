/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export type AgentRole = "user" | "jervis1" | "jervis2" | "system";

export interface Message {
  id: string;
  sender: AgentRole;
  senderName: string;
  content: string;
  timestamp: string; // "14:24" style format
  isSummary?: boolean; // True if it represents a compiled discussion summary
}

export interface Workspace {
  id: string;
  name: string;
  description: string;
  messages: Message[];
  summary: string | null;
  prunedMessageCount: number; // Number of original messages summarized
  createdAt: string;
}

export interface AgentProfile {
  id: "jervis1" | "jervis2";
  name: string;
  role: string;
  avatar: string;
  color: string;
  bgColor: string;
  description: string;
  specialties: string[];
}
