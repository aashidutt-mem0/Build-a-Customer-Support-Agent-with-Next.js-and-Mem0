"use client";

import { FormEvent, useMemo, useRef, useState } from "react";

type Message = {
  role: "user" | "assistant";
  content: string;
};

export default function SupportChat() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [userId, setUserId] = useState("user-001");
  const [loading, setLoading] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const canSend = input.trim().length > 0 && userId.trim().length > 0 && !loading;
  const sessionLabel = useMemo(
    () => (messages.length === 0 ? "New session" : `${messages.length} messages`),
    [messages.length],
  );

  async function sendMessage(event?: FormEvent<HTMLFormElement>) {
    event?.preventDefault();

    if (!canSend) {
      return;
    }

    const userMessage: Message = { role: "user", content: input.trim() };
    const updatedMessages = [...messages, userMessage];

    setMessages(updatedMessages);
    setInput("");
    setLoading(true);

    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          messages: updatedMessages,
          userId: userId.trim(),
        }),
      });

      const data = (await response.json()) as { message?: string; error?: string };

      if (!response.ok) {
        throw new Error(data.error ?? "The support agent could not respond.");
      }

      setMessages([
        ...updatedMessages,
        {
          role: "assistant",
          content: data.message ?? "I couldn't process that.",
        },
      ]);
    } catch (error) {
      const fallback =
        error instanceof Error
          ? error.message
          : "Something went wrong. Please try again.";
      setMessages([
        ...updatedMessages,
        {
          role: "assistant",
          content: fallback,
        },
      ]);
    } finally {
      setLoading(false);
      inputRef.current?.focus();
    }
  }

  function startNewSession() {
    setMessages([]);
    setInput("");
    inputRef.current?.focus();
  }

  return (
    <main className="min-h-screen bg-[#f6f3ed] px-4 py-6 text-neutral-950 sm:px-6 lg:px-8">
      <section className="mx-auto flex min-h-[calc(100vh-3rem)] w-full max-w-5xl flex-col gap-5">
        <header className="flex flex-col gap-4 border-b border-neutral-300 pb-5 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-sm font-medium uppercase tracking-[0.12em] text-emerald-700">
              Mem0 Customer Support
            </p>
            <h1 className="mt-2 max-w-2xl text-3xl font-semibold tracking-normal text-neutral-950 sm:text-4xl">
              Support that remembers the customer.
            </h1>
          </div>
          <button
            type="button"
            onClick={startNewSession}
            className="h-10 rounded-md border border-neutral-400 px-4 text-sm font-medium text-neutral-800 transition hover:bg-white disabled:cursor-not-allowed disabled:opacity-50"
            disabled={loading || messages.length === 0}
          >
            New session
          </button>
        </header>

        <div className="grid flex-1 gap-5 lg:grid-cols-[280px_1fr]">
          <aside className="flex flex-col gap-4 border-b border-neutral-300 pb-5 lg:border-b-0 lg:border-r lg:pb-0 lg:pr-5">
            <label className="block">
              <span className="text-sm font-medium text-neutral-800">User ID</span>
              <input
                type="text"
                value={userId}
                onChange={(event) => setUserId(event.target.value)}
                className="mt-2 h-11 w-full rounded-md border border-neutral-400 bg-white px-3 text-sm outline-none transition focus:border-emerald-700 focus:ring-2 focus:ring-emerald-700/20"
                placeholder="user-001"
              />
            </label>
            <div className="rounded-md border border-neutral-300 bg-white p-4">
              <dl className="space-y-3 text-sm">
                <div>
                  <dt className="text-neutral-500">Current state</dt>
                  <dd className="font-medium text-neutral-950">{sessionLabel}</dd>
                </div>
                <div>
                  <dt className="text-neutral-500">Memory scope</dt>
                  <dd className="break-words font-medium text-neutral-950">
                    {userId.trim() || "Missing user ID"}
                  </dd>
                </div>
              </dl>
            </div>
          </aside>

          <section className="flex min-h-[560px] flex-col overflow-hidden rounded-md border border-neutral-300 bg-white">
            <div className="flex items-center justify-between border-b border-neutral-200 px-4 py-3">
              <div>
                <h2 className="text-sm font-semibold text-neutral-950">
                  Live support chat
                </h2>
                <p className="text-xs text-neutral-500">
                  Close the tab, reopen it, keep the same user ID, and ask for an update.
                </p>
              </div>
              {loading ? (
                <span className="rounded-full bg-amber-100 px-3 py-1 text-xs font-medium text-amber-800">
                  Thinking
                </span>
              ) : (
                <span className="rounded-full bg-emerald-100 px-3 py-1 text-xs font-medium text-emerald-800">
                  Ready
                </span>
              )}
            </div>

            <div className="flex-1 space-y-4 overflow-y-auto bg-neutral-50 p-4">
              {messages.length === 0 ? (
                <div className="grid h-full min-h-80 place-items-center text-center">
                  <div className="max-w-sm">
                    <p className="text-base font-medium text-neutral-800">
                      Start with a delayed order, then begin a new session.
                    </p>
                    <p className="mt-2 text-sm text-neutral-500">
                      Try: My order #1234 has not arrived. It has been 10 days.
                    </p>
                  </div>
                </div>
              ) : (
                messages.map((message, index) => (
                  <div
                    key={`${message.role}-${index}`}
                    className={`flex ${
                      message.role === "user" ? "justify-end" : "justify-start"
                    }`}
                  >
                    <div
                      className={`max-w-[82%] rounded-md px-4 py-3 text-sm leading-6 shadow-sm sm:max-w-[68%] ${
                        message.role === "user"
                          ? "bg-emerald-700 text-white"
                          : "border border-neutral-200 bg-white text-neutral-900"
                      }`}
                    >
                      {message.content}
                    </div>
                  </div>
                ))
              )}
              {loading && (
                <div className="flex justify-start">
                  <div className="rounded-md border border-neutral-200 bg-white px-4 py-3 text-sm text-neutral-500 shadow-sm">
                    Thinking...
                  </div>
                </div>
              )}
            </div>

            <form
              onSubmit={sendMessage}
              className="flex gap-3 border-t border-neutral-200 bg-white p-4"
            >
              <input
                ref={inputRef}
                type="text"
                value={input}
                onChange={(event) => setInput(event.target.value)}
                className="h-11 min-w-0 flex-1 rounded-md border border-neutral-400 px-3 text-sm outline-none transition focus:border-emerald-700 focus:ring-2 focus:ring-emerald-700/20 disabled:bg-neutral-100"
                placeholder="Describe the customer issue..."
                disabled={loading}
              />
              <button
                type="submit"
                disabled={!canSend}
                className="h-11 rounded-md bg-neutral-950 px-5 text-sm font-semibold text-white transition hover:bg-neutral-800 disabled:cursor-not-allowed disabled:opacity-50"
              >
                Send
              </button>
            </form>
          </section>
        </div>
      </section>
    </main>
  );
}
