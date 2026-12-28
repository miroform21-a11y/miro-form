"use client";

import { useEffect, useRef, useState, type KeyboardEvent, type PointerEvent } from "react";
import { Reveal } from "@/components/ui/Reveal";
import { DarkSection, SectionHead, PhoneIcon, HangUpIcon, PlayIcon, h2OnDark } from "./parts";
import { CALL_STARTED_EVENT, callHint, useDemoCall } from "./call";
import { KT_PEAKS, LAKI_PEAKS, MASLO_PEAKS } from "./peaks";

/** 01–03 are real demo calls (СТО, ветклініка, КТ), last two digits of phone numbers beeped, «я віртуальний помічник» cut from the greeting; 04 is a placeholder that plays 01 for now. */
const TRACKS: {
  title: string;
  meta: string;
  metaShort: [string, string];
  quote: string;
  quoteM: [string, string];
  len: string;
  color: string;
  src?: string;
  sec?: number;
  peaks?: readonly number[];
}[] = [
  {
    title: "Масло й ходова",
    meta: "СТО «АвтоДім» · реальний дзвінок",
    metaShort: ["СТО «АвтоДім»", "реальний дзвінок"],
    quote: "«Записую на завтра о 9:30: Sprinter 416, масло й діагностика ходової.»",
    quoteM: ["«Записую на завтра о 9:30:", "Sprinter 416, масло й ходова.»"],
    len: "1:41",
    color: "#8b7bff",
    src: "/audio/voice/avtodim-maslo-hodova.mp3?v=3",
    sec: 101,
    peaks: MASLO_PEAKS,
  },
  {
    title: "Собака на огляд",
    meta: "Ветклініка «ВетСвіт» · реальний дзвінок",
    metaShort: ["Ветклініка «ВетСвіт»", "реальний дзвінок"],
    quote: "«Сьогодні о 19:00 вільно: терапевт і УЗД для Лаки, бронюю для вас.»",
    quoteM: ["«Сьогодні о 19:00 вільно:", "терапевт і УЗД для Лаки.»"],
    len: "1:09",
    color: "#4d7cff",
    src: "/audio/voice/vetsvit-laki.mp3?v=3",
    sec: 69,
    peaks: LAKI_PEAKS,
  },
  {
    title: "КТ верхньої щелепи",
    meta: "Центр КТ «Дент Скан» · реальний дзвінок",
    metaShort: ["Центр КТ «Дент Скан»", "реальний дзвінок"],
    quote: "«Чекаємо вас завтра о 9:00 за адресою: вулиця Соборна, 12.»",
    quoteM: ["«Чекаємо вас завтра о 9:00", "за адресою: вулиця Соборна, 12.»"],
    len: "1:00",
    color: "#ff5c39",
    src: "/audio/voice/dentscan-shchelepa.mp3?v=3",
    sec: 60,
    peaks: KT_PEAKS,
  },
  {
    title: "Запис на манікюр",
    meta: "Салон краси «Glow Room» · Катерина, дружній тон",
    metaShort: ["Салон краси «Glow Room»", "Катерина, дружній тон"],
    quote: "«Майстер Юлія — завтра о 17:30, 1 000 грн. Записати?»",
    quoteM: ["«Майстер Юлія — завтра о 17:30,", "1 000 грн. Записати?»"],
    len: "1:04",
    color: "#aeee05",
  },
];

const mmss = (s: number) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}`;

/** The demo cover: one tap starts a live WebRTC call with the car-service assistant. */
function Cover() {
  const call = useDemoCall();
  const live = call.status === "live";
  const busy = call.status === "connecting";
  const hint = callHint(call);
  return (
    <div className="relative isolate flex min-h-[500px] flex-col overflow-hidden rounded-[28px] border border-white/10 p-5 md:min-h-[440px] md:p-8 lg:min-h-[600px] lg:rounded-[32px] lg:p-10">
      {/* mesh gradient: violet → orange → green */}
      <div aria-hidden="true" className="absolute inset-0 -z-10 bg-[#141020]">
        <div className="absolute -top-[20%] -left-[25%] h-[90%] w-[90%] rounded-full bg-[#6b5cff] blur-[70px]" />
        <div className="absolute -top-[10%] -right-[30%] h-[85%] w-[85%] rounded-full bg-[#e0532e] blur-[80px]" />
        <div className="absolute -bottom-[25%] -left-[10%] h-[70%] w-[80%] rounded-full bg-[#2c3fd8] opacity-80 blur-[80px]" />
        <div className="absolute -right-[20%] -bottom-[30%] h-[70%] w-[70%] rounded-full bg-[#3c6d12] blur-[80px]" />
        <div className="absolute inset-x-0 bottom-0 h-2/3 bg-gradient-to-t from-black/70 to-transparent" />
      </div>
      <span className="inline-flex w-fit items-center gap-2 rounded-full bg-black/35 px-3 py-[9px] font-pixel text-[9px] text-white/85 backdrop-blur">
        <span aria-hidden="true" className="size-1.5 rounded-full bg-lime shadow-[0_0_8px_#aeee05]" />
        Демо-бот СТО · онлайн
      </span>

      {/* ringing phone */}
      <div className="relative mx-auto grid size-[200px] max-md:my-auto place-items-center md:absolute md:top-1/2 md:right-[60px] md:mt-0 md:-translate-y-[60%] lg:static lg:mt-14 lg:translate-y-0">
        {[0, 1, 2].map((k) => (
          <span
            key={k}
            aria-hidden="true"
            className={`absolute inset-[64px] rounded-full border-[1.5px] ${live || busy ? "ring-out-fast border-white/60" : "ring-out border-white/45"}`}
            style={{ animationDelay: `${k * (live || busy ? 0.6 : 0.9)}s` }}
          />
        ))}
        <button
          type="button"
          onClick={call.toggle}
          aria-label={live ? "Завершити дзвінок" : "Подзвонити демо-боту"}
          className={`relative grid size-[72px] place-items-center rounded-full shadow-[0_12px_40px_rgba(0,0,0,0.35)] transition-transform duration-300 hover:scale-105 ${live ? "bg-[#ff5c39] text-white" : "bg-white text-ink-2"}`}
        >
          {live ? <HangUpIcon size={28} /> : <span className={busy ? "" : "phone-shake"}><PhoneIcon size={26} /></span>}
        </button>
      </div>

      <div className="md:mt-auto">
        <h3 className="font-display text-[30px] leading-[1.1] font-semibold tracking-[-0.03em] text-white md:max-w-[300px] md:text-[34px] lg:max-w-none lg:text-[38px]">
          Подзвоніть
          <br />
          демо-боту
        </h3>
        <p className="mt-3 font-body text-[15px] leading-[1.5] text-white/75" aria-live="polite">
          {hint || "Спитайте про ремонт, ціни чи вільний час."}
        </p>
        <button
          type="button"
          onClick={call.toggle}
          className="group mt-6 flex h-[60px] w-full items-center justify-center gap-3 rounded-full bg-white px-3 font-display text-[15px] font-semibold text-ink-2 transition-[transform,background-color] duration-300 hover:-translate-y-0.5 md:justify-between md:pl-6 lg:mt-7"
        >
          <span className="flex items-center gap-3">
            {live || busy ? <HangUpIcon size={20} className="text-[#ff5c39]" /> : <PhoneIcon size={18} />}
            {busy ? "З'єднуємо…" : live ? "Завершити дзвінок" : "Подзвонити"}
          </span>
          <span className="rounded-full bg-ink-2 px-4 py-[10px] font-body text-[12px] font-medium text-white max-md:hidden">{live ? "Йде дзвінок" : "Натисніть, щоб подзвонити"}</span>
        </button>
      </div>
    </div>
  );
}

/** Waveform of the real recording; click / drag / arrow keys seek. */
function Wave({ progress, onSeek, color, peaks }: { progress: number; onSeek: (p: number) => void; color: string; peaks: readonly number[] }) {
  const ref = useRef<HTMLDivElement>(null);
  const seekAt = (e: PointerEvent<HTMLDivElement>) => {
    const r = ref.current?.getBoundingClientRect();
    if (!r) return;
    onSeek(Math.min(1, Math.max(0, (e.clientX - r.left) / r.width)));
  };
  const onKey = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.key === "ArrowRight") onSeek(Math.min(1, progress + 0.05));
    if (e.key === "ArrowLeft") onSeek(Math.max(0, progress - 0.05));
  };
  return (
    <div
      ref={ref}
      role="slider"
      tabIndex={0}
      aria-label="Перемотати запис"
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={Math.round(progress * 100)}
      onPointerDown={(e) => {
        e.currentTarget.setPointerCapture(e.pointerId);
        seekAt(e);
      }}
      onPointerMove={(e) => e.buttons === 1 && seekAt(e)}
      onKeyDown={onKey}
      className="mt-4 flex h-[30px] w-full cursor-pointer touch-none items-center gap-[2px] outline-none focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-lime"
    >
      {peaks.map((v, i) => {
        const on = i / peaks.length < progress;
        return (
          <span
            key={i}
            aria-hidden="true"
            className="min-w-0 flex-1 rounded-full transition-colors duration-150 max-md:[&:nth-child(2n)]:hidden"
            style={{ height: `${Math.max(14, v * 100)}%`, background: on ? color : "rgba(255,255,255,0.22)" }}
          />
        );
      })}
    </div>
  );
}

/** «Демо-дзвінки» (Figma 643:306): live call cover + the tracklist of recorded calls. */
export function VDemo() {
  const audio = useRef<HTMLAudioElement>(null);
  const firstRow = useRef<HTMLLIElement>(null);
  const autoplay = useRef(false);
  const [cur, setCur] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [time, setTime] = useState(0);
  const [dur, setDur] = useState(TRACKS[0].sec ?? 0);

  useEffect(() => {
    const stop = () => audio.current?.pause();
    window.addEventListener(CALL_STARTED_EVENT, stop);
    return () => window.removeEventListener(CALL_STARTED_EVENT, stop);
  }, []);

  /** Placeholder rows (no own recording) play 01 and scroll to it. */
  const play = (i: number) => {
    const a = audio.current;
    if (!a) return;
    const target = TRACKS[i].src ? i : 0;
    if (target !== i) firstRow.current?.scrollIntoView({ behavior: "smooth", block: "center" });
    if (target !== cur) {
      a.pause();
      autoplay.current = true;
      setTime(0);
      setDur(TRACKS[target].sec ?? 0);
      setCur(target);
      return;
    }
    if (a.paused) void a.play().catch(() => setPlaying(false));
    else if (target === i) a.pause();
  };
  const seek = (p: number) => {
    const a = audio.current;
    if (!a) return;
    a.currentTime = p * (a.duration || dur);
    setTime(a.currentTime);
  };
  const progress = dur ? time / dur : 0;

  return (
    <DarkSection id="demo" className="pt-14 md:pt-[100px]">
      <SectionHead
        tone="dark"
        tag="Демо-дзвінки"
        title={
          <>
            Послухайте,
            <br />
            як це звучить
          </>
        }
        titleClassName={h2OnDark}
        lead="Живий голос, правильні наголоси й коротко по суті. Подзвоніть демо-асистенту прямо з телефона."
        leadWidth={403}
        leadMobile={<>Живий голос, правильні наголоси<br />й коротко по суті. Подзвоніть демо-асистенту прямо з телефона.</>}
      />

      <div className="mt-8 grid grid-cols-1 gap-8 md:mt-12 lg:mt-[60px] lg:grid-cols-[520px_1fr] lg:gap-[64px]">
        <Reveal>
          <Cover />
        </Reveal>

        <Reveal delay={100}>
          <div className="flex items-baseline justify-between gap-4 max-md:flex-col max-md:gap-1">
            <h3 className="font-display text-[18px] font-semibold tracking-[-0.01em] text-white">Записи реальних дзвінків</h3>
            <p className="font-body text-[13px] text-white/45">4 записи · 4 хв 54 с</p>
          </div>
          {/* eslint-disable-next-line jsx-a11y/media-has-caption */}
          <audio
            ref={audio}
            src={TRACKS[cur].src}
            preload="metadata"
            onPlay={() => setPlaying(true)}
            onPause={() => setPlaying(false)}
            onEnded={() => {
              setPlaying(false);
              setTime(0);
            }}
            onTimeUpdate={(e) => setTime(e.currentTarget.currentTime)}
            onLoadedMetadata={(e) => {
              setDur(e.currentTarget.duration || (TRACKS[cur].sec ?? 0));
              if (autoplay.current) {
                autoplay.current = false;
                void e.currentTarget.play().catch(() => setPlaying(false));
              }
            }}
          />
          <ul className="mt-5 border-t border-white/10">
            {TRACKS.map((t, i) => {
              const first = i === 0;
              const isCur = i === cur;
              const on = isCur && playing;
              const active = isCur && (playing || time > 0);
              return (
                <li
                  key={t.title}
                  ref={first ? firstRow : undefined}
                  className={`relative border-b border-white/10 py-5 pr-1 pl-1 transition-colors md:py-6 md:pr-5 md:pl-5 ${isCur ? `${first ? "rounded-t-[4px] " : ""}bg-[linear-gradient(90deg,rgba(110,92,255,0.22),rgba(110,92,255,0.04)_70%,transparent)]` : "hover:bg-white/[0.03]"}`}
                >
                  <div className="flex items-start gap-4 md:gap-7">
                    <span className="w-6 shrink-0 pt-[6px] font-pixel text-[12px]" style={{ color: t.color }}>
                      {String(i + 1).padStart(2, "0")}
                    </span>
                    <div className="min-w-0 flex-1">
                      <h4 className="font-display text-[16px] leading-[1.25] font-semibold tracking-[-0.01em] text-white md:text-[19px]">{t.title}</h4>
                      <p className="mt-1.5 font-body text-[12px] leading-[1.45] text-white/50">
                        <span className="md:hidden">
                          {t.metaShort[0]}
                          <br />
                          {t.metaShort[1]}
                        </span>
                        <span className="max-md:hidden">{t.meta}</span>
                      </p>
                    </div>
                    <div className="flex shrink-0 flex-col items-center gap-2 md:flex-row-reverse md:gap-4">
                      <button
                        type="button"
                        onClick={() => play(i)}
                        aria-label={on ? `Пауза: ${t.title}` : `Слухати: ${t.title}`}
                        className="grid size-11 place-items-center rounded-full border-[1.5px] transition-transform duration-300 hover:scale-105"
                        style={on ? { background: t.color, borderColor: t.color, color: "#0a0a0a" } : { borderColor: t.color, color: t.color }}
                      >
                        <PlayIcon playing={on} />
                      </button>
                      <span className="font-display text-[12px] font-medium whitespace-nowrap text-white/75 tabular-nums">
                        {active ? (
                          <>
                            {mmss(time)}
                            <span className="max-md:hidden"> / {t.len}</span>
                          </>
                        ) : (
                          t.len
                        )}
                      </span>
                    </div>
                  </div>
                  <p className="mt-3 rounded-[14px] bg-white/6 px-4 py-3 font-body text-[13px] leading-[1.5] text-white/75 md:ml-[52px] md:rounded-none md:bg-transparent md:p-0">
                    <span className="md:hidden">
                      {t.quoteM[0]}
                      <br />
                      {t.quoteM[1]}
                    </span>
                    <span className="max-md:hidden">{t.quote}</span>
                  </p>
                  {t.peaks && (
                    <div className="md:pl-[52px]">
                      <Wave progress={isCur ? progress : 0} onSeek={(p) => (isCur ? seek(p) : play(i))} color={t.color} peaks={t.peaks} />
                    </div>
                  )}
                </li>
              );
            })}
          </ul>
        </Reveal>
      </div>
    </DarkSection>
  );
}
