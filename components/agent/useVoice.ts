"use client";

import { useEffect, useRef, useState } from "react";
import { stat } from "@/lib/track";

type Rec = {
  lang: string;
  interimResults: boolean;
  continuous: boolean;
  start: () => void;
  stop: () => void;
  abort: () => void;
  onresult: ((e: { resultIndex: number; results: ArrayLike<ArrayLike<{ transcript: string }> & { isFinal: boolean }> }) => void) | null;
  onerror: ((e: { error: string }) => void) | null;
  onend: (() => void) | null;
};

/**
 * Speech to text with the browser's own recognition (Chrome, Edge, Safari on iPhone).
 * Arabic uses Saudi Arabic. Returns nothing usable where the browser has no support, so the
 * mic button simply does not show.
 */
export function useVoice(onText: (text: string, final: boolean) => void) {
  const [supported, setSupported] = useState(false);
  const [on, setOn] = useState(false);
  const [error, setError] = useState(false);
  const rec = useRef<Rec | null>(null);
  const cb = useRef(onText);
  cb.current = onText;

  useEffect(() => {
    const w = window as unknown as { SpeechRecognition?: new () => Rec; webkitSpeechRecognition?: new () => Rec };
    setSupported(!!(w.SpeechRecognition || w.webkitSpeechRecognition));
    return () => rec.current?.abort();
  }, []);

  const start = (lang: "en" | "ar") => {
    const w = window as unknown as { SpeechRecognition?: new () => Rec; webkitSpeechRecognition?: new () => Rec };
    const C = w.SpeechRecognition || w.webkitSpeechRecognition;
    if (!C) return;
    rec.current?.abort();
    const r = new C();
    r.lang = lang === "ar" ? "ar-SA" : "en-GB";
    r.interimResults = true;
    r.continuous = false;
    let text = "";
    r.onresult = (e) => {
      let interim = "";
      for (let i = e.resultIndex; i < e.results.length; i++) {
        const res = e.results[i];
        if (res.isFinal) text += res[0].transcript;
        else interim += res[0].transcript;
      }
      cb.current((text + interim).trim(), false);
    };
    r.onerror = (e) => {
      if (e.error === "not-allowed" || e.error === "service-not-allowed" || e.error === "audio-capture") setError(true);
    };
    r.onend = () => {
      setOn(false);
      if (text.trim()) cb.current(text.trim(), true);
    };
    rec.current = r;
    setError(false);
    try {
      r.start();
      setOn(true);
      stat("agent_voice", { kind: lang });
    } catch {
      setError(true);
    }
  };

  const stop = () => rec.current?.stop();
  return { supported, on, error, start, stop };
}
