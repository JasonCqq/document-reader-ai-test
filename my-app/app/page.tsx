"use client";

import { type FormEvent, useState } from "react";

export default function Home() {
  const [text, setText] = useState("Sample text");
  const [prompt, setPrompt] = useState("");
  const [result, setResult] = useState("");
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setIsLoading(true);
    setError("");
    setResult("");

    try {
      const response = await fetch("/api/gemini", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ prompt }),
      });
      const data: unknown = await response.json();

      if (!response.ok) {
        const message =
          typeof data === "object" &&
          data !== null &&
          "error" in data &&
          typeof data.error === "string"
            ? data.error
            : "The request failed. Please try again.";
        setError(message);
        return;
      }

      if (
        typeof data === "object" &&
        data !== null &&
        "result" in data &&
        typeof data.result === "string"
      ) {
        setResult(data.result);
      } else {
        setError("The server returned an invalid response.");
      }
    } catch {
      setError("Could not reach the server. Please try again.");
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <main className="flex flex-1 items-center justify-center bg-zinc-50 px-6 py-16 font-sans dark:bg-black">
      <section className="flex w-full max-w-xl flex-col gap-6 rounded-lg bg-white p-8 text-black shadow-sm dark:bg-zinc-900 dark:text-zinc-50">
        <h1 className="text-2xl font-semibold">Document reader</h1>

        <label className="flex flex-col gap-2 text-sm font-medium">
          Upload a file
          <input type="file" className="text-sm font-normal" />
        </label>

        <label className="flex flex-col gap-2 text-sm font-medium">
          Text
          <input
            type="text"
            value={text}
            onChange={(event) => setText(event.target.value)}
            className="rounded border border-zinc-300 bg-transparent px-3 py-2 text-sm font-normal dark:border-zinc-700"
          />
        </label>

        <p className="text-sm">{text}</p>

        <form onSubmit={handleSubmit} className="flex flex-col gap-3">
          <label htmlFor="prompt" className="text-sm font-medium">
            Ask Gemini
          </label>
          <input
            id="prompt"
            type="text"
            value={prompt}
            onChange={(event) => setPrompt(event.target.value)}
            required
            className="rounded border border-zinc-300 bg-transparent px-3 py-2 text-sm font-normal dark:border-zinc-700"
          />
          <button
            type="submit"
            disabled={isLoading}
            className="w-fit rounded bg-zinc-900 px-4 py-2 text-sm text-white disabled:opacity-50 dark:bg-zinc-100 dark:text-black"
          >
            {isLoading ? "Submitting..." : "Submit"}
          </button>
        </form>

        {error && <p role="alert" className="text-sm text-red-600">{error}</p>}
        {result && <p aria-live="polite" className="text-sm">{result}</p>}
      </section>
    </main>
  );
}
