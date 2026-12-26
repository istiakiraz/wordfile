import { useRef, useState } from "react";
import SpeakButton from "./SpeakButton";
import { api, colors, field, formatWord, ghost, panel, primary } from "./ui";

const empty = { article: "", german: "", english: "" };

export default function Words({ words, reload }) {
  const [form, setForm] = useState(empty);
  const [editId, setEditId] = useState(null);
  const [search, setSearch] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const germanRef = useRef(null);

  const set = (key, value) => setForm((f) => ({ ...f, [key]: value }));
  const reset = () => { setForm(empty); setEditId(null); setError(""); };

  async function run(action) {
    setBusy(true);
    setError("");
    try {
      await action();
      await reload();
      return true;
    } catch (e) {
      setError(e.message);
      return false;
    } finally {
      setBusy(false);
    }
  }

  async function save(e) {
    e.preventDefault();
    const target = form.german.trim().toLocaleLowerCase("de-DE");
    const dup = words.find((w) => w._id !== editId && w.german.trim().toLocaleLowerCase("de-DE") === target);
    if (dup) {
      setError(`This word is already added (${formatWord(dup)})`);
      return;
    }
    if (await run(() => api(editId ? "PUT" : "POST", form, editId))) {
      reset();
      germanRef.current.focus();
    }
  }

  const today = words.filter((w) => new Date(w.createdAt).toDateString() === new Date().toDateString()).length;
  const q = search.toLowerCase();
  const shown = words.filter((w) => `${w.article} ${w.german} ${w.english}`.toLowerCase().includes(q));

  return (
    <>
      <form onSubmit={save} className={`${panel} space-y-3`}>
        <div className="grid grid-cols-4 gap-2">
          {["der", "die", "das", ""].map((a) => (
            <button type="button" key={a} aria-pressed={form.article === a} onClick={() => set("article", a)}
              className={`border py-2 font-display text-2xl font-bold ${colors[a]} ${form.article === a ? "border-ember bg-iron" : "border-seam"}`}>
              {a || "none"}
            </button>
          ))}
        </div>
        <input ref={germanRef} required className={field} placeholder="German word" value={form.german} onChange={(e) => set("german", e.target.value)} />
        <div className="flex gap-2">
          {["ä", "ö", "ü", "ß", "Ä", "Ö", "Ü"].map((c) => (
            <button type="button" key={c} className={ghost} onClick={() => { set("german", form.german + c); germanRef.current.focus(); }}>{c}</button>
          ))}
        </div>
        <input required className={field} placeholder="English meaning" value={form.english} onChange={(e) => set("english", e.target.value)} />
        <div className="flex gap-2">
          <button disabled={busy} className={primary}>{editId ? "Save changes" : "Add word"}</button>
          {editId && <button type="button" className={ghost} onClick={reset}>Cancel</button>}
        </div>
        {error && <p role="alert" className="text-rose-300">{error}</p>}
      </form>

      <p className="mt-8 mb-2 font-display text-2xl font-bold">{words.length} words, <span className="text-ember">{today} added today</span></p>
      <input className={field} placeholder="Search words" value={search} onChange={(e) => setSearch(e.target.value)} />
      <ul className="mt-3 divide-y divide-seam">
        {shown.map((w) => (
          <li key={w._id} className="flex items-center gap-3 py-3">
            <div className="min-w-0 flex-1 break-words">
              <p className="text-xl font-semibold"><span className={colors[w.article]}>{w.article}</span> {w.german}</p>
              <p className="text-ash">{w.english}</p>
            </div>
            <SpeakButton text={formatWord(w)} />
            <button className={ghost} onClick={() => { setForm({ article: w.article, german: w.german, english: w.english }); setEditId(w._id); scrollTo(0, 0); }}>Edit</button>
            <button className={ghost} disabled={busy} onClick={() => confirm(`Delete "${w.german}"?`) && run(() => api("DELETE", undefined, w._id))}>Delete</button>
          </li>
        ))}
      </ul>
      {!shown.length && <p className="py-6 text-ash">{words.length ? "No match found." : "No words yet. Add your first one above."}</p>}
    </>
  );
}
