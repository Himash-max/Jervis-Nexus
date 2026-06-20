/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from "react";
import { motion } from "motion/react";
import { Terminal, Palette } from "lucide-react";

interface TypingIndicatorProps {
  agent: "jervis1" | "jervis2";
}

export default function TypingIndicator({ agent }: TypingIndicatorProps) {
  const isJervis1 = agent === "jervis1";
  const name = isJervis1 ? "Jervis 1" : "Jervis 2";
  const colorClass = isJervis1 ? "text-accent-blue" : "text-accent-purple";
  const bgClass = isJervis1 ? "bg-accent-blue/10 border-accent-blue/20" : "bg-accent-purple/10 border-accent-purple/20";

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: 10 }}
      transition={{ duration: 0.2 }}
      className="flex items-start gap-2 mb-4"
    >
      <div className={`w-8 h-8 rounded-lg flex-shrink-0 flex items-center justify-center font-bold text-sm shadow-md ${bgClass} border`}>
        {isJervis1 ? (
          <Terminal className={`w-4 h-4 ${colorClass}`} />
        ) : (
          <Palette className={`w-4 h-4 ${colorClass}`} />
        )}
      </div>

      <div className="flex flex-col">
        {/* Name label */}
        <span className={`text-[11px] font-bold tracking-tight uppercase mb-1 ${colorClass}`}>
          {name} is typing
        </span>

        {/* Bouncy Bubbles Indicator */}
        <div className="bg-card-dark text-neutral-100 px-4 py-2.5 rounded-2xl shadow-xl flex items-center justify-center gap-1.5 border-l-4 border-neutral-700">
          <motion.span
            animate={{ y: [0, -5, 0] }}
            transition={{ repeat: Infinity, duration: 0.7, delay: 0 }}
            className="w-2 h-2 rounded-full bg-neutral-400"
          />
          <motion.span
            animate={{ y: [0, -5, 0] }}
            transition={{ repeat: Infinity, duration: 0.7, delay: 0.15 }}
            className="w-2 h-2 rounded-full bg-neutral-400"
          />
          <motion.span
            animate={{ y: [0, -5, 0] }}
            transition={{ repeat: Infinity, duration: 0.7, delay: 0.3 }}
            className="w-2 h-2 rounded-full bg-neutral-400"
          />
        </div>
      </div>
    </motion.div>
  );
}
