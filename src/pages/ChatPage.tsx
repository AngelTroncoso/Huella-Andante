import { useEffect, useRef, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { ArrowLeft, ImagePlus, Loader2, MapPin, Mic, MicOff, Send, Volume2, VolumeX, X } from "lucide-react";
import { useHeritage } from "../contexts/HeritageContext";
import { validateMultimodalAttachment } from "../utils/heritageLogic";

interface AttachmentPreview {
  kind: "image" | "audio";
  mimeType: string;
  data: string; // base64 without data: prefix
  previewUrl: string;
  name: string;
}

interface Message {
  role: "user" | "assistant";
  content: string;
  attachment?: {
    kind: "image" | "audio";
    previewUrl: string;
    name: string;
  };
}

const SUGGESTED_QUESTIONS = [
  "Si camino hoy por este sector de Huechuraba, ¿qué huellas de tu historia vería?",
  "¿Qué escena de la obra nació exactamente en este lugar?",
  "¿Qué plaza, casona o sendero cercano recomiendas visitar ahora?",
  "¿Cómo ha cambiado la vida de este barrio desde entonces?",
];

function fileToBase64(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const result = String(reader.result || "");
      const base64 = result.includes(",") ? result.split(",")[1] : result;
      resolve(base64);
    };
    reader.onerror = () => reject(new Error("No se pudo leer el archivo adjunto."));
    reader.readAsDataURL(blob);
  });
}

export default function ChatPage() {
  const { id } = useParams<{ id: string }>();
  const { allStories } = useHeritage();
  const story = allStories.find((s) => s.id === id);

  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [attachment, setAttachment] = useState<AttachmentPreview | null>(null);
  const [loading, setLoading] = useState(false);
  const [isRecording, setIsRecording] = useState(false);
  const [autoVoiceReply, setAutoVoiceReply] = useState(false);
  const [speakingIdx, setSpeakingIdx] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);

  const endRef = useRef<HTMLDivElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const activeAudioRef = useRef<HTMLAudioElement | null>(null);

  useEffect(() => {
    if (story) {
      setMessages([
        {
          role: "assistant",
          content: `Te saludo desde ${story.locationName}, en ${story.sector}. Soy ${story.characterName}, parte de "${story.title}". Puedes escribirme, enviarme una fotografía de Huechuraba o grabarme un mensaje de voz.`,
        },
      ]);
    }
  }, [story]);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  useEffect(() => {
    return () => {
      try {
        if (mediaRecorderRef.current && mediaRecorderRef.current.state !== "inactive") {
          mediaRecorderRef.current.stop();
        }
      } catch {}
      if (activeAudioRef.current) {
        activeAudioRef.current.pause();
      }
    };
  }, []);

  if (!story) {
    return (
      <main className="mx-auto max-w-2xl px-4 py-16 text-center">
        <p className="text-sm text-[#4A5872]">Personaje o crónica no encontrada.</p>
        <Link to="/stories" className="mt-4 inline-block text-sm font-semibold text-[#0050EE] underline">
          Volver al archivo
        </Link>
      </main>
    );
  }

  const playCharacterVoice = async (text: string, idx: number) => {
    if (activeAudioRef.current) {
      activeAudioRef.current.pause();
      activeAudioRef.current = null;
    }
    setSpeakingIdx(idx);
    try {
      const res = await fetch("/api/tts-character", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text, characterName: story.characterName }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "No se pudo reproducir la voz del personaje.");
      }
      const audio = new Audio(`data:${data.mimeType || "audio/wav"};base64,${data.audioBase64}`);
      activeAudioRef.current = audio;
      audio.onended = () => setSpeakingIdx(null);
      audio.onerror = () => setSpeakingIdx(null);
      await audio.play();
    } catch (err) {
      setSpeakingIdx(null);
      setError(err instanceof Error ? err.message : "Error al sintetizar voz.");
    }
  };

  const handleImagePick = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;

    const check = validateMultimodalAttachment({ mimeType: file.type, sizeBytes: file.size });
    if (check.error || !check.kind) {
      setError(check.error || "Archivo inválido.");
      return;
    }

    try {
      const data = await fileToBase64(file);
      const previewUrl = URL.createObjectURL(file);
      setAttachment({
        kind: check.kind,
        mimeType: file.type,
        data,
        previewUrl,
        name: file.name,
      });
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : "No se pudo adjuntar el archivo.");
    }
  };

  const toggleRecording = async () => {
    if (isRecording && mediaRecorderRef.current) {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
      return;
    }

    if (typeof navigator === "undefined" || !navigator.mediaDevices?.getUserMedia) {
      setError("Tu navegador no permite grabar audio desde el micrófono.");
      return;
    }

    try {
      setError(null);
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mimeType = MediaRecorder.isTypeSupported("audio/webm") ? "audio/webm" : "audio/mp4";
      const recorder = new MediaRecorder(stream, { mimeType });
      audioChunksRef.current = [];

      recorder.ondataavailable = (ev) => {
        if (ev.data.size > 0) audioChunksRef.current.push(ev.data);
      };

      recorder.onstop = async () => {
        stream.getTracks().forEach((t) => t.stop());
        const blob = new Blob(audioChunksRef.current, { type: mimeType });
        const check = validateMultimodalAttachment({ mimeType, sizeBytes: blob.size });
        if (check.error || check.kind !== "audio") {
          setError(check.error || "Audio inválido.");
          return;
        }
        const data = await fileToBase64(blob);
        const previewUrl = URL.createObjectURL(blob);
        setAttachment({
          kind: "audio",
          mimeType,
          data,
          previewUrl,
          name: "Nota de voz",
        });
      };

      mediaRecorderRef.current = recorder;
      recorder.start();
      setIsRecording(true);
    } catch {
      setError("No se pudo acceder al micrófono. Verifica los permisos del navegador.");
    }
  };

  const sendMessage = async (textOverride?: string) => {
    const rawText = (textOverride ?? input).trim();
    if ((!rawText && !attachment) || loading) return;

    const displayContent =
      rawText ||
      (attachment?.kind === "image"
        ? "Te comparto esta fotografía de Huechuraba."
        : "Te envío una nota de voz.");

    const currentAttachment = attachment;
    const nextMessages: Message[] = [
      ...messages,
      {
        role: "user",
        content: displayContent,
        attachment: currentAttachment
          ? {
              kind: currentAttachment.kind,
              previewUrl: currentAttachment.previewUrl,
              name: currentAttachment.name,
            }
          : undefined,
      },
    ];

    setMessages(nextMessages);
    if (!textOverride) setInput("");
    setAttachment(null);
    setError(null);
    setLoading(true);

    try {
      const res = await fetch("/api/chat-character", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          story: {
            title: story.title,
            author: story.author,
            locationName: story.locationName,
            sector: story.sector,
            timePeriod: story.timePeriod,
            characterName: story.characterName,
            summary: story.summary,
            literaryMentions: story.literaryMentions,
          },
          messages: nextMessages.map((m) => ({ role: m.role, content: m.content })),
          attachment: currentAttachment
            ? {
                kind: currentAttachment.kind,
                mimeType: currentAttachment.mimeType,
                data: currentAttachment.data,
              }
            : undefined,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "No se pudo obtener respuesta del cronista.");
      }

      const replyIdx = nextMessages.length;
      setMessages((prev) => [...prev, { role: "assistant", content: data.reply }]);
      if (autoVoiceReply) {
        void playCharacterVoice(data.reply, replyIdx);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Error de conexión con el diálogo.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="mx-auto max-w-3xl px-4 pt-8 sm:px-6">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[#D8E2EB] pb-4">
        <div>
          <Link
            to={`/story/${story.id}`}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#4A5872] hover:text-[#101D35]"
          >
            <ArrowLeft className="h-4 w-4" />
            Volver a la lectura
          </Link>
          <p className="mt-3 font-mono-tabular text-xs uppercase tracking-widest text-[#945D00]">
            Diario Literario Multimodal · {story.sector}
          </p>
          <h1 className="mt-1 font-display text-2xl font-semibold text-[#101D35]">
            {story.characterName}
          </h1>
          <p className="text-xs text-[#4A5872]">
            Basado en “{story.title}” · {story.locationName}
          </p>
        </div>

        <button
          type="button"
          onClick={() => setAutoVoiceReply((prev) => !prev)}
          aria-pressed={autoVoiceReply}
          className={`inline-flex items-center gap-1.5 rounded-md border px-3 py-2 text-xs font-semibold transition-colors ${
            autoVoiceReply
              ? "border-[#0050EE] bg-[#0050EE] text-[#F7F9FC]"
              : "border-[#D8E2EB] bg-white text-[#101D35] hover:bg-[#EDF2F8]"
          }`}
        >
          {autoVoiceReply ? <Volume2 className="h-3.5 w-3.5" /> : <VolumeX className="h-3.5 w-3.5" />}
          {autoVoiceReply ? "Voz automática activa" : "Escuchar respuestas"}
        </button>
      </div>

      {/* Situated places strip */}
      {story.literaryMentions && story.literaryMentions.length > 0 && (
        <div className="mt-4 flex flex-wrap items-center gap-2 rounded-lg border border-[#D8E2EB] bg-white px-4 py-3 text-xs">
          <span className="font-semibold text-[#945D00]">Lugares aludidos por {story.characterName}:</span>
          {story.literaryMentions.map((m) => (
            <button
              key={m.id}
              type="button"
              onClick={() =>
                sendMessage(`Cuéntame qué ocurrió en ${m.placeName} cuando escribieron "${m.excerpt}".`)
              }
              disabled={loading}
              className="inline-flex items-center gap-1 rounded border border-[#D8E2EB] bg-[#FFFBEB] px-2.5 py-1 text-[11px] font-medium text-[#101D35] hover:border-[#945D00] disabled:opacity-50"
            >
              <MapPin className="h-3 w-3 text-[#945D00]" />
              {m.placeName}
            </button>
          ))}
        </div>
      )}

      {/* Conversation Container */}
      <section
        aria-label="Historial del diario literario multimodal"
        className="mt-6 space-y-4 rounded-lg border border-[#D8E2EB] bg-white p-5 min-h-[340px] max-h-[480px] overflow-y-auto"
      >
        {messages.map((msg, idx) => (
          <div
            key={idx}
            className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"}`}
          >
            <div
              className={`max-w-[82%] rounded-lg px-4 py-3 text-sm leading-relaxed ${
                msg.role === "user"
                  ? "bg-[#0050EE] text-[#F7F9FC]"
                  : "border border-[#D8E2EB] bg-[#F7F9FC] text-[#101D35]"
              }`}
            >
              <div className="mb-1 flex items-center justify-between gap-3">
                <p className="text-[11px] font-semibold opacity-75">
                  {msg.role === "user" ? "Visitante" : story.characterName}
                </p>
                {msg.role === "assistant" && (
                  <button
                    type="button"
                    onClick={() => playCharacterVoice(msg.content, idx)}
                    className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#0050EE] hover:underline"
                  >
                    <Volume2 className="h-3 w-3" />
                    {speakingIdx === idx ? "Reproduciendo..." : "Escuchar"}
                  </button>
                )}
              </div>

              {msg.attachment?.kind === "image" && (
                <img
                  src={msg.attachment.previewUrl}
                  alt={msg.attachment.name}
                  className="mb-2 max-h-44 rounded border border-white/20 object-cover"
                />
              )}

              {msg.attachment?.kind === "audio" && (
                <audio
                  controls
                  src={msg.attachment.previewUrl}
                  className="mb-2 h-8 w-full max-w-[240px]"
                />
              )}

              <p className="whitespace-pre-line">{msg.content}</p>
            </div>
          </div>
        ))}

        {loading && (
          <div className="flex items-center gap-2 text-xs text-[#4A5872]">
            <Loader2 className="h-4 w-4 animate-spin text-[#0050EE]" />
            <span>{story.characterName} está observando y redactando su respuesta...</span>
          </div>
        )}
        <div ref={endRef} />
      </section>

      {error && (
        <p role="alert" className="mt-3 rounded-md border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-800">
          {error}
        </p>
      )}

      {/* Pending multimodal attachment preview */}
      {attachment && (
        <div className="mt-3 flex items-center justify-between gap-3 rounded-md border border-[#D8E2EB] bg-[#EDF2F8]/70 px-3 py-2">
          <div className="flex items-center gap-3 min-w-0">
            {attachment.kind === "image" ? (
              <img
                src={attachment.previewUrl}
                alt={attachment.name}
                className="h-10 w-10 rounded object-cover border border-[#D8E2EB]"
              />
            ) : (
              <audio controls src={attachment.previewUrl} className="h-8 max-w-[220px]" />
            )}
            <span className="truncate text-xs font-medium text-[#101D35]">
              {attachment.kind === "image" ? "Fotografía adjunta: " : "Audio listo: "}
              {attachment.name}
            </span>
          </div>
          <button
            type="button"
            onClick={() => setAttachment(null)}
            aria-label="Quitar archivo adjunto"
            className="rounded p-1 text-[#4A5872] hover:bg-white hover:text-[#101D35]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      {/* Suggested Prompts */}
      <div className="mt-4 flex flex-wrap gap-2">
        {SUGGESTED_QUESTIONS.map((q) => (
          <button
            key={q}
            type="button"
            onClick={() => sendMessage(q)}
            disabled={loading}
            className="rounded-md border border-[#D8E2EB] bg-white px-3 py-1.5 text-xs text-[#101D35] hover:bg-[#EDF2F8] disabled:opacity-50"
          >
            {q}
          </button>
        ))}
      </div>

      {/* Multimodal Input Bar */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          sendMessage();
        }}
        className="mt-4 flex flex-wrap items-center gap-2"
      >
        <input
          ref={fileInputRef}
          type="file"
          accept="image/jpeg,image/png,image/webp,audio/mp3,audio/mpeg,audio/wav,audio/webm"
          onChange={handleImagePick}
          className="hidden"
          aria-label="Adjuntar fotografía o audio de Huechuraba"
        />

        <button
          type="button"
          onClick={() => fileInputRef.current?.click()}
          disabled={loading}
          aria-label="Adjuntar foto o archivo"
          title="Adjuntar fotografía o audio"
          className="inline-flex h-10 items-center gap-1.5 rounded-md border border-[#D8E2EB] bg-white px-3 text-xs font-semibold text-[#101D35] hover:bg-[#EDF2F8] disabled:opacity-50"
        >
          <ImagePlus className="h-4 w-4 text-[#0050EE]" />
          <span className="hidden sm:inline">Foto</span>
        </button>

        <button
          type="button"
          onClick={toggleRecording}
          disabled={loading}
          aria-label={isRecording ? "Detener grabación de voz" : "Grabar nota de voz"}
          className={`inline-flex h-10 items-center gap-1.5 rounded-md border px-3 text-xs font-semibold transition-colors disabled:opacity-50 ${
            isRecording
              ? "border-[#945D00] bg-[#945D00] text-white"
              : "border-[#D8E2EB] bg-white text-[#101D35] hover:bg-[#EDF2F8]"
          }`}
        >
          {isRecording ? <MicOff className="h-4 w-4" /> : <Mic className="h-4 w-4 text-[#945D00]" />}
          <span className="hidden sm:inline">{isRecording ? "Detener" : "Voz"}</span>
        </button>

        <label htmlFor="chat-input" className="sr-only">
          Escribe tu pregunta para {story.characterName}
        </label>
        <input
          id="chat-input"
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder={`Escribe o adjunta una foto para ${story.characterName}...`}
          className="min-w-[180px] flex-1 rounded-md border border-[#D8E2EB] bg-white px-4 py-2.5 text-sm text-[#101D35] focus:border-[#0050EE] focus:outline-none"
        />

        <button
          type="submit"
          disabled={loading || (!input.trim() && !attachment)}
          className="inline-flex h-10 items-center gap-1.5 rounded-md bg-[#0050EE] px-5 text-sm font-semibold text-[#F7F9FC] hover:bg-[#1E3C86] disabled:opacity-50"
        >
          <Send className="h-4 w-4" />
          Enviar
        </button>
      </form>
    </main>
  );
}
