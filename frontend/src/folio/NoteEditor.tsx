import { useState, useEffect } from "react";
import { Upload, Bookmark } from "lucide-react";
import { api } from "../api";

const sample =
  "Our pilot starts on Friday with ten volunteers. Mira will collect feedback and share the top three issues on Monday.";
const field =
  "mt-2 block w-full rounded-lg border border-stone-400 bg-white p-3 text-base font-normal";

export function NoteEditor({ onSaved }: { onSaved: () => void }) {
  const [title, setTitle] = useState("");
  const [text, setText] = useState("");
  const [ai, setAI] = useState(false),
    [available, configure] = useState<boolean | null>(false);
  const [saved, setSaved] = useState(false);
  const [busy, setBusy] = useState(""),
    [error, setError] = useState("");
  async function run(message: string, task: () => Promise<void>) {
    setSaved(false);
    setBusy(message);
    setError("");
    try {
      await task();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Request failed");
    } finally {
      setBusy("");
    }
  }
  function checkAI() {
    api<{ ai: boolean }>("status")
      .then((result) => configure(result.ai))
      .catch(() => configure(null));
  }
  useEffect(checkAI, []);
  function replaceDraft() {
    return !(title || text) || confirm("Replace the current draft?");
  }
  function upload(file: File) {
    if (file.size > 5_000_000) {
      setError("Choose a file up to 5 MB.");
      return;
    }
    if (!replaceDraft()) return;
    void run("Reading file…", async () => {
      const body = new FormData();
      body.append("file", file);
      const result = await api<{ text: string }>("extract", {
        method: "POST",
        body,
      });
      setAI(false);
      setText(result.text);
      setTitle(file.name.slice(0, 160));
    });
  }
  function save() {
    void run("Saving…", async () => {
      await api("notes", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title, text, ai }),
      });
      onSaved();
      setSaved(true);
      setTitle("");
      setText("");
      setAI(false);
    });
  }
  // Python slices by Unicode code point, including emoji.
  const length = Array.from(text.trim()).length;
  const tooLong = length > 50000;
  return (
    <form
      onChange={() => setSaved(false)}
      onSubmit={(e) => {
        e.preventDefault();
        save();
      }}
      className="min-w-0"
    >
      <h1 className="font-serif text-4xl tracking-tight md:text-5xl">
        New note
      </h1>
      <fieldset disabled={!!busy} className="min-w-0 space-y-5">
        <div className="flex flex-wrap items-center gap-4 mt-6">
          <label className="flex items-center gap-2 rounded-lg border border-stone-400 bg-white px-4 py-3 text-sm font-semibold hover:bg-stone-100">
            <Upload size={16} /> Import file
            <input
              type="file"
              className="sr-only"
              accept=".pdf,.csv,.txt"
              aria-describedby="formats"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) upload(file);
                e.target.value = "";
              }}
            />
          </label>
          <span id="formats" className="text-sm text-stone-600">
            PDF, TXT or CSV · 5 MB max
          </span>
        </div>
        <label className="block font-semibold text-sm">
          Title
          <input
            required
            maxLength={160}
            className={field}
            value={title}
            placeholder="Give your note a name"
            onChange={(e) => setTitle(e.target.value)}
          />
        </label>
        <label className="block font-semibold text-sm">
          Document text
          <textarea
            required
            rows={7}
            className={field}
            value={text}
            aria-describedby="limit"
            placeholder="Paste text here or import a file above."
            onChange={(e) => setText(e.target.value)}
          />
        </label>
        {available === null && (
          <p className="text-sm">
            AI status unavailable.{" "}
            <button type="button" className="underline" onClick={checkAI}>
              Check again
            </button>
          </p>
        )}
        {available && (
          <label className="block text-sm">
            <input
              type="checkbox"
              checked={ai}
              onChange={(e) => setAI(e.target.checked)}
            />{" "}
            Send full text to the configured AI provider for a summary
          </label>
        )}
        <p
          id="limit"
          className={
            tooLong || (!ai && length > 320)
              ? "text-sm text-orange-900"
              : "text-sm text-stone-600"
          }
        >
          {tooLong
            ? "Shorten this text to 50,000 characters."
            : ai
              ? "Only the summary and title will be stored."
              : length > 320
                ? "Only the first 320 of " +
                  length +
                  " characters will be saved."
                : "Excerpts save up to 320 characters on this device."}
        </p>
        <div className="flex flex-wrap items-center gap-5">
          <button
            disabled={!title.trim() || !length || tooLong}
            className="flex items-center gap-2 rounded-lg bg-blue-800 hover:bg-blue-900 px-5 py-3 text-white font-semibold"
          >
            <Bookmark size={17} />
            {ai ? "Summarize and save" : "Save excerpt"}
          </button>
          <button
            type="button"
            className="text-sm underline underline-offset-4"
            onClick={() => {
              if (replaceDraft()) {
                setAI(false);
                setSaved(false);
                setError("");
                setTitle("Pilot briefing");
                setText(sample);
              }
            }}
          >
            Try sample
          </button>
        </div>
      </fieldset>
      <p role="status" className="mt-3 text-sm">
        {busy || (saved && "Saved to Recent notes.")}
      </p>
      {error && (
        <p role="alert" className="text-red-800">
          {error}
        </p>
      )}
    </form>
  );
}
