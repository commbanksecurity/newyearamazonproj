"use client";
import { useState, type FormEvent } from "react";

export default function EmailPreviewForm() {
  const [token, setToken] = useState("");
  const [sending, setSending] = useState(false);
  const [result, setResult] = useState<{ ok: boolean; message: string } | null>(null);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (sending || result?.ok) return;
    setResult(null);
    setSending(true);
    try {
      const res = await fetch("/api/order-email-preview", {
        method: "POST",
        headers: { Authorization: `Bearer ${token}` },
        cache: "no-store",
      });
      const data = await res.json();
      if (!res.ok || data.accepted !== true) {
        setResult({ ok: false, message: data.error || "Could not confirm the send." });
        return;
      }
      setToken("");
      setResult({ ok: true, message: "Resend accepted the sample email. Check your inbox and the Resend email log." });
    } catch {
      setResult({ ok: false, message: "The send could not be confirmed. Check Resend logs before retrying." });
    } finally {
      setSending(false);
    }
  }

  return (
    <form className="mt-6 space-y-4" onSubmit={submit}>
      <label htmlFor="preview-token" className="block text-sm font-semibold text-slate-700">Preview access token</label>
      <input
        id="preview-token"
        type="password"
        autoComplete="off"
        required
        minLength={32}
        maxLength={512}
        value={token}
        disabled={sending || result?.ok}
        onChange={(e) => setToken(e.target.value)}
        className="w-full rounded-lg border border-slate-300 px-3 py-3 text-sm outline-none focus:ring-2 focus:ring-emerald-700"
      />
      <button type="submit" disabled={sending || token.length < 32 || result?.ok}
        className="w-full rounded-lg bg-ozzy-primary px-4 py-3 text-sm font-semibold text-white disabled:cursor-not-allowed disabled:opacity-50">
        {sending ? "Sending…" : result?.ok ? "Sample accepted" : "Send sample email"}
      </button>
      {result && <p role="status" className={result.ok ? "text-sm text-emerald-700" : "text-sm text-red-700"}>{result.message}</p>}
    </form>
  );
}
