import { useState } from "react";
import { BookOpen } from "lucide-react";
import { NoteEditor } from "./NoteEditor";
import { NoteList } from "./NoteList";

export function App() {
  const [revision, setRevision] = useState(0);
  return (
    <main className="mx-auto max-w-6xl px-5 md:px-10">
      <header className="flex items-center gap-2 border-b border-stone-300 py-5 font-serif text-3xl font-bold tracking-tight">
        <BookOpen className="text-orange-800" size={28} />
        Folio
      </header>
      <div className="grid gap-10 py-8 md:grid-cols-[1.3fr_1fr] md:py-12 lg:gap-16">
        <NoteEditor onSaved={() => setRevision((value) => value + 1)} />
        <NoteList key={revision} />
      </div>
    </main>
  );
}
