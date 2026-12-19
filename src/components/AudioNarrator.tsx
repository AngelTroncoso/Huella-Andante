import { useEffect, useRef, useState } from "react";
import { Download, Loader2, Pause, Play, Sparkles, Square, Volume2 } from "lucide-react";

interface AudioNarratorProps {
  title: string;
  text: string;
  characterName?: string;
}

export default function AudioNarrator({ title, text, characterName }: AudioNarratorProps) {
  const [status, setStatus] = useState<"idle" | "playing" | "paused">("idle");
  const [aiStatus, setAiStatus] = useState<"idle" | "loading" | "playing" | "paused">("idle");
  const [aiAudioUrl, setAiAudioUrl] = useState<string | null>(null);
  const [aiError, setAiError] = useState<string | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  const supported = typeof window !== "undefined" && "speechSynthesis" in window;

  useEffect(() => {
    return () => {
      if (supported) {
        window.speechSynthesis.cancel();
      }
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current = null;
      }
    };
  }, [supported, text]);

  useEffect(() => {
    return () => {
      if (aiAudioUrl && aiAudioUrl.startsWith("blob:")) {
        URL.revokeObjectURL(aiAudioUrl);
      }
    };
  }, [aiAudioUrl]);

  const handlePlay = () => {
    if (!supported) return;
    if (audioRef.current) {
      audioRef.current.pause();
      setAiStatus("idle");
    }
    if (status === "paused") {
      window.speechSynthesis.resume();
      setStatus("playing");
      return;
    }

    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(`${title}. ${text}`);
    utterance.lang = "es-CL";
    utterance.rate = 0.96;
    const voices = window.speechSynthesis.getVoices();
    const spanishVoice =
      voices.find((v) => v.lang.toLowerCase().startsWith("es-cl")) ||
      voices.find((v) => v.lang.toLowerCase().startsWith("es"));
    if (spanishVoice) utterance.voice = spanishVoice;

    utterance.onend = () => setStatus("idle");
    utterance.onerror = () => setStatus("idle");
    setStatus("playing");
    window.speechSynthesis.speak(utterance);
  };

  const handlePause = () => {
    if (!supported) return;
    window.speechSynthesis.pause();
    setStatus("paused");
  };

  const handleStop = () => {
    if (!supported) return;
    window.speechSynthesis.cancel();
    setStatus("idle");
  };

  const handleGenerateAiVoice = async () => {
    if (supported) {
      window.speechSynthesis.cancel();
      setStatus("idle");
    }

    if (aiAudioUrl && audioRef.current) {
      if (aiStatus === "playing") {
        audioRef.current.pause();
        setAiStatus("paused");
      } else {
        await audioRef.current.play();
        setAiStatus("playing");
      }
      return;
    }

    setAiStatus("loading");
    setAiError(null);

    try {
      const res = await fetch("/api/tts-character", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          text: `${title}. ${text}`.slice(0, 900),
          characterName: characterName || "Narrador patrimonial de Huechuraba",
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "No se pudo sintetizar la narración con IA.");
      }

      const mime = data.mimeType || "audio/wav";
      const binary = atob(data.audioBase64);
      const bytes = new Uint8Array(binary.length);
      for (let i = 0; i < binary.length; i++) {
        bytes[i] = binary.charCodeAt(i);
      }
      const blob = new Blob([bytes], { type: mime });
      const url = URL.createObjectURL(blob);
      setAiAudioUrl(url);

      const audio = new Audio(url);
      audioRef.current = audio;
      audio.onended = () => setAiStatus("idle");
      audio.onerror = () => setAiStatus("idle");
      await audio.play();
      setAiStatus("playing");
    } catch (err) {
      setAiStatus("idle");
      setAiError(err instanceof Error ? err.message : "Error al generar la narración con IA.");
    }
  };

  const handleDownloadScript = () => {
    const content = `${title}\n${characterName ? `Voz / Cronista: ${characterName}\n` : ""}Archivo Patrimonial Huella Andante — Huechuraba\n\n${text}`;
    const blob = new Blob([content], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${title.toLowerCase().replace(/[^a-z0-9]+/gi, "-")}-guion.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const isAnyPlaying = status === "playing" || aiStatus === "playing";

  return (
    <div className="space-y-2">
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-lg border border-[#D8E2EB] bg-[#EDF2F8]/80 px-4 py-3">
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-md bg-[#0050EE] text-white">
            <Volume2 className="h-4 w-4" />
          </div>
          <div>
            <p className="text-xs font-semibold text-[#101D35]">Audio lectura guiada</p>
            <p className="text-xs text-[#4A5872]">
              {aiStatus === "loading"
                ? "Generando narración expresiva con IA..."
                : aiStatus === "playing"
                ? "Reproduciendo voz narrativa IA"
                : status === "playing"
                ? "Reproduciendo lectura en español"
                : status === "paused" || aiStatus === "paused"
                ? "Narración en pausa"
                : "Escucha el relato mientras recorres el sector"}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {/* Equalizer bars */}
          <div className="hidden sm:flex items-end gap-0.5 h-5 mr-1" aria-hidden="true">
            {[10, 18, 12, 20, 14, 16].map((h, i) => (
              <span
                key={i}
                className={`w-1 rounded-sm bg-[#0050EE] transition-all duration-200 ${
                  isAnyPlaying ? "opacity-90" : "opacity-30"
                }`}
                style={{
                  height: isAnyPlaying ? `${h}px` : "5px",
                }}
              />
            ))}
          </div>

          {supported && (
            <>
              {status === "playing" ? (
                <button
                  type="button"
                  onClick={handlePause}
                  className="inline-flex items-center gap-1.5 rounded-md border border-[#D8E2EB] bg-white px-3 py-1.5 text-xs font-semibold text-[#101D35] hover:bg-[#EDF2F8]"
                >
                  <Pause className="h-3.5 w-3.5" />
                  Pausar
                </button>
              ) : (
                <button
                  type="button"
                  onClick={handlePlay}
                  className="inline-flex items-center gap-1.5 rounded-md bg-[#0050EE] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#1E3C86]"
                >
                  <Play className="h-3.5 w-3.5" />
                  {status === "paused" ? "Reanudar" : "Escuchar"}
                </button>
              )}

              {status !== "idle" && (
                <button
                  type="button"
                  onClick={handleStop}
                  aria-label="Detener audio"
                  className="inline-flex items-center gap-1 rounded-md border border-[#D8E2EB] bg-white px-2.5 py-1.5 text-xs font-medium text-[#4A5872] hover:text-[#101D35]"
                >
                  <Square className="h-3 w-3" />
                  Detener
                </button>
              )}
            </>
          )}

          <button
            type="button"
            onClick={handleGenerateAiVoice}
            disabled={aiStatus === "loading"}
            className="inline-flex items-center gap-1.5 rounded-md border border-[#945D00]/40 bg-[#FFFBEB] px-3 py-1.5 text-xs font-semibold text-[#945D00] hover:bg-[#FEF3C7] disabled:opacity-50"
          >
            {aiStatus === "loading" ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : aiStatus === "playing" ? (
              <Pause className="h-3.5 w-3.5" />
            ) : (
              <Sparkles className="h-3.5 w-3.5" />
            )}
            {aiStatus === "playing" ? "Pausar voz IA" : aiAudioUrl ? "Voz IA" : "Narrar con IA"}
          </button>

          {aiAudioUrl ? (
            <a
              href={aiAudioUrl}
              download={`${title.toLowerCase().replace(/[^a-z0-9]+/gi, "-")}-huechuraba.wav`}
              className="inline-flex items-center gap-1 rounded-md border border-[#D8E2EB] bg-white px-2.5 py-1.5 text-xs font-semibold text-[#101D35] hover:bg-[#EDF2F8]"
            >
              <Download className="h-3.5 w-3.5 text-[#0050EE]" />
              Audio WAV
            </a>
          ) : (
            <button
              type="button"
              onClick={handleDownloadScript}
              title="Descargar texto de lectura para llevar sin conexión"
              className="inline-flex items-center gap-1 rounded-md border border-[#D8E2EB] bg-white px-2.5 py-1.5 text-xs font-medium text-[#4A5872] hover:text-[#101D35]"
            >
              <Download className="h-3.5 w-3.5" />
              Guion
            </button>
          )}
        </div>
      </div>

      {aiError && (
        <p role="alert" className="rounded-md border border-amber-300 bg-amber-50 px-3 py-2 text-xs text-amber-900">
          {aiError}
        </p>
      )}
    </div>
  );
}
