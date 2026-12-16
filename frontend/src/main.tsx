import { useEffect, useState } from "react";
import { createRoot } from "react-dom/client";
import {
  BookOpen,
  ArrowUpRight,
  Trash2,
  Upload,
  Search,
  FolderOpen,
  Bookmark,
  LockKeyhole,
} from "lucide-react";
import { api, type Note } from "./api";
import "./style.css";

const sample =
  "Our pilot starts on Friday with ten volunteers. Mira will collect feedback and share the top three issues on Monday.";
const field =
  "mt-2 block w-full rounded-lg border border-stone-400 bg-white p-3 text-base font-normal";

function App() {
  const [notes, setNotes] = useState<Note[]>([]);
  const [title, setTitle] = useState(""),
    [text, setText] = useState(""),
    [q, setQ] = useState("");
  const [ai, setAI] = useState(false),
    [available, configure] = useState(false);
  const [saved, setSaved] = useState(false);
  const [busy, setBusy] = useState("Loading notes…"),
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
  useEffect(() => {
    void run("Loading notes…", async () => {
      for (let attempt = 0; ; attempt++) {
        try {
          configure((await api<{ ai: boolean }>("status")).ai);
          break;
        } catch (e) {
          if (attempt >= 5) throw e;
          await new Promise((resolve) => setTimeout(resolve, 500));
        }
      }
      setNotes(await api<Note[]>("notes"));
    });
  }, []);
  function replaceDraft() {
    return !(title || text) || confirm("Replace the current draft?");
  }
  function upload(file: File) {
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
      const note = await api<Note>("notes", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title, text, ai }),
      });
      setNotes([note, ...notes].slice(0, 100));
      setQ("");
      setSaved(true);
      setTitle("");
      setText("");
      setAI(false);
    });
  }
  const filtered = notes.filter((n) =>
    (n.title + " " + n.summary).toLowerCase().includes(q.toLowerCase()),
  );
  // Python slices by Unicode code point, including emoji.
  const length = Array.from(text.trim()).length;
  const tooLong = length > 50000;
  return (
    <main className="mx-auto max-w-6xl px-5 md:px-10">
      <header className="flex items-center justify-between border-b border-stone-300 py-5">
        <div className="flex items-center gap-2 font-serif text-3xl font-bold tracking-tight">
          <BookOpen className="text-orange-800" size={28} />
          Folio
        </div>
        <a
          href="http://127.0.0.1:8000/docs"
          target="_blank"
          rel="noreferrer"
          className="flex gap-1 items-center text-sm hover:underline"
        >
          API docs <ArrowUpRight size={16} />
        </a>
      </header>
      <div className="grid gap-10 py-8 md:grid-cols-[1.3fr_1fr] md:py-12 lg:gap-16">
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
        <section className="min-w-0 border-t border-stone-300 pt-6 md:border-t-0 md:border-l md:pl-8 md:pt-2 lg:pl-12">
          <h2 className="font-serif text-3xl tracking-tight">Recent notes</h2>
          <p className="mt-2 flex gap-1.5 items-center text-sm text-stone-600">
            <LockKeyhole size={14} />
            Stored on this device
          </p>
          {notes.length > 0 && (
            <label className="mt-6 flex items-center gap-2 border-b border-stone-400 py-2">
              <Search size={18} />
              <input
                type="search"
                className="min-w-0 flex-1"
                placeholder="Search recent notes"
                aria-label="Search notes"
                value={q}
                onChange={(e) => setQ(e.target.value)}
              />
            </label>
          )}
          {!notes.length && !busy && (
            <div className="mt-7 rounded-xl bg-[#f2ebde] px-6 py-10 text-center">
              <FolderOpen
                size={46}
                strokeWidth={1.4}
                fill="#f2ca84"
                className="mx-auto text-amber-950"
              />
              <h3 className="mt-4 font-serif text-2xl">No notes yet</h3>
              <p className="mt-2 text-sm text-stone-700">
                Your first saved note will appear here.
              </p>
            </div>
          )}
          {q && !filtered.length && <p className="py-6">No matching notes</p>}
          {filtered.map((n) => (
            <article
              key={n.id}
              className="py-5 border-b border-stone-300 [overflow-wrap:anywhere]"
            >
              <div className="flex items-center justify-between gap-3">
                <small className="text-stone-600">
                  {n.mode} ·{" "}
                  {new Date(n.created.replace(" ", "T") + "Z").toLocaleString()}
                </small>
                <button
                  disabled={!!busy}
                  className="p-3 hover:text-red-800"
                  aria-label={"Delete " + n.title}
                  onClick={() => {
                    if (confirm("Delete this note?"))
                      void run("Deleting…", async () => {
                        await api("notes/" + n.id, { method: "DELETE" });
                        setNotes(notes.filter((x) => x.id !== n.id));
                        if (notes.length === 1) setQ("");
                      });
                  }}
                >
                  <Trash2 size={17} />
                </button>
              </div>
              <h3 className="font-semibold text-lg mb-2">{n.title}</h3>
              <p className="whitespace-pre-wrap text-stone-700">{n.summary}</p>
            </article>
          ))}
        </section>
      </div>
    </main>
  );
}
createRoot(document.getElementById("root")!).render(<App />);
