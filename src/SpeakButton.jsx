import { useState } from "react";
import { canSpeak, ghost, speakGerman } from "./ui";

export default function SpeakButton({ text, label = "Listen", className = "" }) {
  const [speaking, setSpeaking] = useState(false);
  if (!canSpeak()) return null;

  return (
    <button
      type="button"
      title={`Hear German pronunciation: ${text}`}
      aria-label={`${label}: ${text}`}
      aria-pressed={speaking}
      onClick={() => speakGerman(text, setSpeaking)}
      className={`${ghost} inline-flex items-center gap-1.5 text-sm ${speaking ? "border-ember text-ember" : ""} ${className}`}
    >
      <svg aria-hidden="true" viewBox="0 0 24 24" className="h-4 w-4 fill-none stroke-current stroke-2">
        <path d="M11 5 6 9H3v6h3l5 4V5Z" strokeLinejoin="round" />
        <path d="M15.5 8.5a5 5 0 0 1 0 7" strokeLinecap="round" />
        <path d="M18.5 5.5a9 9 0 0 1 0 13" strokeLinecap="round" />
      </svg>
      <span className="sr-only sm:not-sr-only">{label}</span>
    </button>
  );
}

