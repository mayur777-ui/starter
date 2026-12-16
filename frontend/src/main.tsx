import { useEffect, useState } from "react";
import { createRoot } from "react-dom/client";
import {
  Layers,
  ArrowUpRight,
  Trash2,
  Upload,
  Search,
  FileText,
} from "lucide-react";
import { api, type Note } from "./api";
import "./style.css";

const sample =
  "Our pilot starts on Friday with ten volunteers. Mira will collect feedback and share the top three issues on Monday.";
const field = "w-full border border-stone-200 rounded-xl px-4 py-3 text-sm";

function App() {
  const [notes, setNotes] = useState<Note[]>([]);
  const [title, setTitle] = useState(""),
    [text, setText] = useState(""),
    [q, setQ] = useState("");
  const [ai, setAI] = useState(false),
    [available, configure] = useState(false);
  const [busy, setBusy] = useState(true),
    [error, setError] = useState("");
  async function run(task: () => Promise<void>) {
    setBusy(true);
    setError("");
    try {
      await task();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Request failed");
    } finally {
      setBusy(false);
    }
  }
  useEffect(() => {
    void run(async () => {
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
  function upload(file: File) {
    void run(async () => {
      const body = new FormData();
      body.append("file", file);
      const result = await api<{ text: string }>("extract", {
        method: "POST",
        body,
      });
      setText(result.text);
      setTitle(file.name.slice(0, 160));
    });
  }
  function save() {
    void run(async () => {
      const note = await api<Note>("notes", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title, text, ai }),
      });
      setNotes([note, ...notes].slice(0, 100));
      setTitle("");
      setText("");
      setAI(false);
    });
  }
  const filtered = notes.filter((n) =>
    (n.title + " " + n.summary).toLowerCase().includes(q.toLowerCase()),
  );
  return (
    <main className="max-w-6xl mx-auto p-6 md:p-12">
      <header className="flex items-center justify-between border-b border-stone-300 pb-5">
        <span className="flex items-center gap-2 font-bold text-xl">
          <Layers /> Folio
        </span>
        <a
          className="flex items-center gap-1 text-sm"
          href="http://127.0.0.1:8000/docs"
          target="_blank"
          rel="noreferrer"
        >
          API docs <ArrowUpRight size={16} />
        </a>
      </header>
      <h1 className="font-serif tracking-tight text-5xl my-9">
        Document workspace
      </h1>
      {error && (
        <p className="mb-4 rounded-xl bg-red-50 text-red-800 p-4" role="alert">
          {error}
        </p>
      )}
      <div className="grid md:grid-cols-2 gap-10">
        <form
          className="bg-white rounded-2xl p-6 border border-stone-200 self-start"
          onSubmit={(e) => {
            e.preventDefault();
            save();
          }}
        >
          <fieldset disabled={busy} className="space-y-4">
            <div className="flex justify-between items-center">
              <h2 className="font-semibold text-xl">New note</h2>
              <button
                type="button"
                className="text-emerald-800 underline text-sm"
                onClick={() => {
                  setTitle("Pilot briefing");
                  setText(sample);
                }}
              >
                Try sample
              </button>
            </div>
            <label className="flex flex-col items-center gap-2 bg-emerald-50/50 border border-dashed border-emerald-700/50 rounded-xl p-5 text-sm">
              <Upload size={20} /> Choose a document{" "}
              <small>PDF, TXT or CSV · 5 MB max</small>
              <input
                type="file"
                className="sr-only"
                accept=".pdf,.csv,.txt"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) upload(file);
                  e.target.value = "";
                }}
              />
            </label>
            <input
              className={field}
              required
              aria-label="Title"
              value={title}
              maxLength={160}
              placeholder="Title"
              onChange={(e) => setTitle(e.target.value)}
            />
            <textarea
              className={field}
              required
              aria-label="Document text"
              value={text}
              rows={6}
              placeholder="Paste text or choose a file above…"
              onChange={(e) => setText(e.target.value)}
            />
            {available ? (
              <label className="block text-sm">
                <input
                  type="checkbox"
                  checked={ai}
                  onChange={(e) => setAI(e.target.checked)}
                />{" "}
                Send text to the configured AI provider for a summary
              </label>
            ) : (
              <p className="text-sm text-stone-500">
                Local mode · Saves the first 320 characters.
              </p>
            )}
            <button
              className="bg-emerald-900 text-white rounded-xl p-3 w-full font-semibold hover:bg-emerald-800"
              disabled={!title.trim() || !text.trim() || text.length > 50000}
            >
              {busy ? "Working…" : ai ? "Summarize and save" : "Save excerpt"}
            </button>
            {text.length > 50000 && <p>Shorten to 50,000 characters.</p>}
          </fieldset>
        </form>
        <section>
          <h2 className="text-xl font-semibold mb-4">
            Recent notes · {filtered.length}
          </h2>
          <label className="flex gap-2 items-center border-b border-stone-300 pb-3">
            <Search size={17} />
            <input
              className="w-full"
              placeholder="Search recent notes"
              aria-label="Search notes"
              value={q}
              onChange={(e) => setQ(e.target.value)}
            />
          </label>
          {!filtered.length && (
            <div className="text-center py-16 text-stone-500">
              <FileText className="mx-auto mb-4" />
              {busy
                ? "Working…"
                : q
                  ? "No matching notes"
                  : "Saved notes will appear here."}
            </div>
          )}
          {filtered.map((n) => (
            <article
              key={n.id}
              className="py-6 border-b border-stone-300 break-words"
            >
              <div className="flex justify-between gap-3">
                <small className="text-emerald-800">
                  {n.mode} · {n.created} UTC
                </small>
                <button
                  disabled={busy}
                  aria-label={"Delete " + n.title}
                  onClick={() => {
                    if (confirm("Delete this note?"))
                      void run(async () => {
                        await api("notes/" + n.id, { method: "DELETE" });
                        setNotes(notes.filter((x) => x.id !== n.id));
                      });
                  }}
                >
                  <Trash2 size={17} />
                </button>
              </div>
              <h3 className="text-lg font-semibold my-2">{n.title}</h3>
              <p className="whitespace-pre-wrap text-stone-600">{n.summary}</p>
            </article>
          ))}
        </section>
      </div>
    </main>
  );
}
createRoot(document.getElementById("root")!).render(<App />);
