import { useEffect, useState } from "react";
import { Trash2, Search, FolderOpen, HardDrive } from "lucide-react";
import { api } from "../api";

type Note = {
  id: number;
  title: string;
  summary: string;
  mode: string;
  created: string;
};

export function NoteList() {
  const [notes, setNotes] = useState<Note[]>([]);
  const [q, setQ] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  async function refresh(signal?: AbortSignal) {
    setLoading(true);
    setError("");
    try {
      setNotes(await api<Note[]>("notes", { signal }));
    } catch {
      if (!signal?.aborted)
        setError("Couldn’t load your notes. Check the backend and try again.");
    } finally {
      if (!signal?.aborted) setLoading(false);
    }
  }
  useEffect(() => {
    const controller = new AbortController();
    void refresh(controller.signal);
    return () => controller.abort();
  }, []);

  async function remove(note: Note) {
    if (!confirm("Delete “" + note.title + "”?")) return;
    setLoading(true);
    setNotice("");
    try {
      await api("notes/" + note.id, { method: "DELETE" });
      setQ("");
    } catch (e) {
      setNotice(e instanceof Error ? e.message : "Could not delete note.");
    }
    await refresh();
  }
  const filtered = notes.filter((n) =>
    (n.title + " " + n.summary).toLowerCase().includes(q.toLowerCase()),
  );
  return (
    <section className="min-w-0 border-t border-stone-300 pt-6 md:border-t-0 md:border-l md:pl-8 md:pt-2 lg:pl-12">
      <h2 className="font-serif text-3xl tracking-tight">Recent notes</h2>
      <p className="mt-2 flex gap-1.5 items-center text-sm text-stone-600">
        <HardDrive size={14} />
        Stored on this device
      </p>
      {notice && (
        <p role="alert" className="py-3 text-orange-900">
          {notice}
        </p>
      )}
      {loading ? (
        <p role="status" className="py-5">
          Loading notes…
        </p>
      ) : error ? (
        <div role="alert" className="py-5">
          <p>{error}</p>
          <button
            className="py-3 text-blue-800 underline"
            onClick={() => void refresh()}
          >
            Retry
          </button>
        </div>
      ) : (
        <>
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
          {!notes.length && (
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
          {notes.length > 0 && q && !filtered.length && (
            <p className="py-6">No matching notes</p>
          )}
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
                  className="p-3 hover:text-red-800"
                  aria-label={"Delete " + n.title}
                  onClick={() => void remove(n)}
                >
                  <Trash2 size={17} />
                </button>
              </div>
              <h3 className="font-semibold text-lg mb-2">{n.title}</h3>
              <p className="whitespace-pre-wrap text-stone-700">{n.summary}</p>
            </article>
          ))}
        </>
      )}
    </section>
  );
}
