"use client";

import { useEffect, useRef, useState } from "react";

type ReadingNote = {
  id: string;
  bookTitle: string;
  author: string;
  scrapDate: string;
  quote: string;
  note: string;
  isFavorite: boolean;
  createdAt: string;
};

function AutoResizeTextarea({
  value,
  onValueChange,
  placeholder,
  className = "",
}: {
  value: string;
  onValueChange: (value: string) => void;
  placeholder: string;
  className?: string;
}) {
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);

  useEffect(() => {
    const textarea = textareaRef.current;

    if (!textarea) return;

    textarea.style.height = "auto";
    textarea.style.height = `${textarea.scrollHeight}px`;
  }, [value]);

  return (
    <textarea
      ref={textareaRef}
      value={value}
      onChange={(event) => onValueChange(event.target.value)}
      placeholder={placeholder}
      rows={1}
      className={`w-full resize-none overflow-hidden bg-transparent text-sm text-stone-700 placeholder:text-stone-300 caret-stone-400 outline-none leading-7 ${className}`}
    />
  );
}

export default function Home() {
  const [view, setView] = useState<"home" | "new" | "archive" | "detail">(
    "home"
  );

  const [notes, setNotes] = useState<ReadingNote[]>([]);
  const [selectedNote, setSelectedNote] = useState<ReadingNote | null>(null);

  const [editingNoteId, setEditingNoteId] = useState<string | null>(null);

  const [bookTitle, setBookTitle] = useState("");
  const [author, setAuthor] = useState("");
  const [scrapDate, setScrapDate] = useState("");
  const [quote, setQuote] = useState("");
  const [note, setNote] = useState("");
  const [isFavorite, setIsFavorite] = useState(false);

  function loadNotes() {
    const savedNotes = localStorage.getItem("reading-notes");

    if (savedNotes) {
      setNotes(JSON.parse(savedNotes));
    }
  }

  function saveNotes(nextNotes: ReadingNote[]) {
    localStorage.setItem("reading-notes", JSON.stringify(nextNotes));
    setNotes(nextNotes);
  }

  function resetForm() {
    setBookTitle("");
    setAuthor("");
    setScrapDate(new Date().toISOString().slice(0, 10));
    setQuote("");
    setNote("");
    setIsFavorite(false);
    setEditingNoteId(null);
  }

  function createNote() {
    if (!bookTitle.trim()) {
      alert("Please enter the book title.");
      return;
    }

    const newNote: ReadingNote = {
      id: crypto.randomUUID(),
      bookTitle,
      author,
      scrapDate,
      quote,
      note,
      isFavorite,
      createdAt: new Date().toISOString(),
    };

    const nextNotes = [newNote, ...notes];

    saveNotes(nextNotes);
    resetForm();
    setView("archive");
  }

  function saveCurrentNote() {
  if (!bookTitle.trim()) {
    alert("Please enter the book title.");
    return;
  }

  if (editingNoteId) {
    const nextNotes = notes.map((noteItem) => {
      if (noteItem.id !== editingNoteId) {
        return noteItem;
      }

      return {
        ...noteItem,
        bookTitle,
        author,
        scrapDate,
        quote,
        note,
        isFavorite,
      };
    });

    saveNotes(nextNotes);

    const updatedNote = nextNotes.find(
      (noteItem) => noteItem.id === editingNoteId
    );

    if (updatedNote) {
      setSelectedNote(updatedNote);
    }

    resetForm();
    setView("detail");
    return;
  }

  createNote();
  }

  function deleteNote(id: string) {
    const nextNotes = notes.filter((noteItem) => noteItem.id !== id);

    saveNotes(nextNotes);
    setSelectedNote(null);
    setView("archive");
  }

  function openDetail(noteItem: ReadingNote) {
    setSelectedNote(noteItem);
    setView("detail");
  }

  function startEditNote(noteItem: ReadingNote) {
  setEditingNoteId(noteItem.id);
  setBookTitle(noteItem.bookTitle);
  setAuthor(noteItem.author);
  setScrapDate(noteItem.scrapDate || new Date().toISOString().slice(0, 10));
  setQuote(noteItem.quote);
  setNote(noteItem.note);
  setIsFavorite(noteItem.isFavorite);
  setView("new");
  }

  useEffect(() => {
    loadNotes();

    const today = new Date().toISOString().slice(0, 10);
    setScrapDate(today);
  }, []);

  return (
    <main className="min-h-screen bg-[#f4efe4] text-stone-900 px-5 py-8">
      <section className="mx-auto w-full max-w-md">
        <header className="mt-6 mb-8 text-center">
          <p className="text-sm tracking-[0.3em] text-stone-500 uppercase">
            Reading Notes
          </p>

          <h1 className="mt-3 text-3xl font-bold tracking-tight">
            Book Mark & Thoughts
          </h1>

          <p className="mt-3 text-xs text-stone-500">
            Collect quotes, thoughts, and little traces from your books.
          </p>
        </header>

        {view === "home" && (
          <div className="space-y-5">
            <div className="rounded-[2rem] bg-[#fffaf0] border border-stone-200 shadow-xl overflow-hidden">
              <div className="flex">
                <div className="w-10 bg-[#e8d9bd] border-r border-stone-300 flex flex-col items-center py-8 gap-4">
                  {Array.from({ length: 9 }, (_, index) => (
                    <div
                      key={index}
                      className="h-1 w-3 rounded-full bg-[#f4efe4] border border-stone-300 shadow-inner"
                    />
                  ))}
                </div>

                <div className="flex-1 p-7">
                  <p className="text-sm text-stone-400 mb-2">
                    Today&apos;s note
                  </p>

                  <h2 className="text-2xl font-bold mb-3">
                    What did you read today?
                  </h2>

                  <p className="text-stone-500 text-sm leading-relaxed">
                    Write down the quotes, thoughts, and questions that you want to remember from your reading. You can also mark your favorite notes for easy access later.
                  </p>
                </div>
              </div>
            </div>

            <button
              onClick={() => setView("new")}
              className="w-full rounded-3xl bg-stone-700 text-white py-4 text-lg font-semibold shadow-lg hover:bg-stone-700 transition"
            >
              New Note
            </button>

            <button
              onClick={() => setView("archive")}
              className="w-full rounded-3xl bg-[#fffaf0] text-stone-900 py-4 text-lg font-semibold border border-stone-200 shadow-md hover:bg-[#f8f0df] transition"
            >
              Note Archive
            </button>

            <div className="rounded-3xl bg-[#fffaf0] border border-stone-200 p-5 text-center">
              <p className="text-stone-500 text-sm">Saved notes</p>
              <p className="text-3xl font-bold mt-1">{notes.length}</p>
            </div>
          </div>
        )}

        {view === "new" && (
            <div>
                <div className="flex items-center justify-between mb-3 mx-6">
                    <button
                        onClick={() => setView("home")}
                        className="text-sm text-stone-500 hover:text-stone-900"
                    >
                        Home
                    </button>

                    <h2 className="text-xl font-bold">
                      {editingNoteId ? "Edit Note" : "New Note"}
                    </h2>

                    <button
                        onClick={saveCurrentNote}
                        className="text-sm font-semibold text-stone-800 hover:text-stone-600"
                    >
                        Save
                    </button>
                </div>

                <div className="rounded-[2rem] bg-[#fffaf0] border border-stone-200 shadow-xl overflow-hidden">
                    <div className="flex min-h-[520px]">
                        <div className="w-10 bg-[#e8d9bd] border-r border-stone-300 flex flex-col items-center py-6 gap-4">
                            {Array.from({ length: 14 }, (_, index) => (
                                <div
                                    key={index}
                                    className="h-3 w-3 rounded-full bg-[#f4efe4] border border-stone-300 shadow-inner"
                                />
                            ))}
                        </div>

                        <div className="flex-1 p-3">
                            <div className="flex items-start justify-between mt-2 mb-4">
                                <button
                                    onClick={() => setIsFavorite(!isFavorite)}
                                    className={`text-2xl leading-none transition ${
                                        isFavorite ? "text-yellow-400" : "text-stone-300"
                                    }`}
                                    aria-label="Favorite"
                                >
                                    {isFavorite ? "★" : "☆"}
                                </button>
                            </div>

                            <div className="space-y-2">
                                <input
                                    value={bookTitle}
                                    onChange={(event) => setBookTitle(event.target.value)}
                                    placeholder="Book title"
                                    className="w-full bg-transparent text-2xl font-bold placeholder:text-stone-300 outline-none"
                                />

                                <input
                                    value={author}
                                    onChange={(event) => setAuthor(event.target.value)}
                                    placeholder="Author"
                                    className="w-full bg-transparent text-base text-stone-500 placeholder:text-stone-300 outline-none"
                                />

                                <input
                                    type="date"
                                    value={scrapDate}
                                    onChange={(event) => setScrapDate(event.target.value)}
                                    className="w-full tracking-tight bg-transparent text-sm text-stone-400 outline-none"
                                />

                                <div className="space-y-2">
                                    <AutoResizeTextarea
                                        value={quote}
                                        onValueChange={setQuote}
                                        placeholder="Write a quote you want to remember."
                                        className="w-full resize-none bg-transparent text-sm text-stone-700 placeholder:text-stone-300 caret-stone-500 outline-none leading-4"
                                    />

                                    <AutoResizeTextarea
                                        value={note}
                                        onValueChange={setNote}
                                        placeholder="Write your thoughts, feelings, questions, or connections."
                                        className="w-full resize-none bg-transparent text-sm text-stone-700 placeholder:text-stone-300 caret-stone-500 outline-none leading-4"
                                    />
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

            <button
                onClick={saveCurrentNote}
                className="mt-4 w-full rounded-3xl bg-stone-500 text-white py-3 text-md font-semibold shadow-lg hover:bg-stone-800 transition"
            >
                Save Note
            </button>
        </div>
    )}


        {view === "archive" && (
          <div>
            <div className="flex items-center justify-between mb-5 mx-4">
              <h2 className="text-2xl font-bold text-stone-800">Note Archive</h2>

              <button
                onClick={() => {
                  resetForm();
                  setView("home");
                }}
                className="text-sm text-stone-500 hover:text-stone-900"
              >
                Home
              </button>
            </div>

            {notes.length === 0 ? (
              <div className="rounded-3xl bg-[#fffaf0] border border-stone-200 p-8 text-center shadow-md">
                <p className="text-stone-500">No notes yet.</p>

                <button
                  onClick={() => setView("new")}
                  className="mt-5 rounded-2xl bg-stone-700 text-white px-6 py-3 font-semibold"
                >
                  Write First Note
                </button>
              </div>
            ) : (
              <div className="space-y-4">
                {notes.map((noteItem) => (
                  <button
                    key={noteItem.id}
                    onClick={() => openDetail(noteItem)}
                    className="w-full text-left rounded-3xl bg-[#fffaf0] border border-stone-200 p-5 shadow-md hover:bg-[#f8f0df] transition"
                  >
                    <p className="text-xs text-stone-400 mb-2">
                      {noteItem.scrapDate || "No date"}
                    </p>

                    <div className="flex items-center justify-between gap-3">
                        <h3 className="text-xl font-bold">{noteItem.bookTitle}</h3>

                        {noteItem.isFavorite && (
                            <span className="text-[#d6a72c] text-xl">★</span>
                        )}
                    </div>

                    <p className="text-stone-500 mt-1">
                      {noteItem.author || "Unknown author"}
                    </p>

                    {noteItem.quote && (
                      <p className="mt-4 text-stone-600 line-clamp-2 border-l-4 border-[#e8cf7a] pl-3">
                        “{noteItem.quote}”
                      </p>
                    )}
                  </button>
                ))}
              </div>
            )}
          </div>
        )}

        {view === "detail" && selectedNote && (
          <div>
            <div className="flex items-center justify-between mb-3 mx-4 px-1">
              <button
                onClick={() => setView("archive")}
                className="text-sm text-stone-500 hover:text-stone-900"
              >
                Archive
              </button>

              <div className="flex items-center gap-4">
                <button
                  onClick={() => startEditNote(selectedNote)}
                  className="text-sm text-stone-500 hover:text-stone-900"
                >
                  Edit
                </button>

                <button
                  onClick={() => deleteNote(selectedNote.id)}
                  className="text-sm text-red-500 hover:text-red-700"
                >
                  Delete
                </button>
              </div>
            </div>

            <div className="rounded-[2rem] bg-[#fffaf0] border border-stone-200 shadow-xl overflow-hidden">
              <div className="flex">
                <div className="w-10 bg-[#e8d9bd] border-r border-stone-300 flex flex-col items-center py-4 gap-4">
                  {Array.from({ length: 14 }, (_, index) => (
                    <div
                      key={index}
                      className="h-3 w-3 rounded-full bg-[#f4efe4] border border-stone-300 shadow-inner"
                    />
                  ))}
                </div>

                <div className="flex-1 p-6">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="text-sm text-stone-400">
                        {selectedNote.scrapDate || "No date"}
                      </p>

                      <h2 className="text-2xl font-bold mt-2">
                        {selectedNote.bookTitle}
                      </h2>

                      <p className="text-sm text-stone-500 mt-2">
                        {selectedNote.author || "Unknown author"}
                      </p>
                    </div>

                    {selectedNote.isFavorite && (
                      <span className="text-yellow-400 text-2xl">★</span>
                    )}
                  </div>
          

                  {selectedNote.quote && (
                    <blockquote className="mt-4 border-l-4 border-[#facc15] pl-4 text-stone-700 leading-relaxed whitespace-pre-wrap">
                      “{selectedNote.quote}”
                    </blockquote>
                  )}

                  {selectedNote.note && (
                    <div className="mt-3 leading-6 whitespace-pre-wrap text-stone-700">
                      {selectedNote.note}
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        )}
      </section>
    </main>
  );
}