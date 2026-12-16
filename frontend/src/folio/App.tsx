import { useState } from "react";
import { NoteEditor } from "./NoteEditor";
import { NoteList } from "./NoteList";

export function App() {
  // A new save clears the old search and reloads the authoritative list.
  const [revision, setRevision] = useState(0);
  return (
    <main className="mx-auto grid max-w-6xl gap-10 px-5 py-8 md:grid-cols-[1.3fr_1fr] md:px-10 md:py-12 lg:gap-16">
      <NoteEditor onSaved={() => setRevision((value) => value + 1)} />
      <NoteList key={revision} />
    </main>
  );
}
