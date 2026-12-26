export const panel = "border border-seam border-t-2 border-t-ember bg-anvil p-4 sm:p-6";
export const field = "w-full border border-seam bg-iron px-3 py-2.5 text-lg placeholder:text-ash/60";
export const primary = "bg-ember px-5 py-2.5 font-semibold text-iron hover:bg-heat disabled:opacity-50";
export const ghost = "border border-seam px-3 py-1.5 hover:border-ember";
export const colors = { der: "text-sky-400", die: "text-rose-400", das: "text-emerald-400", "": "text-ash" };

export const formatWord = (w) => [w.article, w.german].filter(Boolean).join(" ");

export const canSpeak = () =>
  typeof window !== "undefined" && "speechSynthesis" in window && typeof SpeechSynthesisUtterance !== "undefined";

export function speakGerman(text, onState) {
  if (!canSpeak() || !text) return;
  const synth = window.speechSynthesis;
  synth.cancel();
  const u = new SpeechSynthesisUtterance(text);
  u.lang = "de-DE";
  u.rate = 0.9;
  const voices = synth.getVoices();
  const deVoice =
    voices.find((v) => v.lang.toLowerCase() === "de-de") ||
    voices.find((v) => v.lang.toLowerCase().startsWith("de"));
  if (deVoice) u.voice = deVoice;
  if (onState) {
    u.onstart = () => onState(true);
    u.onend = () => onState(false);
    u.onerror = () => onState(false);
  }
  synth.speak(u);
}

export async function api(method = "GET", body, id) {
  const res = await fetch(`/api/words${id ? `?id=${id}` : ""}`, {
    method,
    headers: {
      "Content-Type": "application/json",
      "x-app-password": encodeURIComponent(localStorage.getItem("pw") || ""),
    },
    body: body && JSON.stringify(body),
  });
  if (res.status === 401) {
    const pw = window.prompt("App password");
    if (pw) {
      localStorage.setItem("pw", pw);
      return api(method, body, id);
    }
  }
  const data = await res.json().catch(() => null);
  if (!res.ok || !data) throw new Error(data?.error || "Server not reachable");
  return data;
}
