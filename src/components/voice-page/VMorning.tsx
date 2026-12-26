import { Reveal } from "@/components/ui/Reveal";
import { SectionTag } from "@/components/ui/SectionTag";
import { DarkSection } from "./parts";

type Note = { t: string; s: string; time: string };

const MISSED: Note[] = [
  { t: "Пропущений дзвінок", s: "+380 67 … 48 15", time: "19:40" },
  { t: "Пропущений дзвінок", s: "+380 93 … 21 07", time: "20:12" },
  { t: "Пропущений дзвінок", s: "+380 50 … 33 90", time: "21:47" },
  { t: "Пропущений дзвінок", s: "+380 63 … 11 42", time: "22:05" },
];
const BOOKED: Note[] = [
  { t: "Новий запис", s: "Олег · ходова, ср 9:30", time: "19:42" },
  { t: "Новий запис", s: "Ірина · колодки, ср 12:00", time: "20:14" },
  { t: "Новий запис", s: "Марина · розвал, чт 10:00", time: "21:49" },
  { t: "Відповів на питання", s: "«Чи працюєте в неділю?»", time: "22:06" },
];

function Phone({ title, notes, good }: { title: string; notes: Note[]; good?: boolean }) {
  return (
    <div className="relative h-[540px] w-[260px] rounded-[44px] border border-white/15 bg-[#0c0c0e] p-[9px] shadow-[0_40px_80px_rgba(0,0,0,0.6)]">
      <div className="relative h-full overflow-hidden rounded-[36px] bg-[linear-gradient(180deg,#1b1d22,#0e0f12)] px-[14px] pt-[14px]">
        <div className="flex items-center justify-between px-3 font-body text-[10px] font-semibold text-white">
          <span>07:30</span>
          <span aria-hidden="true" className="h-[22px] w-[78px] rounded-full bg-black" />
          <span className="flex gap-1" aria-hidden="true">
            <span className="h-[7px] w-[11px] rounded-[2px] bg-white/80" />
          </span>
        </div>
        <p className="mt-6 text-center font-body text-[10.5px] font-medium text-white/80">Четвер, 16 січня</p>
        <p className="text-center font-display text-[48px] leading-none font-normal tracking-[-0.02em] text-white">07:30</p>
        <p className="mt-6 px-1 font-body text-[9.5px] font-semibold text-white/55">{title}</p>
        <ul className="mt-2 space-y-[7px]">
          {notes.map((n) => (
            <li key={n.time} className="flex items-start gap-2.5 rounded-[14px] bg-white/10 p-2.5 backdrop-blur">
              <span className={`grid size-7 shrink-0 place-items-center rounded-[8px] ${good ? "bg-lime text-ink-2" : "bg-[#ff5c39]/20 text-[#ff7a5c]"}`} aria-hidden="true">
                {good ? (
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round">
                    <rect x="4" y="5" width="16" height="15" rx="2" />
                    <path d="M4 10h16M9 3v4M15 3v4" />
                  </svg>
                ) : (
                  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round">
                    <path d="m16 3 5 5m0-5-5 5M21 16.9v2.6a1.8 1.8 0 0 1-2 1.8A17.8 17.8 0 0 1 3.5 5.3a1.8 1.8 0 0 1 1.8-2h2.6" />
                  </svg>
                )}
              </span>
              <span className="min-w-0 flex-1">
                <span className="flex justify-between gap-2 font-body text-[10.5px] font-semibold text-white">
                  {n.t}
                  <span className="font-normal text-white/45">{n.time}</span>
                </span>
                <span className="block truncate font-body text-[10px] text-white/60">{n.s}</span>
              </span>
            </li>
          ))}
        </ul>
        <div className="absolute inset-x-0 bottom-5 flex justify-between px-7" aria-hidden="true">
          <span className="size-9 rounded-full bg-white/12" />
          <span className="size-9 rounded-full bg-white/12" />
        </div>
      </div>
    </div>
  );
}

/** «Різниця» (Figma 653:306) — desktop only (removed from 834 / 390 by request). */
export function VMorning() {
  return (
    <DarkSection className="pt-[100px] max-lg:hidden">
      <div aria-hidden="true" className="pointer-events-none absolute top-[80px] right-[-160px] h-[700px] w-[860px] rounded-full bg-[radial-gradient(closest-side,rgba(120,210,20,0.75),rgba(70,140,10,0.35)_50%,transparent)] blur-[40px]" />
      <div className="relative grid grid-cols-[1fr_560px] items-center gap-10">
        <Reveal>
          <SectionTag tone="dark">Різниця</SectionTag>
          <h2 className="mt-[19px] -ml-[0.06em] font-display text-[64px] leading-[1.05] font-medium tracking-[-0.04em] text-white">
            Жоден клієнт
            <br />
            не загубиться
          </h2>
          <p className="mt-9 max-w-[520px] font-body text-[15.5px] leading-[1.6] text-white/62">
            Асистент приймає дзвінки після робочого дня, відповідає на питання й одразу вносить клієнтів у календар. Зранку — готовий розклад, а не список пропущених.
          </p>
          <div className="mt-14 grid max-w-[600px] grid-cols-2 border-t border-white/10 pt-8">
            <div className="pr-8">
              <p className="flex items-center gap-2 font-body text-[13px] font-medium text-white/70">
                <span aria-hidden="true" className="size-1.5 rounded-full bg-[#ff5c39]" />
                Без асистента
              </p>
              <p className="mt-4 font-display text-[52px] leading-none font-medium text-white/40">4</p>
              <p className="mt-4 font-body text-[13px] text-white/50">пропущені дзвінки</p>
            </div>
            <div className="border-l border-white/10 pl-8">
              <p className="flex items-center gap-2 font-body text-[13px] font-medium text-white/70">
                <span aria-hidden="true" className="size-1.5 rounded-full bg-lime" />З асистентом
              </p>
              <p className="mt-4 font-display text-[52px] leading-none font-medium text-white">3 + 1</p>
              <p className="mt-4 font-body text-[13px] text-white/50">записи й відповідь</p>
            </div>
          </div>
        </Reveal>
        <Reveal delay={120} className="flex justify-end gap-6">
          <Phone title="Телефон · 4 пропущені" notes={MISSED} />
          <Phone title="Асистент · 4 нові" notes={BOOKED} good />
        </Reveal>
      </div>
    </DarkSection>
  );
}
