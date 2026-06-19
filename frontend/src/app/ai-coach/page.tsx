'use client';

import React, { useState, useEffect, useRef } from 'react';
import AppLayout from '../../components/AppLayout';
import API from '../../lib/api';
import { 
  Bot, 
  Send, 
  Sparkles, 
  User, 
  Lightbulb, 
  BrainCircuit, 
  Gamepad2,
  BookOpen
} from 'lucide-react';

interface ChatMessage {
  id: string;
  sender: 'USER' | 'COACH';
  text: string;
}

export default function AICoachPage() {
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'welcome',
      sender: 'COACH',
      text: "Hello! I'm your AI Productivity Coach. I can analyze your schedule, help you outline study plans, suggest workout buffers, or optimize tomorrow's routine. What can I help you achieve today?"
    }
  ]);
  const [inputText, setInputText] = useState('');
  const [loading, setLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const quickPrompts = [
    { text: "Organize tomorrow's routine", icon: BrainCircuit },
    { text: "Create study plan for exams", icon: BookOpen },
    { text: "Suggest productivity improvements", icon: Lightbulb },
    { text: "Help me fit a workout today", icon: Sparkles },
  ];

  const handleSendMessage = async (text: string) => {
    if (!text.trim() || loading) return;

    const userMsg: ChatMessage = {
      id: Math.random().toString(),
      sender: 'USER',
      text,
    };

    setMessages((prev) => [...prev, userMsg]);
    setInputText('');
    setLoading(true);

    try {
      const response = await API.post('/api/ai/chat', { message: text });
      const coachMsg: ChatMessage = {
        id: Math.random().toString(),
        sender: 'COACH',
        text: response.data.response,
      };
      setMessages((prev) => [...prev, coachMsg]);
    } catch (err) {
      const errorMsg: ChatMessage = {
        id: Math.random().toString(),
        sender: 'COACH',
        text: "I'm having trouble connecting right now. Please ensure your GEMINI_API_KEY is configured on the backend.",
      };
      setMessages((prev) => [...prev, errorMsg]);
    } finally {
      setLoading(false);
    }
  };

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, loading]);

  return (
    <AppLayout>
      <div className="flex flex-col h-[calc(100vh-10rem)]">
        {/* Header */}
        <div className="mb-6">
          <h1 className="text-3xl font-bold tracking-tight text-foreground flex items-center gap-2.5">
            <Bot className="w-8 h-8 text-primary" />
            AI Coach
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            Converse with the coach to optimize tasks, workloads, and routines.
          </p>
        </div>

        {/* Chat area container */}
        <div className="flex-1 flex flex-col min-h-0 rounded-3xl glass-card border overflow-hidden">
          {/* Quick suggestions at top (show only if chat has few messages) */}
          {messages.length === 1 && (
            <div className="p-6 border-b border-border/40 bg-muted/10">
              <span className="text-[10px] uppercase font-bold text-muted-foreground tracking-wider block mb-3">
                Suggested Prompts
              </span>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {quickPrompts.map((p, idx) => {
                  const Icon = p.icon;
                  return (
                    <button
                      key={idx}
                      onClick={() => handleSendMessage(p.text)}
                      className="p-3 rounded-xl border border-border/40 hover:border-primary/20 bg-muted/15 hover:bg-primary/5 text-left text-xs font-semibold text-foreground flex items-center gap-2.5 transition-all active:scale-[0.99] theme-card-item"
                    >
                      <div className="p-1.5 rounded-lg bg-primary/20 text-primary">
                        <Icon className="w-3.5 h-3.5" />
                      </div>
                      {p.text}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Messages log */}
          <div className="flex-1 overflow-y-auto p-6 space-y-4">
            {messages.map((m) => {
              const isCoach = m.sender === 'COACH';
              return (
                <div key={m.id} className={`flex items-start gap-3.5 ${isCoach ? '' : 'flex-row-reverse'}`}>
                  {/* Avatar */}
                  <div className={`
                    w-9 h-9 rounded-full flex items-center justify-center border flex-shrink-0
                    ${isCoach 
                      ? 'bg-primary/20 text-primary border-primary/30' 
                      : 'bg-indigo-500/20 text-primary border-indigo-500/30'
                    }
                  `}>
                    {isCoach ? <Bot className="w-4 h-4" /> : <User className="w-4 h-4" />}
                  </div>

                  {/* Message bubble */}
                  <div className={`
                    p-4 rounded-2xl max-w-[75%] border text-sm leading-relaxed text-foreground
                    ${isCoach 
                      ? 'glass-card text-left' 
                      : 'bg-gradient-to-r from-primary to-indigo-600 text-white text-left'
                    }
                  `}>
                    <p className="whitespace-pre-wrap">{m.text}</p>
                  </div>
                </div>
              );
            })}

            {/* Loading / Typing indicator */}
            {loading && (
              <div className="flex items-start gap-3.5">
                <div className="w-9 h-9 rounded-full bg-primary/20 text-primary border border-primary/30 flex items-center justify-center flex-shrink-0 animate-pulse">
                  <Bot className="w-4 h-4" />
                </div>
                <div className="p-4 rounded-2xl glass-card border flex items-center gap-1.5 min-w-[60px]">
                  <span className="w-2 h-2 bg-indigo-400 rounded-full animate-bounce" />
                  <span className="w-2 h-2 bg-indigo-400 rounded-full animate-bounce [animation-delay:0.2s]" />
                  <span className="w-2 h-2 bg-indigo-400 rounded-full animate-bounce [animation-delay:0.4s]" />
                </div>
              </div>
            )}

            <div ref={messagesEndRef} />
          </div>

          {/* Form Input */}
          <div className="p-4 border-t border-border/40 bg-muted/10">
            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleSendMessage(inputText);
              }}
              className="flex gap-3"
            >
              <input
                type="text"
                value={inputText}
                onChange={(e) => setInputText(e.target.value)}
                placeholder="Ask the productivity coach anything..."
                className="flex-1 px-4 py-3 rounded-xl text-sm placeholder-muted-foreground theme-input"
              />
              <button
                type="submit"
                disabled={!inputText.trim() || loading}
                className="p-3 rounded-xl bg-primary text-white hover:bg-primary/95 transition-all disabled:opacity-50 active:scale-[0.98]"
              >
                <Send className="w-4.5 h-4.5" />
              </button>
            </form>
          </div>
        </div>
      </div>
    </AppLayout>
  );
}
