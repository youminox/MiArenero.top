export const CHAT_ENDPOINT =
  "https://ehwjvuhbimqakvzqbvvg.supabase.co/functions/v1/miarenero-chat";

export const OPEN_CHAT_EVENT = "miarenero-open-chat";
export const CALCULATOR_PRESET_EVENT = "miarenero-calculator-preset";

export function openChatWithPrompt(prompt?: string) {
  if (typeof window === "undefined") return;
  window.dispatchEvent(new CustomEvent(OPEN_CHAT_EVENT, { detail: { prompt } }));
}

export function scrollToCalculator(preset?: {
  shape?: "rect" | "oct" | "circle" | "table";
  lengthCm?: number;
  widthCm?: number;
  depthCm?: number;
}) {
  if (typeof window === "undefined") return;
  if (preset) {
    window.dispatchEvent(new CustomEvent(CALCULATOR_PRESET_EVENT, { detail: preset }));
  }
  const el = document.getElementById("calculadora");
  if (el) {
    el.scrollIntoView({ behavior: "smooth", block: "start" });
  } else {
    window.location.href = "/calculadora-arena/";
  }
}
