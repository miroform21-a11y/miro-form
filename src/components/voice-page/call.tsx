"use client";

import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from "react";
import { ConversationProvider, useConversation } from "@elevenlabs/react";

/** Live demo: the «АвтоДім» car-service voice agent (ElevenLabs), called from the browser over WebRTC. */
export const DEMO_AGENT_ID = "agent_5001mapee7b2f6jba7m2fv54car4";

/** Event the demo player listens to: stop the recording while a live call runs. */
export const CALL_STARTED_EVENT = "mf-voice-call-started";

type CallState = {
  status: "idle" | "connecting" | "live" | "error";
  speaking: boolean;
  /** Starts the demo call, or ends it when one is running */
  toggle: () => void;
  end: () => void;
};

const Ctx = createContext<CallState | null>(null);

function CallBridge({ children }: { children: ReactNode }) {
  const c = useConversation();
  const [failed, setFailed] = useState(false);
  const live = c.status === "connected";
  const connecting = c.status === "connecting";

  const end = useCallback(() => {
    void c.endSession();
  }, [c]);

  const toggle = useCallback(() => {
    if (live || connecting) {
      void c.endSession();
      return;
    }
    setFailed(false);
    window.dispatchEvent(new Event(CALL_STARTED_EVENT));
    Promise.resolve()
      .then(() => c.startSession({ agentId: DEMO_AGENT_ID, connectionType: "webrtc" }))
      .catch(() => setFailed(true));
  }, [c, live, connecting]);

  const status: CallState["status"] = live ? "live" : connecting ? "connecting" : failed || c.status === "error" ? "error" : "idle";
  const value = useMemo(() => ({ status, speaking: Boolean(c.isSpeaking), toggle, end }), [status, c.isSpeaking, toggle, end]);
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

/** One demo conversation shared by the hero call bar and the demo cover. */
export function CallProvider({ children }: { children: ReactNode }) {
  return (
    <ConversationProvider agentId={DEMO_AGENT_ID}>
      <CallBridge>{children}</CallBridge>
    </ConversationProvider>
  );
}

export function useDemoCall(): CallState {
  const v = useContext(Ctx);
  if (!v) throw new Error("useDemoCall outside CallProvider");
  return v;
}

/** Short status line under / inside the call buttons. */
export function callHint(s: CallState): string {
  if (s.status === "connecting") return "З'єднуємо…";
  if (s.status === "live") return s.speaking ? "Асистент говорить…" : "Говоріть, асистент слухає…";
  if (s.status === "error") return "Дозвольте мікрофон і спробуйте ще раз";
  return "";
}
