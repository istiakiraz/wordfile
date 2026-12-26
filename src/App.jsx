import { useCallback, useEffect, useState } from "react";
import Words from "./Words";
import AllWords from "./AllWords";
import { ArticleTest, MeaningTest } from "./Tests";
import { api, ghost } from "./ui";

const pages = { "#words": "Words", "#all": "All words", "#artikel": "Artikel test", "#meaning": "Meaning test" };
const currentPage = () => (pages[location.hash] ? location.hash : "#words");

export default function App() {
  const [page, setPage] = useState(currentPage);
  const [words, setWords] = useState(null);
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    try {
      setWords(await api());
      setError("");
    } catch (e) {
      setError(e.message);
    }
  }, []);

  useEffect(() => {
    load();
    const onHash = () => setPage(currentPage());
    addEventListener("hashchange", onHash);
    return () => removeEventListener("hashchange", onHash);
  }, [load]);

  return (
    <div className="mx-auto max-w-3xl px-4 py-8">
      <header className="mb-8 border-b-4 border-ember pb-4">
        <h1 className="font-display text-5xl font-black sm:text-7xl">Wortschmiede</h1>
        <p className="text-ash">Forge your German, one word at a time.</p>
        <nav className="mt-4 flex flex-wrap gap-2">
          {Object.entries(pages).map(([hash, label]) => (
            <a key={hash} href={hash} className={`px-4 py-2 font-semibold ${page === hash ? "bg-ember text-iron" : "bg-anvil hover:text-heat"}`}>
              {label}
            </a>
          ))}
        </nav>
      </header>

      {error && (
        <p role="alert" className="mb-4 border border-rose-500 p-3 text-rose-300">
          {error} <button className={ghost} onClick={load}>Try again</button>
        </p>
      )}
      {!words ? (
        !error && <p className="text-ash">Heating the forge…</p>
      ) : page === "#all" ? (
        <AllWords words={words} />
      ) : page === "#artikel" ? (
        <ArticleTest words={words} />
      ) : page === "#meaning" ? (
        <MeaningTest words={words} />
      ) : (
        <Words words={words} reload={load} />
      )}
    </div>
  );
}
