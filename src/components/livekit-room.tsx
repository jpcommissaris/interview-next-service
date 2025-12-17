// This is the client rendered livekit room.
// The live kit room setup is neatly wrapped in the "useLiveKitRoom"

"use client";

import {
  Participant,
  RemoteParticipant,
  Room,
  RoomEvent,
  Track,
  RemoteTrackPublication,
  createLocalAudioTrack,
} from "livekit-client";
import {
  ElementType,
  useCallback,
  useEffect,
  useRef,
  useState,
  memo,
} from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Bot,
  Mic,
  MicOff,
  PhoneOff,
  Timer as TimerIcon,
  Waves,
} from "lucide-react";
import { cn } from "@/lib/utils";

type ConnectionStatus = "idle" | "connecting" | "connected" | "error";

type SpeakingCardProps = {
  label: string;
  icon: ElementType;
  speaking: boolean;
  connected: boolean;
  helper?: string;
  badge?: string;
};

const statusCopy: Record<
  ConnectionStatus,
  { label: string; className: string; dotClass: string }
> = {
  idle: {
    label: "Not connected",
    className: "border-slate-200 bg-slate-50 text-slate-700",
    dotClass: "bg-slate-400",
  },
  connecting: {
    label: "Connecting",
    className: "border-blue-200 bg-blue-50 text-blue-700",
    dotClass: "bg-blue-500",
  },
  connected: {
    label: "Live",
    className: "border-emerald-200 bg-emerald-50 text-emerald-700",
    dotClass: "bg-emerald-500",
  },
  error: {
    label: "Connection error",
    className: "border-rose-200 bg-rose-50 text-rose-700",
    dotClass: "bg-rose-500",
  },
};

function ConnectionBadge({ status }: { status: ConnectionStatus }) {
  const copy = statusCopy[status];

  return (
    <div
      className={cn(
        "inline-flex items-center gap-2 rounded-full border px-3 py-1 text-xs font-semibold",
        copy.className
      )}
    >
      <span className={cn("h-2.5 w-2.5 rounded-full", copy.dotClass)} />
      <span>{copy.label}</span>
    </div>
  );
}

function SpeakingCard({
  label,
  icon: Icon,
  speaking,
  connected,
  helper,
  badge,
}: SpeakingCardProps) {
  return (
    <div
      className={cn(
        "rounded-xl border bg-white/80 p-4 shadow-sm transition-colors",
        speaking
          ? "border-emerald-200 shadow-[0_14px_35px_rgba(16,185,129,0.15)]"
          : "border-slate-100"
      )}
    >
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div
            className={cn(
              "flex h-10 w-10 items-center justify-center rounded-full border text-sm",
              speaking
                ? "border-emerald-200 bg-emerald-50 text-emerald-600"
                : "border-slate-200 bg-slate-50 text-slate-500"
            )}
          >
            <Icon className="h-5 w-5" />
          </div>
          <div>
            <div className="text-sm font-semibold text-slate-900">{label}</div>
            {helper ? (
              <div className="text-xs text-slate-500">{helper}</div>
            ) : null}
          </div>
        </div>
        <div
          className={cn(
            "h-3 w-3 rounded-full",
            speaking
              ? "bg-emerald-500 shadow-[0_0_0_6px_rgba(16,185,129,0.18)]"
              : connected
              ? "bg-slate-300"
              : "bg-slate-200"
          )}
        />
      </div>
      {badge ? (
        <div className="mt-3 inline-flex items-center gap-2 text-xs font-medium text-slate-600">
          <Badge variant="secondary" className="gap-1 border border-slate-200">
            <Waves className="h-3 w-3" />
            {badge}
          </Badge>
        </div>
      ) : null}
    </div>
  );
}

function DurationBadge({ connectedAt }: { connectedAt: number | null }) {
  const [seconds, setSeconds] = useState(0);

  useEffect(() => {
    if (!connectedAt) {
      setSeconds(0);
      return;
    }

    const tick = () => {
      setSeconds(Math.floor((Date.now() - connectedAt) / 1000));
    };

    tick();
    const timer = window.setInterval(tick, 1000);
    return () => window.clearInterval(timer);
  }, [connectedAt]);

  const formatted = formatDuration(seconds);
  return (
    <Badge
      variant="secondary"
      className="inline-flex items-center gap-2 rounded-full bg-white px-3 py-1 text-xs font-semibold shadow-sm"
    >
      <TimerIcon className="h-3.5 w-3.5 text-slate-500" />
      <span className="tabular-nums text-slate-700">{formatted}</span>
    </Badge>
  );
}

function formatDuration(totalSeconds: number) {
  const safeSeconds = Math.max(0, totalSeconds);
  const hours = Math.floor(safeSeconds / 3600);
  const minutes = Math.floor((safeSeconds % 3600) / 60);
  const seconds = safeSeconds % 60;

  if (hours > 0) {
    return (
      hours.toString().padStart(2, "0") +
      ":" +
      minutes.toString().padStart(2, "0") +
      ":" +
      seconds.toString().padStart(2, "0")
    );
  }

  return (
    minutes.toString().padStart(2, "0") +
    ":" +
    seconds.toString().padStart(2, "0")
  );
}

const LocalSpeakingCard = memo(function LocalSpeakingCard({
  room,
  micConnected,
}: {
  room: Room;
  micConnected: boolean;
}) {
  const [isSpeaking, setIsSpeaking] = useState(false);

  useEffect(() => {
    setIsSpeaking(false);
    if (!room) return;

    const handleActiveSpeakers = (speakers: Participant[]) => {
      setIsSpeaking(speakers.some((p) => p.isLocal));
    };

    const handleDisconnected = () => setIsSpeaking(false);

    room.on(RoomEvent.ActiveSpeakersChanged, handleActiveSpeakers);
    room.on(RoomEvent.Disconnected, handleDisconnected);

    return () => {
      room.off(RoomEvent.ActiveSpeakersChanged, handleActiveSpeakers);
      room.off(RoomEvent.Disconnected, handleDisconnected);
    };
  }, [room]);

  useEffect(() => {
    if (!micConnected) setIsSpeaking(false);
  }, [micConnected]);

  return (
    <SpeakingCard
      label="You"
      icon={micConnected ? Mic : MicOff}
      speaking={isSpeaking}
      connected={micConnected}
      helper={micConnected ? undefined : "Allow mic access to start."}
      badge={micConnected ? (isSpeaking ? "Speaking" : "Idle") : undefined}
    />
  );
});

const AgentSpeakingCard = memo(function AgentSpeakingCard({
  room,
}: {
  room: Room;
}) {
  const [agentConnected, setAgentConnected] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const agentRef = useRef<Participant | null>(null);

  useEffect(() => {
    setIsSpeaking(false);
    setAgentConnected(false);
    agentRef.current = null;

    if (!room) return;

    const setAgent = (participant: Participant | null) => {
      agentRef.current = participant;
      setAgentConnected(Boolean(participant));
      setIsSpeaking(false);
    };

    const seedAgent = () => {
      const first = room.remoteParticipants.values().next().value ?? null;
      setAgent(first);
    };

    const handleActiveSpeakers = (speakers: Participant[]) => {
      const agent = agentRef.current;
      if (!agent) {
        setIsSpeaking(false);
        return;
      }
      setIsSpeaking(speakers.some((p) => p.sid === agent.sid));
    };

    const handleParticipantConnected = (participant: RemoteParticipant) => {
      if (!agentRef.current) setAgent(participant);
    };

    const handleParticipantDisconnected = (participant: RemoteParticipant) => {
      if (agentRef.current?.sid === participant.sid) {
        setAgent(null);
      }
    };

    const handleRoomDisconnected = () => {
      setAgent(null);
    };

    seedAgent();
    room.on(RoomEvent.ActiveSpeakersChanged, handleActiveSpeakers);
    room.on(RoomEvent.ParticipantConnected, handleParticipantConnected);
    room.on(RoomEvent.ParticipantDisconnected, handleParticipantDisconnected);
    room.on(RoomEvent.Disconnected, handleRoomDisconnected);

    return () => {
      room.off(RoomEvent.ActiveSpeakersChanged, handleActiveSpeakers);
      room.off(RoomEvent.ParticipantConnected, handleParticipantConnected);
      room.off(
        RoomEvent.ParticipantDisconnected,
        handleParticipantDisconnected
      );
      room.off(RoomEvent.Disconnected, handleRoomDisconnected);
    };
  }, [room]);

  return (
    <SpeakingCard
      label="Agent"
      icon={Bot}
      speaking={isSpeaking}
      connected={agentConnected}
      helper={
        agentConnected
          ? isSpeaking
            ? "Responding now."
            : "Listening for your answer."
          : "Waiting for agent to join."
      }
      badge={agentConnected ? (isSpeaking ? "Speaking" : "Idle") : "Offline"}
    />
  );
});

function useLiveKitRoom() {
  const audioElRef = useRef<HTMLAudioElement | null>(null);
  const [status, setStatus] = useState<ConnectionStatus>("idle");
  const [room] = useState<Room>(() => new Room());
  const [micConnected, setMicConnected] = useState(false);
  const [connectedAt, setConnectedAt] = useState<number | null>(null);

  const resetUiState = useCallback(() => {
    setMicConnected(false);
    setConnectedAt(null);
  }, []);

  useEffect(() => {
    let cancelled = false;

    async function connect() {
      try {
        setStatus("connecting");

        const res = await fetch("/api/token", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            room: "demo-room",
            identity: "user-123",
            name: "Julian",
          }),
        });

        if (!res.ok) throw new Error(await res.text());
        const { token } = await res.json();

        room.on(RoomEvent.Connected, () => {
          if (cancelled) return;
          setStatus("connected");
          setConnectedAt(Date.now());
        });

        room.on(RoomEvent.Disconnected, () => {
          if (cancelled) return;
          setStatus("idle");
          resetUiState();
        });

        room.on(RoomEvent.LocalTrackPublished, () => {
          if (!cancelled) setMicConnected(true);
        });

        room.on(RoomEvent.LocalTrackUnpublished, () => {
          if (!cancelled) setMicConnected(false);
        });

        room.on(
          RoomEvent.TrackSubscribed,
          (
            track: Track,
            _publication: RemoteTrackPublication,
            participant: RemoteParticipant
          ) => {
            if (
              track.kind === Track.Kind.Audio &&
              audioElRef.current &&
              !participant.isLocal
            ) {
              track.attach(audioElRef.current);
            }
          }
        );

        room.on(RoomEvent.TrackUnsubscribed, (track: Track) => {
          if (track.kind === Track.Kind.Audio && audioElRef.current) {
            track.detach(audioElRef.current);
          }
        });

        await room.connect(process.env.NEXT_PUBLIC_LIVEKIT_URL!, token);
        const micTrack = await createLocalAudioTrack();
        await room.localParticipant.publishTrack(micTrack);
        if (!cancelled) setMicConnected(true);
      } catch (e) {
        console.error(e);
        if (!cancelled) {
          resetUiState();
          setStatus("error");
        }
      }
    }

    connect();

    return () => {
      cancelled = true;
      room.disconnect();
    };
  }, [audioElRef, resetUiState, room]);

  const endCall = useCallback(() => {
    room.disconnect();
    setStatus("idle");
    resetUiState();
  }, [resetUiState, room]);

  return {
    status,
    micConnected,
    connectedAt,
    endCall,
    audioElRef,
    room,
  };
}

export function LiveKitRoom() {
  const { status, micConnected, connectedAt, endCall, room, audioElRef } =
    useLiveKitRoom();

  return (
    <div className="rounded-2xl border border-slate-200 bg-white/80 shadow-sm backdrop-blur">
      <div className="space-y-4 p-6">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-3">
            <ConnectionBadge status={status} />
            <div className="text-xs text-slate-500">
              {micConnected ? "Mic connected" : "Waiting for microphone"}
            </div>
          </div>
          <DurationBadge connectedAt={connectedAt} />
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <LocalSpeakingCard room={room} micConnected={micConnected} />
          <AgentSpeakingCard room={room} />
        </div>

        <div className="flex justify-end">
          <Button
            type="button"
            variant="destructive"
            onClick={endCall}
            className="inline-flex items-center gap-2"
          >
            <PhoneOff className="h-4 w-4" />
            End interview
          </Button>
        </div>
      </div>
      <audio ref={audioElRef} autoPlay className="hidden" />
    </div>
  );
}
