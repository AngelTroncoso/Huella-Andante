import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import QRCode from "qrcode";
import {
  Check,
  Copy,
  Download,
  ExternalLink,
  FileText,
  Loader2,
  MapPin,
  QrCode as QrCodeIcon,
  Volume2,
} from "lucide-react";
import type { Story } from "../types";

interface PlazaQRPlaqueProps {
  story: Story;
  compact?: boolean;
}

function sanitizeSlug(input: string): string {
  return input
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

export default function PlazaQRPlaque({ story, compact = false }: PlazaQRPlaqueProps) {
  const [qrPngUrl, setQrPngUrl] = useState<string>("");
  const [qrSvg, setQrSvg] = useState<string>("");
  const [copiedUrl, setCopiedUrl] = useState(false);
  const [audioLoading, setAudioLoading] = useState(false);
  const [audioError, setAudioError] = useState<string | null>(null);
  const [audioReadyUrl, setAudioReadyUrl] = useState<string | null>(null);

  const origin = typeof window !== "undefined" ? window.location.origin : "https://huella-andante.cl";
  const targetUrl = `${origin}/story/${story.id}?plaza=1`;
  const fileBase = sanitizeSlug(`${story.accessionCode}-${story.title}`);

  useEffect(() => {
    let active = true;
    setAudioReadyUrl(null);
    setAudioError(null);

    Promise.all([
      QRCode.toDataURL(targetUrl, {
        width: 560,
        margin: 2,
        color: { dark: "#101D35", light: "#FFFFFF" },
      }),
      QRCode.toString(targetUrl, {
        type: "svg",
        margin: 2,
        color: { dark: "#101D35", light: "#FFFFFF" },
      }),
    ])
      .then(([dataUrl, svgString]) => {
        if (!active) return;
        setQrPngUrl(dataUrl);
        setQrSvg(svgString);
      })
      .catch(() => {
        // Silently ignore QR generation errors on SSR
      });

    return () => {
      active = false;
    };
  }, [targetUrl]);

  useEffect(() => {
    return () => {
      if (audioReadyUrl && audioReadyUrl.startsWith("blob:")) {
        URL.revokeObjectURL(audioReadyUrl);
      }
    };
  }, [audioReadyUrl]);

  const handleDownloadPng = () => {
    if (!qrPngUrl) return;
    const a = document.createElement("a");
    a.href = qrPngUrl;
    a.download = `qr-plaza-${fileBase}.png`;
    a.click();
  };

  const handleDownloadSvg = () => {
    if (!qrSvg) return;
    const blob = new Blob([qrSvg], { type: "image/svg+xml;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `qr-plaza-${fileBase}.svg`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleDownloadScript = () => {
    const mentionsText =
      story.literaryMentions && story.literaryMentions.length > 0
        ? `\n\nFIGURAS LITERARIAS Y LUGARES ALUDIDOS EN HUECHURABA:\n` +
          story.literaryMentions
            .map(
              (m, idx) =>
                `${idx + 1}. "${m.excerpt}" (${m.literaryFigure}) -> ${m.placeName} [${m.sector}]\n   Nota: ${m.curatorialNote}`
            )
            .join("\n")
        : "";

    const content = [
      `HUELLA ANDANTE — FICHA PARA PLAZA CÍVICA Y ESTACIÓN PATRIMONIAL`,
      `================================================================`,
      `Código de archivo: ${story.accessionCode}`,
      `Título: ${story.title}`,
      `Autor/a: ${story.author} (${story.authorRole})`,
      `Lugar / Emplazamiento: ${story.locationName} · Sector ${story.sector}`,
      `Época: ${story.timePeriod}`,
      `Enlace directo QR: ${targetUrl}`,
      ``,
      `CITA DESTACADA:`,
      `${story.pullQuote}`,
      ``,
      `RESEÑA:`,
      `${story.summary}`,
      ``,
      `TEXTO DE LECTURA Y AUDIOGUÍA:`,
      `${story.baseText}`,
      mentionsText,
    ].join("\n");

    const blob = new Blob([content], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `ficha-lectura-${fileBase}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleDownloadPrintablePlaque = () => {
    if (!qrSvg) return;
    const mentionsHtml =
      story.literaryMentions && story.literaryMentions.length > 0
        ? `<div class="mentions">
            <h3>Lugares de Huechuraba aludidos en la obra</h3>
            <ul>
              ${story.literaryMentions
                .map(
                  (m) =>
                    `<li><strong>${escapeHtml(m.placeName)}</strong> (${escapeHtml(
                      m.literaryFigure
                    )}): “${escapeHtml(m.excerpt)}”</li>`
                )
                .join("")}
            </ul>
          </div>`
        : "";

    const html = `<!doctype html>
<html lang="es">
<head>
  <meta charset="utf-8" />
  <title>Placa Patrimonial — ${escapeHtml(story.title)}</title>
  <style>
    @page { size: A4; margin: 18mm; }
    body { font-family: "Plus Jakarta Sans", Arial, sans-serif; color: #101D35; background: #F7F9FC; margin: 0; padding: 24px; }
    .plaque { max-width: 760px; margin: 0 auto; background: #FFFFFF; border: 2px solid #101D35; border-radius: 12px; padding: 32px; }
    .top { display: flex; justify-content: space-between; align-items: center; border-bottom: 1px solid #D8E2EB; padding-bottom: 14px; font-size: 12px; letter-spacing: 0.08em; text-transform: uppercase; color: #945D00; font-weight: 700; }
    .grid { display: grid; grid-template-columns: 1fr 220px; gap: 28px; align-items: start; margin-top: 22px; }
    h1 { font-family: Georgia, serif; font-size: 28px; line-height: 1.2; margin: 0 0 8px 0; color: #101D35; }
    .author { font-size: 14px; font-weight: 600; color: #0050EE; margin: 0 0 14px 0; }
    .quote { font-family: Georgia, serif; font-style: italic; font-size: 17px; line-height: 1.5; border-top: 1px solid #D8E2EB; border-bottom: 1px solid #D8E2EB; padding: 14px 0; margin: 16px 0; }
    .summary { font-size: 14px; line-height: 1.65; color: #4A5872; }
    .qr-box { border: 1px solid #D8E2EB; border-radius: 10px; padding: 14px; text-align: center; background: #F7F9FC; }
    .qr-box svg { width: 180px; height: 180px; display: block; margin: 0 auto; }
    .qr-caption { font-size: 11px; line-height: 1.45; color: #101D35; margin-top: 10px; font-weight: 600; }
    .qr-url { font-size: 10px; color: #4A5872; word-break: break-all; margin-top: 6px; }
    .mentions { margin-top: 20px; background: #EDF2F8; border-radius: 8px; padding: 14px 18px; }
    .mentions h3 { margin: 0 0 8px 0; font-size: 12px; text-transform: uppercase; letter-spacing: 0.06em; color: #101D35; }
    .mentions ul { margin: 0; padding-left: 18px; font-size: 12px; line-height: 1.6; color: #101D35; }
    .footer { margin-top: 24px; border-top: 1px solid #D8E2EB; padding-top: 12px; display: flex; justify-content: space-between; font-size: 11px; color: #4A5872; }
    .print-btn { display: inline-block; margin-bottom: 16px; background: #0050EE; color: #FFFFFF; border: none; border-radius: 6px; padding: 10px 16px; font-size: 13px; font-weight: 600; cursor: pointer; }
    @media print { .no-print { display: none; } body { background: #FFFFFF; padding: 0; } }
  </style>
</head>
<body>
  <div style="max-width:760px;margin:0 auto;" class="no-print">
    <button class="print-btn" onclick="window.print()">Imprimir o guardar como PDF para plaza</button>
  </div>
  <article class="plaque">
    <div class="top">
      <span>Huella Andante · Patrimonio Literario de Huechuraba</span>
      <span>${escapeHtml(story.accessionCode)} · ${escapeHtml(story.sector)}</span>
    </div>
    <div class="grid">
      <div>
        <h1>${escapeHtml(story.title)}</h1>
        <p class="author">${escapeHtml(story.author)} · ${escapeHtml(story.locationName)}</p>
        <blockquote class="quote">${escapeHtml(story.pullQuote)}</blockquote>
        <p class="summary">${escapeHtml(story.summary)}</p>
        ${mentionsHtml}
      </div>
      <div class="qr-box">
        ${qrSvg}
        <p class="qr-caption">Escanea este código QR para escuchar la audioguía, leer el relato completo y conversar con ${escapeHtml(
          story.characterName
        )}</p>
        <p class="qr-url">${escapeHtml(targetUrl)}</p>
      </div>
    </div>
    <div class="footer">
      <span>Estación cultural: ${escapeHtml(story.locationName)}</span>
      <span>Coordenadas: ${story.latitude.toFixed(4)}, ${story.longitude.toFixed(4)}</span>
    </div>
  </article>
</body>
</html>`;

    const blob = new Blob([html], { type: "text/html;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `ficha-plaza-${fileBase}.html`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleDownloadPlazaAudio = async () => {
    if (audioReadyUrl) {
      const a = document.createElement("a");
      a.href = audioReadyUrl;
      a.download = `audio-plaza-${fileBase}.wav`;
      a.click();
      return;
    }

    setAudioLoading(true);
    setAudioError(null);
    try {
      const res = await fetch("/api/tts-character", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          text: `${story.title}, por ${story.author}. ${story.summary}. ${story.baseText}`.slice(0, 900),
          characterName: story.characterName || "Narrador patrimonial de Huechuraba",
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "No se pudo generar el archivo de audio WAV.");
      }

      const mime = data.mimeType || "audio/wav";
      const binary = atob(data.audioBase64);
      const bytes = new Uint8Array(binary.length);
      for (let i = 0; i < binary.length; i++) {
        bytes[i] = binary.charCodeAt(i);
      }
      const blob = new Blob([bytes], { type: mime });
      const url = URL.createObjectURL(blob);
      setAudioReadyUrl(url);

      const a = document.createElement("a");
      a.href = url;
      a.download = `audio-plaza-${fileBase}.wav`;
      a.click();
    } catch (err) {
      setAudioError(
        err instanceof Error
          ? err.message
          : "No fue posible sintetizar el audio WAV en este momento."
      );
    } finally {
      setAudioLoading(false);
    }
  };

  const handleCopyUrl = async () => {
    try {
      await navigator.clipboard.writeText(targetUrl);
      setCopiedUrl(true);
      setTimeout(() => setCopiedUrl(false), 2000);
    } catch {
      // Fallback ignored if clipboard blocked
    }
  };

  return (
    <div className="rounded-lg border border-[#D8E2EB] bg-white p-5">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="font-mono-tabular text-[11px] font-semibold uppercase tracking-widest text-[#945D00]">
            Señalética para Plazas Cívicas
          </p>
          <h3 className="mt-1 font-display text-lg font-semibold text-[#101D35]">
            Kit QR y material descargable
          </h3>
        </div>
        <QrCodeIcon className="h-5 w-5 shrink-0 text-[#0050EE]" />
      </div>

      <p className="mt-2 text-xs leading-relaxed text-[#4A5872]">
        Descarga el código QR listo para instalar en totems o placas de plazas y bibliotecas de Huechuraba, junto con su ficha imprimible, audio WAV y guion sin conexión.
      </p>

      <div
        className={`mt-4 grid gap-4 rounded-lg border border-[#D8E2EB] bg-[#F7F9FC] p-4 ${
          compact ? "grid-cols-1" : "sm:grid-cols-[160px_1fr]"
        } items-center`}
      >
        <div className="mx-auto flex flex-col items-center rounded-md border border-[#D8E2EB] bg-white p-3">
          {qrPngUrl ? (
            <img
              src={qrPngUrl}
              alt={`Código QR patrimonial para ${story.title}`}
              className={compact ? "h-36 w-36" : "h-36 w-36"}
            />
          ) : (
            <div className="flex h-36 w-36 items-center justify-center text-xs text-[#4A5872]">
              Generando QR...
            </div>
          )}
          <span className="mt-2 font-mono-tabular text-[10px] font-semibold text-[#945D00]">
            {story.accessionCode} · {story.sector}
          </span>
        </div>

        <div className="min-w-0 space-y-2">
          <p className="text-xs font-semibold text-[#101D35]">{story.title}</p>
          <p className="flex items-center gap-1.5 text-xs text-[#4A5872]">
            <MapPin className="h-3.5 w-3.5 shrink-0 text-[#0050EE]" />
            <span className="truncate">{story.locationName}</span>
          </p>
          <div className="flex items-center gap-1.5 rounded border border-[#D8E2EB] bg-white px-2.5 py-1.5">
            <span className="truncate font-mono-tabular text-[11px] text-[#4A5872]">
              {targetUrl}
            </span>
            <button
              type="button"
              onClick={handleCopyUrl}
              title="Copiar enlace de plaza"
              className="ml-auto inline-flex shrink-0 items-center gap-1 text-[11px] font-semibold text-[#0050EE] hover:underline"
            >
              {copiedUrl ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
              {copiedUrl ? "Copiado" : "Copiar"}
            </button>
          </div>

          <div className="flex flex-wrap gap-2 pt-1">
            <button
              type="button"
              onClick={handleDownloadPng}
              disabled={!qrPngUrl}
              className="inline-flex items-center gap-1.5 rounded-md bg-[#0050EE] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#1E3C86] disabled:opacity-50"
            >
              <Download className="h-3.5 w-3.5" />
              QR (PNG)
            </button>
            <button
              type="button"
              onClick={handleDownloadSvg}
              disabled={!qrSvg}
              className="inline-flex items-center gap-1.5 rounded-md border border-[#D8E2EB] bg-white px-3 py-1.5 text-xs font-semibold text-[#101D35] hover:bg-[#EDF2F8] disabled:opacity-50"
            >
              <Download className="h-3.5 w-3.5" />
              QR (SVG)
            </button>
            <button
              type="button"
              onClick={handleDownloadPrintablePlaque}
              disabled={!qrSvg}
              className="inline-flex items-center gap-1.5 rounded-md border border-[#945D00]/40 bg-[#FFFBEB] px-3 py-1.5 text-xs font-semibold text-[#945D00] hover:bg-[#FEF3C7] disabled:opacity-50"
            >
              <FileText className="h-3.5 w-3.5" />
              Ficha imprimible (HTML)
            </button>
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={handleDownloadPlazaAudio}
              disabled={audioLoading}
              className="inline-flex items-center gap-1.5 rounded-md border border-[#D8E2EB] bg-white px-3 py-1.5 text-xs font-semibold text-[#101D35] hover:bg-[#EDF2F8] disabled:opacity-50"
            >
              {audioLoading ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin text-[#0050EE]" />
              ) : (
                <Volume2 className="h-3.5 w-3.5 text-[#0050EE]" />
              )}
              {audioLoading
                ? "Generando audio..."
                : audioReadyUrl
                ? "Descargar Audio (.wav)"
                : "Generar y bajar Audio (.wav)"}
            </button>
            <button
              type="button"
              onClick={handleDownloadScript}
              className="inline-flex items-center gap-1.5 rounded-md border border-[#D8E2EB] bg-white px-3 py-1.5 text-xs font-medium text-[#4A5872] hover:text-[#101D35]"
            >
              <Download className="h-3.5 w-3.5" />
              Guion y citas (.txt)
            </button>
            <Link
              to={`/story/${story.id}?plaza=1`}
              className="inline-flex items-center gap-1 rounded-md px-2 py-1.5 text-xs font-semibold text-[#0050EE] hover:underline"
            >
              <ExternalLink className="h-3.5 w-3.5" />
              Vista móvil QR
            </Link>
          </div>
        </div>
      </div>

      {audioError && (
        <p role="alert" className="mt-3 rounded-md border border-amber-300 bg-amber-50 px-3 py-2 text-xs text-amber-900">
          {audioError} Puedes descargar de inmediato el guion completo (.txt) y la ficha HTML con QR, o activar la lectura por voz del navegador en la página de la obra.
        </p>
      )}
    </div>
  );
}
