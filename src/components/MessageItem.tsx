/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from "react";
import { motion } from "motion/react";
import { Copy, Check, Terminal, Palette, FileCode, Clock, Sparkles } from "lucide-react";
import { Message } from "../types";

interface MessageItemProps {
  message: Message;
  index: number;
  key?: any;
}

export default function MessageItem({ message, index }: MessageItemProps) {
  const isUser = message.sender === "user";
  const isJervis1 = message.sender === "jervis1";
  const isJervis2 = message.sender === "jervis2";
  const isSystem = message.sender === "system" || message.isSummary;

  // Render beautiful structured message body with support for custom markdown-like segments
  const RenderContent = ({ text }: { text: string }) => {
    if (!text) return null;

    // Detect triple backticks for code blocks
    const parts = text.split(/(```[\s\S]*?```)/g);

    return (
      <div className="space-y-2.5 break-words">
        {parts.map((part, idx) => {
          if (part.startsWith("```") && part.endsWith("```")) {
            // It's a code block
            const codeLines = part.slice(3, -3).trim().split("\n");
            let language = "code";
            let codeContent = part.slice(3, -3).trim();

            const firstLine = codeLines[0].trim();
            if (firstLine && firstLine.length < 15 && !firstLine.includes(" ") && !firstLine.includes("=") && !firstLine.includes(";")) {
              language = firstLine;
              codeContent = codeLines.slice(1).join("\n");
            }

            return <CodeBlock key={idx} code={codeContent} language={language} />;
          } else {
            // It's normal text. We parse lists, bold words, and newline paragraphs
            return <p key={idx} className="whitespace-pre-wrap leading-relaxed text-[13.5px] font-sans text-neutral-200">{parseInlineFormatting(part)}</p>;
          }
        })}
      </div>
    );
  };

  // Helper: Simple parser for inline formatting like bold, bullet lists, or inline code blocks
  const parseInlineFormatting = (text: string) => {
    // Escape or split by inline code "`element`"
    const inlineParts = text.split(/`([^`]+)`/g);
    
    return inlineParts.map((part, index) => {
      // Every odd element is inside backticks
      if (index % 2 !== 0) {
        return (
          <code key={index} className="px-1.5 py-0.5 rounded bg-black/40 border border-white/5 font-mono text-[11.5px] text-accent-success uppercase font-medium">
            {part}
          </code>
        );
      }

      // Handle bold texts "**text**"
      const boldParts = part.split(/\*\*([^*]+)\*\*/g);
      return boldParts.map((bPart, bIndex) => {
        if (bIndex % 2 !== 0) {
          return (
            <strong key={bIndex} className="font-semibold text-white tracking-tight">
              {bPart}
            </strong>
          );
        }

        // Handle listed items starting with "- " or "* "
        if (bPart.trim().startsWith("- ")) {
          const listItems = bPart.split(/\n-\s/g);
          return (
            <ul key={bIndex} className="list-disc pl-5 my-2 space-y-1 text-neutral-300">
              {listItems.map((item, lKey) => {
                if (!item.trim()) return null;
                // remove potential starting dash if first split
                const cleanItem = item.startsWith("- ") ? item.substring(2) : item;
                return <li key={lKey}>{cleanItem}</li>;
              })}
            </ul>
          );
        }

        return bPart;
      });
    });
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, delay: Math.min(index * 0.05, 0.3) }}
      className={`flex w-full mb-4 ${isUser ? "justify-end" : "justify-start"}`}
      id={`message_item_${message.id}`}
    >
      {isSystem ? (
        // Beautiful System summary box
        <div className="w-full max-w-2xl mx-auto my-3 p-4 rounded-xl border border-accent-purple/20 bg-accent-purple/5 relative overflow-hidden backdrop-blur-md">
          <div className="absolute top-0 right-0 w-24 h-24 bg-accent-purple/10 rounded-full blur-2xl pointer-events-none" />
          <div className="flex items-start gap-2.5">
            <div className="p-1.5 rounded-lg bg-accent-purple/10 text-accent-purple mt-0.5 flex-shrink-0 animate-pulse">
              <Sparkles className="w-4 h-4" />
            </div>
            <div className="flex-1 min-w-0">
              <h3 className="text-xs font-bold font-display uppercase tracking-widest text-accent-purple mb-1">
                System Conversation Summary
              </h3>
              <div className="text-[12.5px] text-neutral-300/90 leading-relaxed font-sans whitespace-pre-line">
                {message.content}
              </div>
            </div>
          </div>
        </div>
      ) : (
        <div className={`flex items-start gap-2 max-w-[85%] sm:max-w-[75%]`}>
          {/* Left: Avatar for incoming agent replies */}
          {!isUser && (
            <div className={`w-8 h-8 rounded-lg flex-shrink-0 flex items-center justify-center font-bold text-sm shadow-md ${
              isJervis1 ? "bg-accent-blue/15 text-accent-blue border border-accent-blue/20" : "bg-accent-purple/15 text-accent-purple border border-accent-purple/20"
            }`}>
              {isJervis1 ? <Terminal className="w-4 h-4" /> : <Palette className="w-4 h-4" />}
            </div>
          )}

          {/* Chat Bubble Column */}
          <div className="flex flex-col">
            {/* Sender Label & Timestamp */}
            <div className={`flex items-baseline gap-1.5 mb-1 ${isUser ? "justify-end" : "justify-start"}`}>
              <span className={`text-[11px] font-bold tracking-tight uppercase ${
                isUser ? "text-neutral-400" : isJervis1 ? "text-accent-blue" : "text-accent-purple"
              }`}>
                {message.senderName}
              </span>
              <span className="text-[9px] text-neutral-500 font-mono">
                {message.timestamp}
              </span>
            </div>

            {/* Bubble Content Area */}
            <div className={`relative px-4 py-3 rounded-2xl shadow-xl transition-all ${
              isUser
                ? "bg-accent-blue text-white rounded-tr-sm"
                : isJervis1
                ? "bg-card-dark text-neutral-100 border-l-4 border-accent-blue rounded-tl-sm"
                : "bg-card-dark text-neutral-100 border-l-4 border-accent-purple rounded-tl-sm"
            }`}>
              {/* WhatsApp/Discord style edge tip decorations */}
              <div className={`absolute top-0 w-2.5 h-2.5 overflow-hidden pointer-events-none ${
                isUser 
                  ? "right-[-10px] text-accent-blue" 
                  : "left-[-10px] text-card-dark"
              }`} />

              <RenderContent text={message.content} />
            </div>
          </div>
        </div>
      )}
    </motion.div>
  );
}

// Dedicated copyable Code block renderer with styling
function CodeBlock({ code, language }: { code: string; language: string; key?: any }) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error("Could not copy:", err);
    }
  };

  return (
    <div className="my-3 rounded-lg overflow-hidden border border-white/5 bg-black/50 backdrop-blur-md shadow-2xl">
      {/* File/Language Header */}
      <div className="flex items-center justify-between px-3.5 py-1.5 bg-neutral-900/60 border-b border-white/5 text-[10px] font-mono text-neutral-400">
        <div className="flex items-center gap-1.5">
          <FileCode className="w-3.5 h-3.5 text-accent-blue" />
          <span className="uppercase tracking-wider">{language}</span>
        </div>
        <button
          onClick={handleCopy}
          className="flex items-center gap-1 hover:text-white transition-all active:scale-95 bg-white/5 hover:bg-white/10 px-2 py-1 rounded"
          title="Copy Code to Clipboard"
        >
          {copied ? (
            <>
              <Check className="w-3 h-3 text-accent-success" />
              <span className="text-accent-success">Copied!</span>
            </>
          ) : (
            <>
              <Copy className="w-3 h-3" />
              <span>Copy</span>
            </>
          )}
        </button>
      </div>

      {/* Code Text Window */}
      <div className="p-3.5 overflow-x-auto">
        <pre className="text-xs font-mono text-emerald-400/90 leading-relaxed max-w-full">
          <code>{code}</code>
        </pre>
      </div>
    </div>
  );
}
