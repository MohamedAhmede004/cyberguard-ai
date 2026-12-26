"use client";

import * as React from "react";
import { Loader2, Mic, MicOff, Pause, Play, Square } from "lucide-react";

import { ResultView, type ToolResult } from "@/components/tools/result-view";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";

type SpeechAlternative = { transcript: string };
type SpeechResult = { isFinal: boolean; 0: SpeechAlternative; length: number };
type SpeechResultEvent = { resultIndex: number; results: { length: number } & Record<number, SpeechResult> };
type SpeechErrorEvent = { error?: string };

type SpeechRecognitionLike = {
  continuous: boolean;
  interimResults: boolean;
  lang: string;
  start: () => void;
  stop: () => void;
  onstart: (() => void) | null;
  onresult: ((event: SpeechResultEvent) => void) | null;
  onerror: ((event: SpeechErrorEvent) => void) | null;
  onend: (() => void) | null;
};

type RecognitionCtor = new () => SpeechRecognitionLike;

const LANGUAGES = [
  { value: "ar-EG", label: "العربية (مصر) - Egyptian Arabic" },
  { value: "en-US", label: "English (US)" },
];

function browserLanguage() {
  if (typeof navigator === "undefined") return "en-US";
  return navigator.language?.toLowerCase().startsWith("ar") ? "ar-EG" : "en-US";
}

function errorMessage(code?: string) {
  switch (code) {
    case "not-allowed":
    case "service-not-allowed":
      return "Microphone permission was denied. Allow the microphone for this site in the browser's address bar, then press Start listening again.";
    case "audio-capture":
      return "No microphone was found. Plug one in or check the system's input device, then try again.";
    case "no-speech":
      return "No speech was heard. Move closer to the microphone and try again.";
    case "network":
      return "The browser's speech service could not be reached. Check the connection, or type what was said below.";
    case "aborted":
      return "";
    default:
      return "The browser could not use the microphone. Check the permission and try again.";
  }
}

type Phase = "idle" | "starting" | "listening" | "restarting" | "error";

export function CallPanel({ canSave }: { canSave: boolean }) {
  const [supported, setSupported] = React.useState(true);
  const [phase, setPhase] = React.useState<Phase>("idle");
  const [lastEventAt, setLastEventAt] = React.useState<number | null>(null);
  const [restarts, setRestarts] = React.useState(0);
  const [notice, setNotice] = React.useState<string | null>(null);
  const [scoredAt, setScoredAt] = React.useState<number | null>(null);
  const [lang, setLang] = React.useState("en-US");
  const [listening, setListening] = React.useState(false);
  const [paused, setPaused] = React.useState(false);
  const [seconds, setSeconds] = React.useState(0);
  const [lines, setLines] = React.useState<string[]>([]);
  const [interim, setInterim] = React.useState("");
  const [manual, setManual] = React.useState("");
  const [pending, setPending] = React.useState(false);
  const [result, setResult] = React.useState<ToolResult | null>(null);
  const [error, setError] = React.useState<string | null>(null);

  const recognitionRef = React.useRef<SpeechRecognitionLike | null>(null);
  const listeningRef = React.useRef(false);

  React.useEffect(() => setLang(browserLanguage()), []);

  // One recognition object per language. It is stopped on stop, on a language
  // change and on unmount, so the microphone is never left open.
  React.useEffect(() => {
    const w = window as unknown as { SpeechRecognition?: RecognitionCtor; webkitSpeechRecognition?: RecognitionCtor };
    const Ctor = w.SpeechRecognition ?? w.webkitSpeechRecognition;
    if (!Ctor) {
      setSupported(false);
      return;
    }
    setSupported(true);
    const recognition = new Ctor();
    recognition.continuous = true;
    recognition.interimResults = true;
    recognition.lang = lang;
    recognition.onstart = () => {
      setPhase("listening");
      setLastEventAt(Date.now());
    };
    recognition.onresult = (event: SpeechResultEvent) => {
      setLastEventAt(Date.now());
      setPhase("listening");
      let finalText = "";
      let partial = "";
      for (let i = event.resultIndex; i < event.results.length; i += 1) {
        const item = event.results[i];
        if (item.isFinal) finalText += item[0].transcript;
        else partial += item[0].transcript;
      }
      if (finalText.trim()) setLines((prev) => [...prev, finalText.trim()]);
      setInterim(partial);
    };
    recognition.onerror = (event: SpeechErrorEvent) => {
      const code = event.error ?? "unknown";
      const message = errorMessage(code);
      const fatal = code === "not-allowed" || code === "service-not-allowed" || code === "audio-capture";
      if (message) setError(`${message} (browser reported: ${code})`);
      if (fatal) {
        listeningRef.current = false;
        setListening(false);
        setInterim("");
        setPhase("error");
      } else if (code === "no-speech" || code === "aborted") {
        setNotice("The engine heard nothing and stopped itself; restarting it. Keep speaking normally.");
      }
    };
    recognition.onend = () => {
      if (!listeningRef.current) {
        setPhase("idle");
        return;
      }
      // Chrome ends recognition after a few seconds of silence. Restart it on a
      // short delay: starting immediately inside onend throws InvalidStateError
      // and leaves the page saying "Listening" while nothing is running.
      setPhase("restarting");
      const restart = (attempt: number) => {
        if (!listeningRef.current) return;
        try {
          recognition.start();
          setRestarts((value) => value + 1);
        } catch {
          if (attempt < 2) {
            setTimeout(() => restart(attempt + 1), 600);
          } else {
            listeningRef.current = false;
            setListening(false);
            setPhase("error");
            setError("The browser stopped the microphone and would not restart it. Press Stop listening, then Start listening again.");
          }
        }
      };
      setTimeout(() => restart(0), 350);
    };
    recognitionRef.current = recognition;
    if (listeningRef.current) {
      try {
        recognition.start();
      } catch {
        /* already started */
      }
    }
    return () => {
      listeningRef.current = false;
      recognition.onend = null;
      recognition.onresult = null;
      recognition.onerror = null;
      recognition.stop();
      recognitionRef.current = null;
    };
  }, [lang]);

  React.useEffect(() => {
    if (!listening || paused) return;
    const timer = setInterval(() => setSeconds((value) => value + 1), 1000);
    return () => clearInterval(timer);
  }, [listening, paused]);

  // Watchdog: if the engine says it is listening but no event has arrived for
  // 15 seconds, restart it. This is what turns a silent death into a visible
  // "restarting" state instead of a page that looks alive and hears nothing.
  React.useEffect(() => {
    if (!listening || paused) return;
    const timer = setInterval(() => {
      if (!listeningRef.current) return;
      const silentFor = lastEventAt ? Date.now() - lastEventAt : 0;
      if (silentFor > 15000) {
        setNotice("No speech heard for 15 seconds, so the engine was restarted.");
        try {
          recognitionRef.current?.stop();
        } catch {
          /* already stopped */
        }
        setLastEventAt(Date.now());
        setTimeout(() => {
          if (!listeningRef.current) return;
          try {
            recognitionRef.current?.start();
            setRestarts((value) => value + 1);
          } catch {
            /* onend will retry */
          }
        }, 400);
      }
    }, 5000);
    return () => clearInterval(timer);
  }, [listening, paused, lastEventAt]);

  // Live scoring. The transcript being scored is the finished lines plus the
  // line still being spoken, so the number moves while the caller is mid-sentence
  // instead of waiting for the engine to mark a line final (Chrome can sit on an
  // interim result for a long time, which is why the score used to look frozen).
  const liveText = [...lines, interim.trim()].filter(Boolean).join("\u0000");

  React.useEffect(() => {
    const segments = liveText ? liveText.split("\u0000") : [];
    if (!segments.length) return;
    const timer = setTimeout(async () => {
      try {
        const response = await fetch("/api/analyze", {
          method: "POST",
          headers: { "content-type": "application/json" },
          body: JSON.stringify({ kind: "call", segments: segments.map((text) => ({ text })) }),
        });
        const json = await response.json();
        if (response.ok) {
          setResult(json as ToolResult);
          setScoredAt(Date.now());
        }
      } catch {
        /* the manual button reports a failed check; a live miss is not an error */
      }
    }, 600);
    return () => clearTimeout(timer);
  }, [liveText]);

  function start() {
    setError(null);
    setResult(null);
    setLines([]);
    setInterim("");
    setSeconds(0);
    setPaused(false);
    listeningRef.current = true;
    setPhase("starting");
    setLastEventAt(Date.now());
    setRestarts(0);
    setNotice(null);
    try {
      recognitionRef.current?.start();
    } catch {
      setPhase("error");
      setError("The microphone could not be started. Check that another app is not using it, then try again.");
    }
    setListening(true);
  }

  function stop() {
    listeningRef.current = false;
    recognitionRef.current?.stop();
    setListening(false);
    setInterim("");
    setPhase("idle");
  }

  function togglePause() {
    if (paused) {
      listeningRef.current = true;
      setPhase("starting");
      recognitionRef.current?.start();
      setPaused(false);
    } else {
      listeningRef.current = false;
      recognitionRef.current?.stop();
      setPaused(true);
      setPhase("idle");
    }
  }

  function changeLanguage(value: string) {
    setLang(value);
    if (listening) setError(null);
  }

  async function analyze() {
    const segments = [...lines, ...(manual.trim() ? [manual.trim()] : [])].filter(Boolean);
    if (!segments.length) {
      setError("There is no transcript yet. Start listening, or type what was said.");
      return;
    }
    setPending(true);
    setError(null);
    try {
      const response = await fetch("/api/analyze", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ kind: "call", segments: segments.map((text) => ({ text })) }),
      });
      const json = await response.json();
      if (!response.ok) setError(json.error ?? "That check could not be completed.");
      else setResult(json as ToolResult);
    } catch {
      setError("The check could not reach the server. Try again.");
    } finally {
      setPending(false);
    }
  }

  const clock = `${String(Math.floor(seconds / 60)).padStart(2, "0")}:${String(seconds % 60).padStart(2, "0")}`;

  return (
    <div className="space-y-5">
      {!supported ? (
        <Alert variant="warning">
          This browser has no speech recognition (the Web Speech API). Use Chrome or Edge on a secure page
          (https or localhost). Meanwhile you can paste or type what the caller said below and run the same
          analysis.
        </Alert>
      ) : null}

      <div className="rounded-2xl border border-line bg-card/60 p-5">
        <div className="flex flex-wrap items-center gap-3">
          <label htmlFor="call-lang" className="text-[12px] font-medium text-muted">
            Language
          </label>
          <select
            id="call-lang"
            value={lang}
            onChange={(event) => changeLanguage(event.target.value)}
            className="rounded-lg border border-line bg-black/25 px-2.5 py-1.5 text-[12.5px] text-ink"
          >
            {LANGUAGES.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
          <span className="text-[11.5px] text-muted">Set it to the language the call is actually in.</span>
        </div>

        <div className="mt-3 flex flex-wrap items-center gap-3">
          <Button onClick={listening ? stop : start} variant={listening ? "danger" : "primary"} disabled={!supported}>
            {listening ? <Square className="size-4" aria-hidden="true" /> : <Mic className="size-4" aria-hidden="true" />}
            {listening ? "Stop listening" : "Start listening"}
          </Button>
          {listening ? (
            <Button variant="secondary" onClick={togglePause}>
              {paused ? <Play className="size-4" aria-hidden="true" /> : <Pause className="size-4" aria-hidden="true" />}
              {paused ? "Resume" : "Pause"}
            </Button>
          ) : null}
          <span className="font-mono text-[13px] text-muted">{clock}</span>
          <span
            className={`flex items-center gap-1.5 text-[12px] ${
              phase === "error" ? "text-danger" : phase === "listening" ? "text-danger" : phase === "idle" ? "text-muted" : "text-[#FFB547]"
            }`}
          >
            <span className="relative flex size-2">
              {phase === "listening" ? (
                <span className="absolute inline-flex size-2 animate-ping rounded-full bg-danger opacity-70" />
              ) : null}
              <span
                className={`relative inline-flex size-2 rounded-full ${
                  phase === "error" ? "bg-danger" : phase === "listening" ? "bg-danger" : phase === "idle" ? "bg-muted" : "bg-[#FFB547]"
                }`}
              />
            </span>
            {paused ? "paused" : phase}
          </span>
          {listening ? (
            <span className="font-mono text-[11px] text-muted/80">
              last event {lastEventAt ? `${Math.max(0, Math.round((Date.now() - lastEventAt) / 1000))}s ago` : "never"} · restarts {restarts} · {lang}
            </span>
          ) : null}
          {result && listening ? (
            <span className="rounded-full border border-line px-2 py-0.5 text-[11px] text-muted">
              live score{scoredAt ? ` · updated ${Math.max(0, Math.round((Date.now() - scoredAt) / 1000))}s ago` : ""}
            </span>
          ) : null}
          {!supported ? <MicOff className="size-4 text-muted" aria-hidden="true" /> : null}
        </div>

        <div className="mt-4 min-h-[120px] rounded-xl border border-line bg-black/25 p-3">
          {lines.length === 0 && !interim ? (
            <p className="text-[12.5px] text-muted">
              The transcript appears here as you speak, and the result below updates with each finished line.
            </p>
          ) : (
            <ul className="space-y-1.5">
              {lines.map((line, index) => (
                <li key={index} className="text-[13px] leading-relaxed text-ink/90">
                  {line}
                </li>
              ))}
              {interim ? <li className="text-[13px] italic leading-relaxed text-muted">{interim}</li> : null}
            </ul>
          )}
        </div>

        <div className="mt-4">
          <label htmlFor="manual" className="text-[12px] font-medium text-muted">
            Or type what the caller said
          </label>
          <Textarea
            id="manual"
            className="mt-1.5"
            rows={3}
            value={manual}
            onChange={(event) => setManual(event.target.value)}
            placeholder="They said they were from my bank and asked for the code..."
          />
        </div>

        {notice ? (
          <p className="mt-3 text-[11.5px] leading-relaxed text-[#FFB547]">{notice}</p>
        ) : null}
        {error ? <Alert variant="danger" className="mt-4">{error}</Alert> : null}

        <div className="mt-4">
          <Button onClick={analyze} disabled={pending}>
            {pending ? <Loader2 className="size-4 animate-spin" aria-hidden="true" /> : null}
            {pending ? "Analysing" : "Analyse the call"}
          </Button>
          <p className="mt-2 text-[11.5px] leading-relaxed text-muted">
            It listens through this browser&apos;s microphone only, and cannot tap into calls in other apps. The
            browser&apos;s own speech service does the transcription, so in Chrome and Edge the audio goes to that
            vendor&apos;s service; this app records no audio, stores none, and uploads none to our servers, and only
            the transcript text is sent for scoring. Needs Chrome or Edge on https or localhost, with microphone
            permission allowed.
          </p>
        </div>
      </div>

      {result ? (
        <ResultView
          result={result}
          canSave={canSave}
          save={{ type: "call", subject: "Live call check", content: [...lines, manual].join(" ").trim().slice(0, 20000) }}
        />
      ) : null}
    </div>
  );
}
