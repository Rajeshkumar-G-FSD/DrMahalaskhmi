import React, { useState, useRef, useEffect } from "react";
import { ChatMessage } from "../types";
import { Send, Sparkles, Loader, Shield, RefreshCw, AlertCircle, Quote } from "lucide-react";

const SUGGESTED_PROMPTS = [
  "What are the benefits of prenatal meditation during pregnancy?",
  "How should I structure nutrition in the second trimester?",
  "Tell me about the pediatric services offered by Dr. Rajesh.",
  "Which gynaecologist handles high-risk pregnancies at Mahalakshmi?"
];

export default function AuraChat() {
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: "init",
      role: "aura",
      text: "Hello! I am Aura, your virtual wellness and maternity companion here at Mahalakshmi Hospital, Erode. Whether you have questions regarding gynaecology screening, newborn child care under Dr. Rajesh K., or would like to learn about restorative pregnancy meditation with Yogini Meenakshi, I'm here to support you with soothing guidance. How may I serve you today?",
      timestamp: new Date()
    }
  ]);
  const [inputValue, setInputValue] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const [errorStatus, setErrorStatus] = useState("");

  const chatEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isTyping]);

  const handleSendMessage = async (textToSend: string) => {
    if (!textToSend.trim()) return;

    setErrorStatus("");
    const userMessage: ChatMessage = {
      id: `msg-${Date.now()}`,
      role: "user",
      text: textToSend,
      timestamp: new Date()
    };

    setMessages((prev) => [...prev, userMessage]);
    setInputValue("");
    setIsTyping(true);

    try {
      // Map user message roles for the API history
      const historyPayload = messages.slice(1).map((m) => ({
        role: m.role === "user" ? "user" : "model",
        text: m.text
      }));

      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: textToSend,
          history: historyPayload
        })
      });

      if (!res.ok) {
        throw new Error("Our medical database appears busy. Please try again in a moment.");
      }

      const data = await res.json();
      
      const auraReply: ChatMessage = {
        id: `msg-${Date.now() + 1}`,
        role: "aura",
        text: data.text || "I apologize, but I am currently reflecting on your question. Please consult one of our Erode clinic specialists directly.",
        timestamp: new Date()
      };

      setMessages((prev) => [...prev, auraReply]);
    } catch (err: any) {
      console.error(err);
      setErrorStatus(err.message || "Failed to contact diagnostic assistant.");
      const errorReply: ChatMessage = {
        id: `msg-${Date.now() + 1}`,
        role: "error",
        text: "I was unable to retrieve a response from Aura. This might be due to a missing Gemini API Key. Please verify your variables in Settings > Secrets or speak with our hospital helpdesk at 095854 26336.",
        timestamp: new Date()
      };
      setMessages((prev) => [...prev, errorReply]);
    } finally {
      setIsTyping(false);
    }
  };

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    handleSendMessage(inputValue);
  };

  const handleClearHistory = () => {
    setMessages([
      {
        id: "init",
        role: "aura",
        text: "Hello! I am Aura, your virtual wellness and maternity companion here at Mahalakshmi Hospital, Erode. Whether you have questions regarding gynaecology screening, newborn child care under Dr. Rajesh K., or would like to learn about restorative pregnancy meditation with Yogini Meenakshi, I'm here to support you with soothing guidance. How may I serve you today?",
        timestamp: new Date()
      }
    ]);
    setErrorStatus("");
  };

  return (
    <div className="flex flex-col h-[650px] w-full bg-white rounded-2xl border border-cyan-100/50 shadow-[0_12px_40px_rgba(0,105,107,0.06)] overflow-hidden">
      {/* Companion header */}
      <div className="bg-primary-teal text-white px-6 py-4 flex items-center justify-between shadow-md">
        <div className="flex items-center gap-3">
          <div className="relative">
            <div className="w-10 h-10 rounded-full bg-mint-soft text-primary-teal flex items-center justify-center font-bold text-lg shadow-inner outline outline-[1.5px] outline-white">
              A
            </div>
            <span className="absolute bottom-0 right-0 w-3 h-3 bg-primary-bright border-2 border-primary-teal rounded-full animate-pulse"></span>
          </div>
          <div>
            <h4 className="font-display font-bold text-base leading-tight">Aura Companion</h4>
            <p className="font-sans text-xs text-mint-soft flex items-center gap-1 mt-0.5">
              <Sparkles className="h-3 w-3 text-primary-bright shrink-0" />
              <span>AI Health & Wellness Advisor</span>
            </p>
          </div>
        </div>
        
        <button
          onClick={handleClearHistory}
          className="p-1 px-2.5 rounded-lg text-xs bg-cyan-800 hover:bg-cyan-900 border border-cyan-500/30 flex items-center gap-1.5 transition-all text-white font-sans font-semibold"
          title="Clear Conversation"
        >
          <RefreshCw className="h-3.5 w-3.5" />
          <span>Reset</span>
        </button>
      </div>

      {/* Safety / Disclaimer Notice Banner */}
      <div className="bg-amber-50/80 border-b border-amber-100 px-4 py-2 flex items-center gap-2.5">
        <Shield className="h-4 w-4 text-amber-600 shrink-0" />
        <p className="text-[10px] sm:text-xs text-amber-800 font-medium leading-normal font-sans">
          <strong>Medical Disclaimer</strong>: Aura provides supportive and restorative insights. It is not an alternative to professional medical diagnostic assessment by our experts at the Erode campus.
        </p>
      </div>

      {/* Message Screen Area */}
      <div className="flex-1 overflow-y-auto p-4 sm:p-6 bg-[#fbf9f8]/40 space-y-4">
        {messages.map((msg) => {
          const isAura = msg.role === "aura";
          const isErr = msg.role === "error";
          
          return (
            <div
              key={msg.id}
              className={`flex items-start ${isAura || isErr ? "justify-start" : "justify-end"} animate-fadeIn`}
            >
              {/* Profile letter for Aura */}
              {(isAura || isErr) && (
                <div className={`w-8 h-8 rounded-full flex items-center justify-center font-bold text-xs shrink-0 mr-2.5 shadow-sm border border-cyan-100 ${
                  isErr ? "bg-red-100 text-red-600" : "bg-mint-soft text-primary-teal"
                }`}>
                  {isErr ? "✕" : "A"}
                </div>
              )}

              <div
                className={`max-w-[78%] rounded-2xl px-4 py-3 text-sm leading-relaxed font-sans shadow-sm ${
                  isErr
                    ? "bg-red-50 border border-red-100 text-red-800"
                    : isAura
                    ? "bg-white border border-gray-100 text-secondary-charcoal"
                    : "bg-primary-teal text-white"
                }`}
              >
                {/* Text render */}
                <p className="whitespace-pre-line select-text selection:bg-mint-soft">{msg.text}</p>
                <span className={`text-[9px] block mt-1.5 font-sans ${isAura || isErr ? "text-gray-400" : "text-cyan-100"} text-right`}>
                  {msg.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </span>
              </div>
            </div>
          );
        })}

        {isTyping && (
          <div className="flex items-start space-x-2.5 animate-pulse">
            <div className="w-8 h-8 rounded-full bg-mint-soft text-primary-teal flex items-center justify-center font-bold text-xs shrink-0 shadow-sm">
              A
            </div>
            <div className="bg-white border border-gray-100 rounded-2xl px-5 py-3 shadow-sm flex items-center gap-2">
              <Loader className="animate-spin h-3.5 w-3.5 text-primary-bright" />
              <span className="text-xs text-neutral-slate font-sans italic font-medium">Aura is consulting medical guidelines...</span>
            </div>
          </div>
        )}

        {/* Suggestive panel if conversation is fresh */}
        {messages.length === 1 && (
          <div className="pt-4 space-y-3">
            <p className="text-xs font-bold text-neutral-slate uppercase tracking-wider flex items-center gap-1 font-sans justify-center mt-2">
              <Sparkles className="h-3 w-3 text-primary-bright" />
              <span>Or click a sample question below:</span>
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-w-xl mx-auto">
              {SUGGESTED_PROMPTS.map((prompt) => (
                <button
                  key={prompt}
                  onClick={() => handleSendMessage(prompt)}
                  className="p-3 text-left bg-white hover:bg-mint-soft/30 border border-gray-100 hover:border-primary-teal/30 rounded-xl text-xs font-medium text-neutral-slate hover:text-primary-teal transition-all shadow-sm font-sans flex items-start gap-1.5"
                >
                  <Quote className="h-3.5 w-3.5 text-primary-bright shrink-0" />
                  <span>{prompt}</span>
                </button>
              ))}
            </div>
          </div>
        )}

        <div ref={chatEndRef} />
      </div>

      {/* Input Form layout */}
      <div className="bg-white border-t border-cyan-100/50 p-4">
        {errorStatus && (
          <p className="text-xs text-red-600 font-medium mb-2 flex items-center gap-1 font-sans">
            <AlertCircle className="h-3.5 w-3.5" />
            <span>{errorStatus}</span>
          </p>
        )}
        <form onSubmit={handleFormSubmit} className="flex gap-2">
          <input
            type="text"
            required
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            disabled={isTyping}
            placeholder={isTyping ? "Consulting..." : "Ask Aura about maternity, meditation, child health, etc..."}
            className="flex-1 py-3 px-4 bg-gray-50 focus:bg-white border border-gray-200 focus:border-primary-teal rounded-xl text-sm outline-none transition-all placeholder:text-gray-400 font-sans"
          />
          <button
            type="submit"
            disabled={isTyping || !inputValue.trim()}
            className="p-3 bg-primary-teal hover:bg-cyan-800 disabled:bg-gray-200 text-white disabled:text-gray-400 rounded-xl transition-all shadow-sm shrink-0 flex items-center justify-center cursor-pointer"
          >
            <Send className="h-4.5 w-4.5" />
          </button>
        </form>
      </div>
    </div>
  );
}
