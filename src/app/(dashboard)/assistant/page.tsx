"use client";

import React, { useEffect, useRef, useState } from "react";
import { Bot, Send, User as UserIcon, Loader2, RotateCcw, Sparkles } from "lucide-react";
import { toast } from "sonner";

import { aiService } from "@/services/hrms.service";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";

interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  source?: "groq" | "fallback";
}

const SUGGESTED_QUESTIONS = [
  "What is the company's leave policy?",
  "How do I apply for sick leave?",
  "How can I check my attendance?",
  "What is the process for requesting leave?",
  "How does attendance tracking work?",
];

export default function AssistantPage() {
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: "welcome",
      role: "assistant",
      content:
        "Hello! I am the HRMS AI Assistant. Ask me about our leave policies, attendance tracking, working hours, or how to submit requests in HRMS.",
    },
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading]);

  const sendMessage = async (text: string) => {
    const trimmed = text.trim();
    if (!trimmed || loading) return;

    const userMsg: ChatMessage = {
      id: `user-${Date.now()}`,
      role: "user",
      content: trimmed,
    };

    const history = messages
      .filter((m) => m.id !== "welcome")
      .map((m) => ({ role: m.role, content: m.content }));

    setMessages((prev) => [...prev, userMsg]);
    setInput("");
    setLoading(true);

    try {
      const res = await aiService.chat(trimmed, history);
      const botMsg: ChatMessage = {
        id: `bot-${Date.now()}`,
        role: "assistant",
        content: res.reply,
        source: res.source,
      };
      setMessages((prev) => [...prev, botMsg]);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to reach AI Assistant");
      setMessages((prev) => [
        ...prev,
        {
          id: `err-${Date.now()}`,
          role: "assistant",
          content:
            "I encountered a temporary connection issue. Please try again in a moment, or check the Leave Management and Attendance pages directly.",
          source: "fallback",
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      sendMessage(input);
    }
  };

  const resetChat = () => {
    setMessages([
      {
        id: "welcome",
        role: "assistant",
        content:
          "Conversation cleared. How can I help you with HRMS policies or workflows?",
      },
    ]);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="space-y-0.5">
          <h2 className="text-xl font-semibold tracking-tight">AI HR Assistant</h2>
          <p className="text-sm text-muted-foreground">
            Powered by Groq server-side AI with official HRMS policy grounding.
          </p>
        </div>
        <Button variant="outline" size="sm" onClick={resetChat}>
          <RotateCcw className="mr-1.5 h-3.5 w-3.5" />
          New Chat
        </Button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        {/* Suggested Questions Sidebar */}
        <Card className="border-border lg:col-span-1 h-fit">
          <CardHeader className="pb-3">
            <CardTitle className="text-sm flex items-center gap-2">
              <Sparkles className="h-4 w-4" />
              Suggested Questions
            </CardTitle>
            <CardDescription className="text-xs">
              Click any question to ask the assistant.
            </CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col gap-2">
            {SUGGESTED_QUESTIONS.map((q) => (
              <Button
                key={q}
                variant="outline"
                size="sm"
                className="h-auto py-2 px-3 text-left justify-start whitespace-normal text-xs font-normal"
                disabled={loading}
                onClick={() => sendMessage(q)}
              >
                {q}
              </Button>
            ))}
          </CardContent>
        </Card>

        {/* Chat Container */}
        <Card className="lg:col-span-3 flex flex-col h-[600px] py-0 gap-0">
          <CardHeader className="py-3.5 px-5 flex flex-row items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="flex h-8 w-8 items-center justify-center rounded-md bg-primary text-primary-foreground">
                <Bot className="h-4 w-4" />
              </div>
              <div>
                <CardTitle className="text-sm font-semibold">HRMS AI</CardTitle>
                <CardDescription className="text-xs">
                  Policy-grounded HR guidance
                </CardDescription>
              </div>
            </div>
            <Badge variant="outline" className="text-[11px]">
              Server-Side Secured
            </Badge>
          </CardHeader>

          <Separator />

          {/* Messages Area */}
          <CardContent className="flex-1 overflow-y-auto p-5 space-y-4">
            {messages.map((msg) => (
              <div
                key={msg.id}
                className={cn(
                  "flex items-start gap-3",
                  msg.role === "user" ? "flex-row-reverse" : "flex-row"
                )}
              >
                <div
                  className={cn(
                    "flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-border",
                    msg.role === "user"
                      ? "bg-primary text-primary-foreground"
                      : "bg-muted text-foreground"
                  )}
                >
                  {msg.role === "user" ? (
                    <UserIcon className="h-4 w-4" />
                  ) : (
                    <Bot className="h-4 w-4" />
                  )}
                </div>

                <div
                  className={cn(
                    "max-w-[80%] rounded-lg px-4 py-2.5 text-sm whitespace-pre-wrap leading-relaxed",
                    msg.role === "user"
                      ? "bg-primary text-primary-foreground"
                      : "bg-muted text-foreground border border-border"
                  )}
                >
                  {msg.content}
                  {msg.source === "fallback" && (
                    <p className="mt-2 text-[10px] opacity-70 border-t border-border/50 pt-1">
                      Offline Policy Fallback
                    </p>
                  )}
                </div>
              </div>
            ))}

            {loading && (
              <div className="flex items-start gap-3">
                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-border bg-muted">
                  <Bot className="h-4 w-4" />
                </div>
                <div className="rounded-lg bg-muted border border-border px-4 py-2.5 text-sm flex items-center gap-2 text-muted-foreground">
                  <Loader2 className="h-4 w-4 animate-spin" />
                  <span>Thinking...</span>
                </div>
              </div>
            )}
            <div ref={bottomRef} />
          </CardContent>

          <Separator />

          {/* Chat Input */}
          <div className="p-4 flex items-end gap-2">
            <Textarea
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Ask about leave policy, attendance, or HR procedures..."
              rows={2}
              className="resize-none"
              disabled={loading}
            />
            <Button
              type="button"
              size="icon"
              className="h-10 w-10 shrink-0"
              disabled={loading || !input.trim()}
              onClick={() => sendMessage(input)}
              aria-label="Send message"
            >
              {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
            </Button>
          </div>
        </Card>
      </div>
    </div>
  );
}
