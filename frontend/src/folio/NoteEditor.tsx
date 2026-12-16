import { useEffect, useState, type FormEvent } from "react";
import { api } from "../api";

const emptyDraft = { title: "", text: "", ai: false };
const sample = {
  title: "Pilot briefing",
  text: "Our pilot starts on Friday with ten volunteers. Mira will collect feedback and share the top three issues on Monday.",
};
const field =
  "block w-full mt-2 rounded-lg border border-stone-400 bg-white p-3 text-base font-normal";
type Feedback = { kind: "busy" | "error" | "saved"; message: string };

export function NoteEditor({ onSaved }: { onSaved: () => void }) {
  const [draft, setDraft] = useState(emptyDraft);
  const [feedback, setFeedback] = useState<Feedback>();
  const [available, setAvailable] = useState<boolean | null>(false);
  const { title, text, ai } = draft;
  const length = Array.from(text.trim()).length;
  const tooLong = length > 50000;
  const truncated = !ai && length > 320;
  const busy = feedback?.kind === "busy";

  function checkAI() {
    api<{ ai: boolean }>("status")
      .then((result) => setAvailable(result.ai))
      .catch(() => setAvailable(null));
  }
  useEffect(checkAI, []);

  function update(change: Partial<typeof emptyDraft>) {
    setDraft({ ...draft, ...change });
    setFeedback(undefined);
  }

  async function load(file?: File) {
    if ((title || text) && !confirm("Replace the current draft?")) return;
    if (!file) return update({ ...sample, ai: false });
    if (file.size > 5_000_000)
      return setFeedback({
        kind: "error",
        message: "Choose a file up to 5 MB.",
      });
    setFeedback({ kind: "busy", message: "Reading file…" });
    try {
      const body = new FormData();
      body.append("file", file);
      const result = await api<{ text: string }>("extract", {
        method: "POST",
        body,
      });
      update({ title: file.name.slice(0, 160), text: result.text, ai: false });
    } catch (e) {
      report(e);
    }
  }

  function report(e: unknown) {
    setFeedback({
      kind: "error",
      message: e instanceof Error ? e.message : "Request failed. Try again.",
    });
  }

  async function save(event: FormEvent) {
    event.preventDefault();
    setFeedback({ kind: "busy", message: "Saving…" });
    try {
      await api("notes", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(draft),
      });
      setDraft(emptyDraft);
      setFeedback({ kind: "saved", message: "Saved to Recent notes." });
      onSaved();
    } catch (e) {
      report(e);
    }
  }

  let hint = ai
    ? "Only the summary and title will be stored."
    : "Save up to 320 characters locally.";
  if (truncated)
    hint = `Only the first 320 of ${length} characters will be saved.`;
  if (tooLong) hint = "Shorten this text to 50,000 characters.";

  return (
    <form onSubmit={save} className="min-w-0">
      <h1 className="font-serif text-4xl tracking-tight md:text-5xl">
        New note
      </h1>
      <fieldset disabled={busy} className="mt-6 min-w-0 space-y-5 text-sm">
        <div className="flex flex-wrap items-center gap-3">
          <label className="cursor-pointer rounded-lg border border-stone-400 bg-white px-4 py-3 font-semibold hover:bg-stone-100 focus-within:ring-2">
            Import file
            <input
              type="file"
              className="sr-only"
              accept=".pdf,.csv,.txt"
              aria-describedby="formats"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) void load(file);
                e.target.value = "";
              }}
            />
          </label>
          <span id="formats" className="text-stone-600">
            PDF, TXT or CSV · 5 MB max
          </span>
        </div>
        <label className="block font-semibold">
          Title
          <input
            className={field}
            value={title}
            maxLength={160}
            required
            onChange={(e) => update({ title: e.target.value })}
          />
        </label>
        <label className="block font-semibold">
          Document text
          <textarea
            className={field}
            value={text}
            rows={6}
            required
            placeholder="Paste text or import a file above."
            aria-describedby="limit"
            onChange={(e) => update({ text: e.target.value })}
          />
        </label>
        {available === null && (
          <p>
            AI status unavailable.{" "}
            <button className="underline" type="button" onClick={checkAI}>
              Check again
            </button>
          </p>
        )}
        {available && (
          <label className="block">
            <input
              type="checkbox"
              checked={ai}
              onChange={(e) => update({ ai: e.target.checked })}
            />{" "}
            Send full text to the configured AI provider for a summary
          </label>
        )}
        <p
          id="limit"
          className={
            tooLong || truncated ? "text-orange-900" : "text-stone-600"
          }
        >
          {hint}
        </p>
        <div className="flex gap-5">
          <button
            className="rounded-lg bg-blue-800 px-5 py-3 font-semibold text-white hover:bg-blue-900"
            disabled={!title.trim() || !length || tooLong}
          >
            {ai ? "Summarize and save" : "Save excerpt"}
          </button>
          <button
            type="button"
            className="underline underline-offset-4"
            onClick={() => load()}
          >
            Try sample
          </button>
        </div>
      </fieldset>
      <p
        className="mt-3 text-sm [&[role=alert]]:text-red-800"
        role={feedback?.kind === "error" ? "alert" : "status"}
      >
        {feedback?.message}
      </p>
    </form>
  );
}
