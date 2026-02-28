"use client";

import { useState } from "react";

function JoinForm() {
  const [status, setStatus] = useState<"idle" | "sending" | "sent" | "error">("idle");
  const [msg, setMsg] = useState<string>("");

  return (
    <form
      onSubmit={async (e) => {
        e.preventDefault();
        setStatus("sending");
        setMsg("");

        const d = new FormData(e.currentTarget);
        const payload = {
          name: String(d.get("name") || ""),
          email: String(d.get("email") || ""),
          message: String(d.get("msg") || ""),
          // honeypot（bot対策）：人間は触らない
          website: String(d.get("website") || ""),
        };

        try {
          const res = await fetch("/api/contact", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(payload),
          });

          const data = await res.json().catch(() => ({}));

          if (!res.ok) {
            setStatus("error");
            setMsg(data?.error ?? "送信に失敗しました。");
            return;
          }

          setStatus("sent");
          setMsg("Initiated. メールを送信しました。返信をお待ちください。");
          e.currentTarget.reset();
        } catch {
          setStatus("error");
          setMsg("通信エラーが発生しました。");
        }
      }}
      className="mx-auto max-w-xl"
    >
      <div className="grid gap-4">
        {/* honeypot（見えない入力欄） */}
        <input
          name="website"
          tabIndex={-1}
          autoComplete="off"
          className="hidden"
        />

        <input
          name="name"
          required
          placeholder="Name"
          className="rounded-xl border border-amber-200/10 bg-white/5 px-4 py-3 outline-none backdrop-blur-md focus:ring-2 focus:ring-amber-400/60"
        />
        <input
          type="email"
          name="email"
          required
          placeholder="Email"
          className="rounded-xl border border-amber-200/10 bg-white/5 px-4 py-3 outline-none backdrop-blur-md focus:ring-2 focus:ring-amber-400/60"
        />
        <textarea
          name="msg"
          rows={4}
          placeholder="Why do you seek the Order?"
          className="rounded-xl border border-amber-200/10 bg-white/5 px-4 py-3 outline-none backdrop-blur-md focus:ring-2 focus:ring-amber-400/60"
        />

        <button
          disabled={status === "sending"}
          className="rounded-xl bg-gradient-to-r from-amber-500 to-yellow-600 px-6 py-3 text-sm font-semibold text-black shadow-[0_0_34px_-12px_rgba(245,158,11,0.85)] hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {status === "sending" ? "Initiating..." : "Enter the Circle"}
        </button>

        {/* 成功/失敗メッセージ */}
        {status === "sent" && (
          <p className="text-sm text-emerald-200/90">{msg}</p>
        )}
        {status === "error" && (
          <p className="text-sm text-red-200/90">{msg}</p>
        )}
      </div>
    </form>
  );
}

export default JoinForm;