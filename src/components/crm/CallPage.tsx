"use client";

import { useEffect, useRef, useState, useCallback } from "react";
import { Device, Call } from "@twilio/voice-sdk";
import {
  Phone,
  PhoneOff,
  Mic,
  MicOff,
  Volume2,
  VolumeX,
  X,
  Clock,
  FileText,
  ExternalLink,
  Loader2,
  GripHorizontal,
} from "lucide-react";

const OpusCodec = "opus" as Call.Codec;
const PcmuCodec = "pcmu" as Call.Codec;

type CallStatus =
  | "idle"
  | "connecting"
  | "ringing"
  | "in-call"
  | "ending"
  | "ended"
  | "error";

interface CallPageProps {
  contactName: string;
  contactPhone: string;
  onClose: () => void;
  onCallLogged?: (entry: CallLogEntry) => void;
}

export interface CallLogEntry {
  duration: number;
  outcome: "answered" | "missed" | "voicemail";
  notes: string;
  recordingUrl?: string;
  transcriptUrl?: string;
  startedAt: Date;
}

function formatDuration(seconds: number) {
  const m = Math.floor(seconds / 60).toString().padStart(2, "0");
  const s = (seconds % 60).toString().padStart(2, "0");
  return `${m}:${s}`;
}

export default function CallPage({
  contactName,
  contactPhone,
  onClose,
  onCallLogged,
}: CallPageProps) {
  const deviceRef = useRef<Device | null>(null);
  const callRef = useRef<Call | null>(null);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const callingRef = useRef(false);
  const mountedRef = useRef(true);

  // ── Drag ──────────────────────────────────────────────────────────────────
  const dragOffset = useRef({ x: 0, y: 0 });
  const dragging = useRef(false);
  const [pos, setPos] = useState(() => ({
    x: Math.max(0, window.innerWidth - 400),
    y: 24,
  }));

  const onDragStart = useCallback((e: React.MouseEvent) => {
    dragging.current = true;
    dragOffset.current = {
      x: e.clientX - pos.x,
      y: e.clientY - pos.y,
    };
    e.preventDefault();
  }, [pos.x, pos.y]);

  useEffect(() => {
    function onMove(e: MouseEvent) {
      if (!dragging.current) return;
      setPos({
        x: Math.max(0, Math.min(e.clientX - dragOffset.current.x, window.innerWidth - 360)),
        y: Math.max(0, Math.min(e.clientY - dragOffset.current.y, window.innerHeight - 80)),
      });
    }
    function onUp() { dragging.current = false; }
    window.addEventListener("mousemove", onMove);
    window.addEventListener("mouseup", onUp);
    return () => {
      window.removeEventListener("mousemove", onMove);
      window.removeEventListener("mouseup", onUp);
    };
  }, []);

  // ── Call state ────────────────────────────────────────────────────────────
  const [status, setStatus] = useState<CallStatus>("idle");
  const [muted, setMuted] = useState(false);
  const [speakerOff, setSpeakerOff] = useState(false);
  const [elapsed, setElapsed] = useState(0);
  const [notes, setNotes] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [recordingUrl, setRecordingUrl] = useState<string | null>(null);

  useEffect(() => {
    mountedRef.current = true;
    const phone = contactPhone;
    let device: Device;

    async function setup() {
      try {
        const res = await fetch("/api/twilio/token", { method: "POST" });
        const data = await res.json();
        if (data.error) throw new Error(data.error);
        if (!mountedRef.current) return;

        device = new Device(data.token, {
          logLevel: 1,
          codecPreferences: [OpusCodec, PcmuCodec],
        });
        deviceRef.current = device;

        device.on("error", (err: { message: string }) => {
          if (!mountedRef.current) return;
          setError(err.message);
          setStatus("error");
        });

        device.on("registered", async () => {
          if (!mountedRef.current || callingRef.current) return;
          callingRef.current = true;
          if (!mountedRef.current) return;
          setStatus("connecting");

          try {
            const call = await device.connect({ params: { PhoneTo: phone } });
            if (!mountedRef.current) { call.disconnect(); return; }
            callRef.current = call;

            call.on("ringing", () => { if (mountedRef.current) setStatus("ringing"); });
            call.on("accept", () => {
              if (!mountedRef.current) return;
              setStatus("in-call");
              setElapsed(0);
              timerRef.current = setInterval(() => setElapsed((e) => e + 1), 1000);
            });
            call.on("disconnect", () => {
              if (timerRef.current) clearInterval(timerRef.current);
              if (mountedRef.current) setStatus("ended");
            });
            call.on("cancel", () => {
              if (timerRef.current) clearInterval(timerRef.current);
              if (mountedRef.current) setStatus("ended");
            });
            call.on("error", (err: { code?: number; message: string }) => {
              if (timerRef.current) clearInterval(timerRef.current);
              if (!mountedRef.current) return;
              if (err.code === 31000 || err.code === 31005) {
                setStatus("ended");
              } else {
                setError(`${err.message} (${err.code})`);
                setStatus("error");
              }
            });
          } catch (err: unknown) {
            if (mountedRef.current) {
              setError(err instanceof Error ? err.message : "Call failed");
              setStatus("error");
            }
          }
        });

        await device.register();
      } catch (err: unknown) {
        if (mountedRef.current) {
          setError(err instanceof Error ? err.message : "Failed to initialize");
          setStatus("error");
        }
      }
    }

    setup();

    return () => {
      mountedRef.current = false;
      callingRef.current = false;
      if (timerRef.current) clearInterval(timerRef.current);
      try { callRef.current?.disconnect(); } catch (_) {}
      try { device?.destroy(); } catch (_) {}
      callRef.current = null;
      deviceRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function hangUp() {
    setStatus("ending");
    try { callRef.current?.disconnect(); } catch (_) {}
  }

  function toggleMute() {
    if (!callRef.current) return;
    const next = !muted;
    callRef.current.mute(next);
    setMuted(next);
  }

  function handleLogCall(outcome: CallLogEntry["outcome"]) {
    onCallLogged?.({
      duration: elapsed,
      outcome,
      notes,
      recordingUrl: recordingUrl ?? undefined,
      startedAt: new Date(Date.now() - elapsed * 1000),
    });
    onClose();
  }

  const statusLabel: Record<CallStatus, string> = {
    idle: "Initializing...",
    connecting: "Connecting...",
    ringing: "Ringing...",
    "in-call": "Connected",
    ending: "Ending call...",
    ended: "Call ended",
    error: "Unable to connect",
  };

  const statusColor: Record<CallStatus, string> = {
    idle: "text-[#9E9E9E]",
    connecting: "text-[#FFB300]",
    ringing: "text-[#FFB300]",
    "in-call": "text-[#388E3C]",
    ending: "text-[#9E9E9E]",
    ended: "text-[#9E9E9E]",
    error: "text-[#D32F2F]",
  };

  const inCall = status === "in-call";
  const showPostCall = status === "ended" || status === "error";
  const showControls = !showPostCall;

  return (
    <div
      style={{ left: pos.x, top: pos.y }}
      className="fixed z-50 w-[340px] bg-[#161B22] rounded-2xl border border-white/[0.10] shadow-2xl shadow-black/60 overflow-hidden"
    >
      {/* Drag handle */}
      <div
        onMouseDown={onDragStart}
        className="flex items-center justify-center py-2 cursor-grab active:cursor-grabbing bg-white/[0.03] border-b border-white/[0.06] hover:bg-white/[0.06] transition-colors"
        title="Drag to move"
      >
        <GripHorizontal className="w-4 h-4 text-[#424242]" />
      </div>

      {/* Header */}
      <div className="relative px-5 pt-4 pb-4 text-center border-b border-white/[0.06]">
        <button
          onClick={() => {
            try { callRef.current?.disconnect(); } catch (_) {}
            onClose();
          }}
          className="absolute top-3 right-3 p-1.5 rounded-lg text-[#616161] hover:text-white hover:bg-white/[0.08] transition-all"
        >
          <X className="w-4 h-4" />
        </button>

        <div className="w-14 h-14 rounded-full bg-gradient-to-br from-[#2E7D32] to-[#1B5E20] flex items-center justify-center mx-auto mb-2.5 shadow-lg shadow-[#2E7D32]/30">
          <span className="text-white font-bold text-lg">
            {contactName.split(" ").map((n) => n[0]).join("").slice(0, 2).toUpperCase()}
          </span>
        </div>

        <h2 className="text-white font-semibold text-base mb-0.5">{contactName}</h2>
        <p className="text-[#9E9E9E] text-xs font-mono">{contactPhone}</p>

        <div className="mt-2 flex items-center justify-center gap-1.5">
          {(status === "idle" || status === "connecting" || status === "ringing") && (
            <Loader2 className="w-3 h-3 text-[#FFB300] animate-spin" />
          )}
          {inCall && <span className="w-1.5 h-1.5 rounded-full bg-[#388E3C] animate-pulse" />}
          <span className={`text-xs font-medium ${statusColor[status]}`}>
            {statusLabel[status]}
          </span>
          {inCall && (
            <span className="text-[#388E3C] font-mono text-xs">
              · {formatDuration(elapsed)}
            </span>
          )}
        </div>

        {error && status === "error" && (
          <p className="mt-1.5 text-[#D32F2F] text-xs bg-[#D32F2F]/10 rounded-lg px-2 py-1">
            {error}
          </p>
        )}
      </div>

      {/* In-call / pre-call controls */}
      {showControls && (
        <div className="px-5 py-4">
          <div className="flex items-center justify-center gap-3 mb-4">
            <button
              onClick={toggleMute}
              disabled={!inCall}
              className={`w-12 h-12 rounded-full flex items-center justify-center transition-all ${
                muted
                  ? "bg-[#D32F2F]/20 text-[#D32F2F] border border-[#D32F2F]/30"
                  : "bg-white/[0.08] text-white border border-white/[0.1] hover:bg-white/[0.15]"
              } disabled:opacity-30 disabled:cursor-not-allowed`}
            >
              {muted ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
            </button>

            <button
              onClick={hangUp}
              disabled={status === "ending"}
              className="w-14 h-14 rounded-full bg-[#D32F2F] hover:bg-[#B71C1C] flex items-center justify-center transition-all shadow-lg shadow-[#D32F2F]/30 disabled:opacity-50"
            >
              <PhoneOff className="w-5 h-5 text-white" />
            </button>

            <button
              onClick={() => setSpeakerOff((v) => !v)}
              disabled={!inCall}
              className={`w-12 h-12 rounded-full flex items-center justify-center transition-all ${
                speakerOff
                  ? "bg-[#D32F2F]/20 text-[#D32F2F] border border-[#D32F2F]/30"
                  : "bg-white/[0.08] text-white border border-white/[0.1] hover:bg-white/[0.15]"
              } disabled:opacity-30 disabled:cursor-not-allowed`}
            >
              {speakerOff ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
            </button>
          </div>

          {inCall && (
            <textarea
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Type notes during the call..."
              rows={2}
              className="w-full bg-white/[0.05] border border-white/[0.08] rounded-xl px-3 py-2 text-white text-xs placeholder:text-[#424242] resize-none focus:outline-none focus:border-[#2E7D32]/50 focus:ring-1 focus:ring-[#2E7D32]/30 transition-all"
            />
          )}
        </div>
      )}

      {/* Post-call */}
      {showPostCall && (
        <div className="px-5 py-4">
          <div className="flex items-center gap-1.5 mb-3">
            <Clock className="w-3.5 h-3.5 text-[#9E9E9E]" />
            <span className="text-[#9E9E9E] text-xs">
              Duration: <span className="text-white font-mono">{formatDuration(elapsed)}</span>
            </span>
          </div>

          <textarea
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Add notes about this call..."
            rows={2}
            className="w-full mb-3 bg-white/[0.05] border border-white/[0.08] rounded-xl px-3 py-2 text-white text-xs placeholder:text-[#424242] resize-none focus:outline-none focus:border-[#2E7D32]/50 focus:ring-1 focus:ring-[#2E7D32]/30 transition-all"
          />

          {recordingUrl && (
            <div className="mb-3 flex items-center gap-2 px-3 py-2 bg-[#2E7D32]/10 border border-[#2E7D32]/20 rounded-xl">
              <FileText className="w-3.5 h-3.5 text-[#2E7D32] shrink-0" />
              <span className="text-[#9E9E9E] text-xs flex-1">Recording ready</span>
              <a
                href={recordingUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="text-[#2E7D32] text-xs font-medium flex items-center gap-1 hover:underline"
              >
                Open <ExternalLink className="w-3 h-3" />
              </a>
            </div>
          )}

          <p className="text-[#616161] text-xs mb-2">Log outcome</p>
          <div className="grid grid-cols-3 gap-1.5">
            <button
              onClick={() => handleLogCall("answered")}
              className="flex flex-col items-center gap-1 px-2 py-2.5 rounded-xl bg-[#388E3C]/15 border border-[#388E3C]/25 text-[#388E3C] hover:bg-[#388E3C]/25 transition-all text-xs font-medium"
            >
              <Phone className="w-3.5 h-3.5" />
              Answered
            </button>
            <button
              onClick={() => handleLogCall("missed")}
              className="flex flex-col items-center gap-1 px-2 py-2.5 rounded-xl bg-[#D32F2F]/10 border border-[#D32F2F]/20 text-[#D32F2F] hover:bg-[#D32F2F]/20 transition-all text-xs font-medium"
            >
              <PhoneOff className="w-3.5 h-3.5" />
              Missed
            </button>
            <button
              onClick={() => handleLogCall("voicemail")}
              className="flex flex-col items-center gap-1 px-2 py-2.5 rounded-xl bg-white/[0.05] border border-white/[0.1] text-[#9E9E9E] hover:bg-white/[0.1] hover:text-white transition-all text-xs font-medium"
            >
              <Volume2 className="w-3.5 h-3.5" />
              Voicemail
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
