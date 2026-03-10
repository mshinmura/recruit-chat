"use client";

import { useEffect, useState, useRef } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { api, getSessionToken } from "@/lib/api-client";
import { DIAGNOSIS_QUESTIONS, TOTAL_DIAGNOSIS_STEPS } from "@/lib/diagnosis-questions";

type Message = { id: string; role: string; content: string; timestamp: string };

export default function ChatPage() {
  const router = useRouter();
  const [sessionOk, setSessionOk] = useState<boolean | null>(null);
  const [nickname, setNickname] = useState("");
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [diagnosisPhase, setDiagnosisPhase] = useState<"idle" | "in_progress" | "completed">("idle");
  const [diagnosisStep, setDiagnosisStep] = useState(0);
  const [currentQuestion, setCurrentQuestion] = useState<string | null>(null);
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    (async () => {
      if (!getSessionToken()) {
        router.replace("/");
        return;
      }
      const { data, error } = await api.session.verify();
      if (error || !data) {
        router.replace("/");
        return;
      }
      setNickname(data.nickname);
      setSessionOk(true);
      const his = await api.chat.history();
      if (his.data) setMessages(his.data);
      const hasDiagnosis = his.data?.some((m) => m.role === "user" && m.content.startsWith("[診断Q"));
      if (hasDiagnosis && his.data?.length) {
        setDiagnosisPhase("in_progress");
        const lastUser = [...his.data].reverse().find((m) => m.role === "user" && m.content.startsWith("[診断Q"));
        if (lastUser) {
          const match = lastUser.content.match(/\[診断Q(\d+)\]/);
          const step = match ? parseInt(match[1], 10) : 0;
          setDiagnosisStep(step);
          if (step < TOTAL_DIAGNOSIS_STEPS) setCurrentQuestion(DIAGNOSIS_QUESTIONS[step]);
        } else {
          setCurrentQuestion(DIAGNOSIS_QUESTIONS[0]);
        }
      }
    })();
  }, [router]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  async function handleSend(e: React.FormEvent) {
    e.preventDefault();
    const text = input.trim();
    if (!text || loading) return;

    setInput("");
    setMessages((prev) => [...prev, { id: "", role: "user", content: text, timestamp: new Date().toISOString() }]);
    setLoading(true);

    if (diagnosisPhase === "in_progress" && currentQuestion) {
      const { data, error } = await api.diagnosis.answer(text);
      setLoading(false);
      if (error) {
        setMessages((prev) => prev.slice(0, -1));
        return;
      }
      if (data?.completed && data.result) {
        setDiagnosisPhase("completed");
        setCurrentQuestion(null);
        setDiagnosisStep(TOTAL_DIAGNOSIS_STEPS);
        router.push("/chat/result");
        return;
      }
      setDiagnosisStep(data?.step ?? diagnosisStep + 1);
      setCurrentQuestion(data?.question ?? null);
      setMessages((prev) => [
        ...prev,
        {
          id: "sys",
          role: "assistant",
          content: data?.question ? `次の質問: ${data.question}` : "",
          timestamp: new Date().toISOString(),
        },
      ]);
      return;
    }

    const res = await api.chat.send(text);
    if (!res.ok) {
      setLoading(false);
      return;
    }
    const reader = res.body?.getReader();
    const decoder = new TextDecoder();
    let assistantContent = "";
    setMessages((prev) => [...prev, { id: "ai", role: "assistant", content: "", timestamp: new Date().toISOString() }]);
    if (reader) {
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        const chunk = decoder.decode(value, { stream: true });
        assistantContent += chunk;
        setMessages((prev) => {
          const next = [...prev];
          const last = next[next.length - 1];
          if (last.role === "assistant") next[next.length - 1] = { ...last, content: assistantContent };
          return next;
        });
      }
    }
    setLoading(false);
  }

  async function startDiagnosis() {
    setLoading(true);
    const { data, error } = await api.diagnosis.start();
    setLoading(false);
    if (error || !data) return;
    setDiagnosisPhase("in_progress");
    setCurrentQuestion(data.question);
    setDiagnosisStep(0);
    setMessages((prev) => [
      ...prev,
      {
        id: "q0",
        role: "assistant",
        content: `診断を開始します。${data.question}`,
        timestamp: new Date().toISOString(),
      },
    ]);
  }

  if (sessionOk === null) {
    return (
      <main className="min-h-screen flex items-center justify-center bg-fuji-light">
        <p className="text-fuji-primary">読み込み中…</p>
      </main>
    );
  }

  return (
    <main className="min-h-screen flex flex-col bg-fuji-light">
      <header className="bg-fuji-primary text-white px-4 py-3 flex items-center justify-between">
        <span className="font-semibold">フジ物産 適職診断</span>
        <span className="text-sm opacity-90">{nickname}</span>
      </header>

      <div className="flex-1 overflow-y-auto p-4 space-y-4 max-w-2xl mx-auto w-full">
        {messages.length === 0 && (
          <div className="text-center py-8">
            <p className="text-fuji-secondary mb-4">チャットで15問の適職診断ができます。</p>
            <button
              onClick={startDiagnosis}
              disabled={loading}
              className="px-6 py-3 rounded-lg bg-fuji-accent text-white font-medium hover:bg-orange-600 disabled:opacity-50"
            >
              診断を開始する
            </button>
          </div>
        )}
        {messages.map((m, i) => (
          <div
            key={m.id || i}
            className={`flex ${m.role === "user" ? "justify-end" : "justify-start"}`}
          >
            <div
              className={`max-w-[85%] rounded-2xl px-4 py-2 ${
                m.role === "user"
                  ? "bg-fuji-secondary text-white"
                  : "bg-white border border-fuji-primary/10 text-fuji-primary"
              }`}
            >
              <p className="whitespace-pre-wrap text-sm">{m.content}</p>
            </div>
          </div>
        ))}
        {loading && (
          <div className="flex justify-start">
            <div className="bg-white border rounded-2xl px-4 py-2 text-fuji-primary/70">
              ...
            </div>
          </div>
        )}
        <div ref={bottomRef} />
      </div>

      {diagnosisPhase === "in_progress" && (
        <p className="text-center text-sm text-fuji-secondary px-4 py-1">
          診断 {diagnosisStep + 1} / {TOTAL_DIAGNOSIS_STEPS}
        </p>
      )}
      {diagnosisPhase === "completed" && (
        <div className="text-center py-2 px-4">
          <Link
            href="/chat/result"
            className="text-fuji-accent font-medium underline"
          >
            診断結果を見る
          </Link>
        </div>
      )}

      <form onSubmit={handleSend} className="p-4 border-t bg-white">
        <div className="flex gap-2 max-w-2xl mx-auto">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder={currentQuestion ? "回答を入力…" : "メッセージを入力…"}
            className="flex-1 px-4 py-2 rounded-lg border border-fuji-primary/20 focus:border-fuji-accent focus:outline-none"
            disabled={loading}
          />
          <button
            type="submit"
            disabled={loading}
            className="px-4 py-2 rounded-lg bg-fuji-primary text-white font-medium hover:bg-fuji-secondary disabled:opacity-50"
          >
            送信
          </button>
        </div>
      </form>
    </main>
  );
}
