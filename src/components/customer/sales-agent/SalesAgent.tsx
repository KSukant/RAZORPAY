"use client";

import { useState, useRef, useEffect } from "react";
import ChatMessage, { DisplayMessage } from "./ChatMessage";
import type { ErosResponse } from "@/services/ai/erosService";
import type { IntentBreakdown } from "@/types/intent";

const QUICK_ACTIONS = ["Find a product", "Compare products", "Check offers", "Help me choose"];

function makeId() {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

const INITIAL_MESSAGE: DisplayMessage = {
  id: "initial-greeting-msg",
  role: "assistant",
  text: "Hello! I am E.R.O.S., your Conversational AI Sales Assistant. How can I help you explore our hardware devices today?",
  intent: "GREETING",
  products: [],
  timestamp: 1700000000000,
};

const CHAT_STORAGE_KEY = "eros_chat_messages";
const PRODUCT_STORAGE_KEY = "eros_last_product_id";
const BREAKDOWN_STORAGE_KEY = "eros_intent_breakdown";

export default function SalesAgent() {
  const [messages, setMessages] = useState<DisplayMessage[]>([INITIAL_MESSAGE]);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [lastReferencedProductId, setLastReferencedProductId] = useState<string | null>(null);
  const [intentBreakdown, setIntentBreakdown] = useState<IntentBreakdown | null>(null);
  const [isLoaded, setIsLoaded] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    try {
      const savedMessages = localStorage.getItem(CHAT_STORAGE_KEY);
      if (savedMessages) {
        const parsed = JSON.parse(savedMessages);
        if (Array.isArray(parsed) && parsed.length > 0) {
          setMessages(parsed);
        }
      }

      const savedProduct = localStorage.getItem(PRODUCT_STORAGE_KEY);
      if (savedProduct) {
        setLastReferencedProductId(savedProduct);
      }

      const savedBreakdown = localStorage.getItem(BREAKDOWN_STORAGE_KEY);
      if (savedBreakdown) {
        setIntentBreakdown(JSON.parse(savedBreakdown));
      }
    } catch (err) {
      console.error("Error loading chat from storage:", err);
    } finally {
      setIsLoaded(true);
    }
  }, []);

  useEffect(() => {
    if (!isLoaded) return;
    try {
      localStorage.setItem(CHAT_STORAGE_KEY, JSON.stringify(messages));
    } catch (e) {
      console.error("Failed to save chat to storage:", e);
    }
  }, [messages, isLoaded]);

  useEffect(() => {
    if (!isLoaded) return;
    try {
      if (lastReferencedProductId) {
        localStorage.setItem(PRODUCT_STORAGE_KEY, lastReferencedProductId);
      } else {
        localStorage.removeItem(PRODUCT_STORAGE_KEY);
      }
    } catch (e) {
      console.error("Failed to save lastReferencedProductId to storage:", e);
    }
  }, [lastReferencedProductId, isLoaded]);

  useEffect(() => {
    if (!isLoaded) return;
    try {
      if (intentBreakdown) {
        localStorage.setItem(BREAKDOWN_STORAGE_KEY, JSON.stringify(intentBreakdown));
      } else {
        localStorage.removeItem(BREAKDOWN_STORAGE_KEY);
      }
    } catch (e) {
      console.error("Failed to save intentBreakdown to storage:", e);
    }
  }, [intentBreakdown, isLoaded]);

  useEffect(() => {
    scrollRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isLoading]);

  async function sendMessage(text: string) {
    const trimmed = text.trim();
    if (!trimmed || isLoading) return;

    const userMessage: DisplayMessage = {
      id: makeId(),
      role: "user",
      text: trimmed,
      timestamp: Date.now(),
    };
    setMessages((prev) => [...prev, userMessage]);
    setInput("");
    setIsLoading(true);

    try {
      const history = [...messages, userMessage].map((m) => ({
        role: m.role,
        content: m.text,
      }));

      const res = await fetch("/api/ai/eros", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: trimmed,
          history,
          lastReferencedProductId,
        }),
      });

      const data: ErosResponse & { intentBreakdown?: IntentBreakdown | null } = await res.json();

      if (data.intentBreakdown !== undefined) {
        setIntentBreakdown(data.intentBreakdown);
      }

      setMessages((prev) => [
        ...prev,
        {
          id: makeId(),
          role: "assistant",
          text: data.reply,
          intent: data.intent,
          products: data.products,
          comparison: data.comparison,
          timestamp: Date.now(),
        },
      ]);

      if (data.activeProduct) {
        setLastReferencedProductId(data.activeProduct.id);
      }
    } catch (err) {
      console.error("E.R.O.S. request failed:", err);
      setMessages((prev) => [
        ...prev,
        {
          id: makeId(),
          role: "assistant",
          text: "I'm having trouble responding right now. Please try again.",
          timestamp: Date.now(),
        },
      ]);
    } finally {
      setIsLoading(false);
    }
  }

  function handleReset() {
    try {
      localStorage.removeItem(CHAT_STORAGE_KEY);
      localStorage.removeItem(PRODUCT_STORAGE_KEY);
      localStorage.removeItem(BREAKDOWN_STORAGE_KEY);
    } catch (err) {
      console.error("Failed to clear storage:", err);
    }
    setMessages([
      {
        id: makeId(),
        role: "assistant",
        text: "Hello again! What can I help you find today?",
        intent: "GREETING",
        products: [],
        timestamp: Date.now(),
      },
    ]);
    setLastReferencedProductId(null);
    setIntentBreakdown(null);
  }

  function handleKeyDown(e: React.KeyboardEvent<HTMLTextAreaElement>) {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      sendMessage(input);
    }
  }

  return (
    <div className="flex flex-col h-[calc(100vh-160px)] rounded-2xl border border-slate-200 bg-white shadow-sm overflow-hidden text-slate-900">
      {/* Header */}
      <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200 bg-slate-50">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-[#2874f0] text-white flex items-center justify-center text-lg font-bold shadow">
            🤖
          </div>
          <div>
            <h2 className="font-extrabold text-slate-900 flex items-center gap-2 text-base">
              E.R.O.S. AI Sales Assistant
              <span className="text-[10px] font-extrabold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 border border-emerald-200 uppercase">
                ● LIVE AI
              </span>
            </h2>
            <p className="text-xs text-slate-500 font-medium">Product Intelligence & Recommendation Agent</p>
          </div>
        </div>
        <button
          type="button"
          onClick={handleReset}
          className="text-xs font-bold text-slate-700 hover:text-slate-900 bg-white border border-slate-300 px-3 py-1.5 rounded-lg transition-colors shadow-sm"
        >
          Reset Chat
        </button>
      </div>

      {/* DEV-ONLY debug strip */}
      {process.env.NODE_ENV !== "production" && intentBreakdown && (
        <div className="px-6 py-1.5 bg-amber-50 border-b border-amber-200 text-[11px] font-mono text-amber-900 flex gap-4">
          <span>DEV: intent_score={intentBreakdown.totalScore}</span>
          <span>level={intentBreakdown.level}</span>
          <span>top_product={intentBreakdown.topProduct ?? "none"}</span>
          {intentBreakdown.converted && <span className="text-emerald-700 font-bold">CONVERTED</span>}
        </div>
      )}

      {/* Messages */}
      <div className="flex-1 overflow-y-auto px-6 py-6 space-y-6 bg-slate-50/50">
        {messages.map((m) => (
          <ChatMessage key={m.id} message={m} />
        ))}
        {isLoading && (
          <div className="text-xs text-slate-500 italic font-medium">🤖 E.R.O.S. is thinking...</div>
        )}
        <div ref={scrollRef} />
      </div>

      {/* Quick actions */}
      <div className="px-6 py-2 flex flex-wrap gap-2 bg-white border-t border-slate-100">
        {QUICK_ACTIONS.map((action) => (
          <button
            key={action}
            type="button"
            onClick={() => sendMessage(action)}
            disabled={isLoading}
            className="text-xs font-bold px-3 py-1.5 rounded-lg border border-slate-200 bg-slate-50 text-slate-700 hover:text-[#2874f0] hover:border-blue-300 transition-colors disabled:opacity-50"
          >
            {action}
          </button>
        ))}
      </div>

      {/* Input */}
      <div className="border-t border-slate-200 bg-white p-4 flex items-end gap-3">
        <textarea
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="Ask E.R.O.S. about a product, INR price, features, or offers..."
          rows={1}
          disabled={isLoading}
          className="flex-1 resize-none rounded-xl bg-slate-50 border border-slate-300 px-4 py-3 text-xs font-semibold text-slate-900 placeholder-slate-400 focus:outline-none focus:border-blue-600 focus:bg-white"
        />
        <button
          type="button"
          onClick={() => sendMessage(input)}
          disabled={isLoading || !input.trim()}
          className="px-5 py-3 rounded-xl bg-[#2874f0] hover:bg-blue-700 disabled:opacity-50 text-white font-bold text-xs transition-colors shadow-sm"
        >
          Send
        </button>
      </div>
    </div>
  );
}
