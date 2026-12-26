import { useMemo, useState } from "react";
import SpeakButton from "./SpeakButton";
import { colors, formatWord, ghost, panel, primary } from "./ui";

const shuffle = (list) => {
  const a = [...list];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
};

function Quiz({ pool, getChoices, answerKey, showArticle }) {
  const [deck, setDeck] = useState(() => shuffle(pool));
  const [index, setIndex] = useState(0);
  const [picked, setPicked] = useState(null);
  const [wrong, setWrong] = useState([]);
  const word = deck[index];
  const choices = useMemo(() => word && getChoices(word), [word]);

  const restart = (list) => { setDeck(shuffle(list)); setIndex(0); setPicked(null); setWrong([]); };

  if (!word)
    return (
      <div className={panel}>
        <p className="font-display text-5xl font-black text-ember">{deck.length - wrong.length} / {deck.length}</p>
        <ul className="my-4 space-y-1">
          {wrong.map((w) => <li key={w._id}><span className={colors[w.article]}>{w.article}</span> {w.german}: {w.english}</li>)}
        </ul>
        <div className="flex flex-wrap gap-2">
          <button className={primary} onClick={() => restart(pool)}>Start again</button>
          {wrong.length > 0 && <button className={ghost} onClick={() => restart(wrong)}>Practice mistakes</button>}
        </div>
      </div>
    );

  const answer = word[answerKey];
  const pick = (choice) => {
    setPicked(choice);
    if (choice !== answer) setWrong((w) => [...w, word]);
  };

  return (
    <div className={panel}>
      <p className="text-ash">{index + 1} of {deck.length}</p>
      <p className="my-6 text-center font-display text-5xl font-black break-words">
        {showArticle && <span className={colors[word.article]}>{word.article} </span>}
        {word.german}
      </p>
      <div className="-mt-3 mb-5 flex flex-col items-center gap-2">
        {!showArticle && <p className="text-ash">{word.english}</p>}
        <SpeakButton text={showArticle || picked !== null ? formatWord(word) : word.german} />
      </div>
      <div className="grid gap-2 sm:grid-cols-2">
        {choices.map((c) => (
          <button key={c} disabled={picked !== null} onClick={() => pick(c)}
            className={`border p-4 text-lg font-semibold ${
              picked === null ? "border-seam hover:border-ember"
              : c === answer ? "border-emerald-400 bg-emerald-950"
              : c === picked ? "border-rose-400 bg-rose-950" : "border-seam opacity-50"}`}>
            {c}
          </button>
        ))}
      </div>
      {picked !== null && (
        <div className="mt-4 flex items-center justify-between gap-3">
          <p aria-live="polite">{picked === answer ? "Correct!" : `Wrong. Answer: ${answer}`}</p>
          <button autoFocus className={primary} onClick={() => { setIndex(index + 1); setPicked(null); }}>Next</button>
        </div>
      )}
    </div>
  );
}

export function ArticleTest({ words }) {
  const pool = words.filter((w) => w.article);
  if (!pool.length) return <p className="text-ash">Add a word with der, die or das to start this test.</p>;
  return <Quiz pool={pool} answerKey="article" getChoices={() => ["der", "die", "das"]} />;
}

export function MeaningTest({ words }) {
  const meanings = [...new Set(words.map((w) => w.english))];
  if (meanings.length < 4) return <p className="text-ash">Add at least 4 words with different meanings to start this test.</p>;
  const getChoices = (word) =>
    shuffle([word.english, ...shuffle(meanings.filter((m) => m !== word.english)).slice(0, 3)]);
  return <Quiz pool={words} answerKey="english" getChoices={getChoices} showArticle />;
}
