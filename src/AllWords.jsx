import { useMemo, useState } from "react";
import SpeakButton from "./SpeakButton";
import { colors, field, formatWord, ghost, panel } from "./ui";

const filters = [
  { key: "all", label: "All" },
  { key: "der", label: "der" },
  { key: "die", label: "die" },
  { key: "das", label: "das" },
  { key: "", label: "none" },
];

export default function AllWords({ words }) {
  const [search, setSearch] = useState("");
  const [article, setArticle] = useState("all");
  const [sortBy, setSortBy] = useState("alpha");
  const [hideMeaning, setHideMeaning] = useState(false);

  const counts = useMemo(() => {
    const c = { all: words.length, der: 0, die: 0, das: 0, "": 0 };
    for (const w of words) if (w.article in c) c[w.article]++;
    return c;
  }, [words]);

  const shown = useMemo(() => {
    const q = search.trim().toLocaleLowerCase("de-DE");
    const list = words.filter((w) => {
      if (article !== "all" && w.article !== article) return false;
      if (!q) return true;
      return `${w.article} ${w.german} ${w.english}`.toLocaleLowerCase("de-DE").includes(q);
    });
    if (sortBy === "alpha") {
      return [...list].sort((a, b) => a.german.localeCompare(b.german, "de", { sensitivity: "base" }));
    }
    return [...list].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  }, [words, search, article, sortBy]);

  return (
    <section className="space-y-4">
      <div className={`${panel} space-y-3`}>
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h2 className="font-display text-3xl font-black">
            All words <span className="text-ember">({shown.length})</span>
          </h2>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              className={`${ghost} text-sm ${sortBy === "alpha" ? "border-ember text-ember" : ""}`}
              onClick={() => setSortBy((s) => (s === "alpha" ? "newest" : "alpha"))}
            >
              Sort: {sortBy === "alpha" ? "A–Z" : "Newest"}
            </button>
            <button
              type="button"
              aria-pressed={hideMeaning}
              className={`${ghost} text-sm ${hideMeaning ? "border-ember text-ember" : ""}`}
              onClick={() => setHideMeaning((h) => !h)}
            >
              {hideMeaning ? "Show meanings" : "Hide meanings"}
            </button>
          </div>
        </div>

        <input
          className={field}
          placeholder="Search German word or English meaning"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />

        <div className="flex flex-wrap gap-2">
          {filters.map((f) => (
            <button
              type="button"
              key={f.key || "none"}
              aria-pressed={article === f.key}
              onClick={() => setArticle(f.key)}
              className={`border px-3 py-1.5 text-sm font-semibold ${
                article === f.key ? "border-ember bg-iron" : "border-seam hover:border-ember"
              } ${f.key === "all" ? "text-stone-100" : colors[f.key]}`}
            >
              {f.label} <span className="text-ash">({counts[f.key]})</span>
            </button>
          ))}
        </div>
      </div>

      {!shown.length ? (
        <p className="py-6 text-ash">
          {words.length ? "No match found." : "No words yet. Add your first word in the Words tab."}
        </p>
      ) : (
        <ul className="divide-y divide-seam border border-seam bg-anvil/60">
          {shown.map((w) => (
            <li key={w._id} className="flex items-center gap-3 px-4 py-3">
              <div className="min-w-0 flex-1 break-words">
                <p className="text-xl font-semibold">
                  {w.article && <span className={`${colors[w.article]} mr-1.5`}>{w.article}</span>}
                  {w.german}
                </p>
                <p className={hideMeaning ? "select-none text-ash/40 blur-xs hover:text-ash hover:blur-none" : "text-ash"}>
                  {w.english}
                </p>
              </div>
              <SpeakButton text={formatWord(w)} />
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

