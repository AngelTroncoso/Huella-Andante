import { useEffect, useState } from "react";
import { Pause, Play, Square, Volume2 } from "lucide-react";

interface AudioNarratorProps {
  title: string;
  text: string;
}

export default function AudioNarrator({ title, text }: AudioNarratorProps) {
  const [status, setStatus] = useState<"idle" | "playing" | "paused">("idle");
  const supported = typeof window !== "undefined" && "speechSynthesis" in window;

  useEffect(() => {
    return () => {
      if (supported) {
        window.speechSynthesis.cancel();
      }
    };
  }, [supported, text]);

  const handlePlay = () => {
    if (!supported) return;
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

  return (
    <div className="flex flex-wrap items-center justify-between gap-4 rounded-lg border border-[#D8E2EB] bg-[#EDF2F8]/80 px-4 py-3">
      <div className="flex items-center gap-3">
        <div className="flex h-9 w-9 items-center justify-center rounded-md bg-[#0050EE] text-white">
          <Volume2 className="h-4 w-4" />
        </div>
        <div>
          <p className="text-xs font-semibold text-[#101D35]">Audio lectura guiada</p>
          <p className="text-xs text-[#4A5872]">
            {supported
              ? status === "playing"
                ? "Reproduciendo narración en español"
                : status === "paused"
                ? "Narración en pausa"
                : "Escucha el relato mientras recorres el sector"
              : "Síntesis de voz no disponible en este navegador"}
          </p>
        </div>
      </div>

      {supported && (
        <div className="flex items-center gap-2">
          {/* Subtle static/animated equalizer bars */}
          <div className="hidden sm:flex items-end gap-0.5 h-5 mr-2" aria-hidden="true">
            {[10, 18, 12, 20, 14, 16].map((h, i) => (
              <span
                key={i}
                className={`w-1 rounded-sm bg-[#0050EE] transition-all duration-200 ${
                  status === "playing" ? "opacity-90" : "opacity-30"
                }`}
                style={{
                  height: status === "playing" ? `${h}px` : "5px",
                }}
              />
            ))}
          </div>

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
        </div>
      )}
    </div>
  );
}
