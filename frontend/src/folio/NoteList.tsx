import { useEffect, useState } from "react";
import { api } from "../api";

type Note = {
  id: number;
  title: string;
  summary: string;
  mode: string;
  created: string;
};

export function NoteList() {
  const [notes, setNotes] = useState<Note[] | Error | null>(null);
  const [query, setQuery] = useState("");
  const [notice, setNotice] = useState("");

  async function refresh() {
    setNotes(null);
    try {
      setNotes(await api<Note[]>("notes"));
    } catch {
      setNotes(
        new Error("Couldn’t load your notes. Check the backend and try again."),
      );
    }
  }
  useEffect(() => {
    void refresh();
  }, []);

  async function remove(note: Note) {
    if (!confirm("Delete “" + note.title + "”?")) return;
    setNotes(null);
    setNotice("");
    try {
      await api("notes/" + note.id, { method: "DELETE" });
      setQuery("");
    } catch (e) {
      setNotice(e instanceof Error ? e.message : "Could not delete note.");
    }
    await refresh();
  }

  function content() {
    if (notes === null) return <p role="status">Loading notes…</p>;
    if (notes instanceof Error)
      return (
        <div role="alert">
          {notes.message}{" "}
          <button className="py-2 underline" onClick={refresh}>
            Retry
          </button>
        </div>
      );
    if (!notes.length)
      return (
        <p className="border-l-2 border-orange-600 pl-4 text-stone-600">
          No notes yet
        </p>
      );
    const match = query.trim().toLowerCase();
    const results = notes.filter((n) =>
      (n.title + " " + n.summary).toLowerCase().includes(match),
    );
    return (
      <>
        <input
          type="search"
          aria-label="Search notes"
          className="w-full border-b border-stone-400 py-2"
          placeholder="Search recent notes"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
        {!results.length && <p className="py-5">No matching notes</p>}
        {results.map((n) => (
          <article
            key={n.id}
            className="border-b border-stone-300 py-4 [overflow-wrap:anywhere]"
          >
            <div className="flex items-center justify-between gap-2 text-sm text-stone-600">
              <span>
                {n.mode} ·{" "}
                {new Date(n.created.replace(" ", "T") + "Z").toLocaleString()}
              </span>
              <button
                className="py-3 text-red-800 hover:underline"
                aria-label={"Delete " + n.title}
                onClick={() => remove(n)}
              >
                Delete
              </button>
            </div>
            <h3 className="mb-2 text-lg font-semibold">{n.title}</h3>
            <p className="whitespace-pre-wrap text-stone-700">{n.summary}</p>
          </article>
        ))}
      </>
    );
  }
  return (
    <section className="min-w-0 border-t border-stone-300 pt-6 md:border-l md:border-t-0 md:pl-10 md:pt-2">
      <h2 className="mb-6 font-serif text-3xl tracking-tight">Recent notes</h2>
      {notice && (
        <p role="alert" className="mb-3 text-orange-900">
          {notice}
        </p>
      )}
      {content()}
    </section>
  );
}
