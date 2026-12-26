import { Reveal } from "@/components/ui/Reveal";
import { DarkSection, SectionHead, PhoneIcon, h2OnDark } from "./parts";

const DAYS = ["ПН 13", "ВТ 14", "СР 15", "ЧТ 16", "ПТ 17"];
const HOURS = ["9:00", "10:00", "11:00", "12:00", "13:00", "14:00", "15:00"];
/** [day, start hour index (0 = 9:00, halves allowed), length in hours, label] */
const EVENTS: [number, number, number, string][] = [
  [0, 0, 1, "Андрій · ТО"],
  [0, 4, 1, "Шиномонтаж"],
  [1, 1, 1, "Розвал"],
  [1, 5, 0.5, "Діагностика"],
  [2, 3, 1, "Двигун"],
  [3, 0, 0.5, "Колодки"],
  [3, 2, 1.5, "Ремонт ходової"],
  [4, 1, 0.5, "ТО"],
  [4, 4, 1, "Заміна мастила"],
];
const ROW = 52;

function Calendar() {
  return (
    <div className="rounded-[24px] border border-white/8 bg-[#161616] p-4 md:p-6 lg:p-[30px] lg:pr-6">
      <p className="font-display text-[15px] font-semibold text-white">
        <span className="md:hidden">14–16 січня</span>
        <span className="max-md:hidden">Тиждень · 13–19 січня</span>
      </p>
      <div className="mt-5 grid grid-cols-[38px_repeat(3,1fr)] gap-x-1.5 md:grid-cols-[52px_repeat(5,1fr)] md:gap-x-2">
        <span />
        {DAYS.map((d, i) => (
          <span key={d} className={`pb-2 font-body text-[11px] font-medium md:text-[12px] ${i === 2 ? "text-white" : "text-white/45"} ${i === 0 || i === 4 ? "max-md:hidden" : ""}`}>
            {d}
          </span>
        ))}
        <div className="relative col-span-4 grid grid-cols-subgrid md:col-span-6" style={{ height: HOURS.length * ROW }}>
          {HOURS.map((h, i) => (
            <span key={h} className="absolute left-0 w-full border-t border-white/6 font-body text-[10px] text-white/40 md:text-[11px]" style={{ top: i * ROW }}>
              <span className="relative -top-[7px] bg-[#161616] pr-2">{h}</span>
            </span>
          ))}
          <span aria-hidden="true" />
          {DAYS.map((_, d) => (
            <div key={d} className={`relative ${d === 0 || d === 4 ? "max-md:hidden" : ""}`}>
              {EVENTS.filter((e) => e[0] === d).map(([, start, len, label]) => (
                <span key={label} className={`absolute inset-x-0 overflow-hidden rounded-[8px] bg-white/8 px-2 font-body text-[10px] leading-[1.25] text-white/55 md:text-[11px] ${len < 1 ? "flex items-center truncate whitespace-nowrap" : "py-1.5 [overflow-wrap:anywhere]"}`} style={{ top: start * ROW + 4, height: len * ROW - 6 }}>
                  {label}
                </span>
              ))}
              {d === 2 && (
                <span className="cal-new absolute inset-x-0 rounded-[8px] bg-lime px-2 py-1.5 text-ink-2 shadow-[0_8px_24px_rgba(174,238,5,0.35)]" style={{ top: 0.5 * ROW + 4, height: ROW - 6 }}>
                  <span className="block truncate font-body text-[10px] font-semibold md:text-[11.5px]">Олег · ходова</span>
                  <span className="block truncate font-body text-[9px] md:text-[10px]">9:30 · новий</span>
                </span>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

const LINES = [
  { t: "0:03", who: "Клієнт", text: "Можна на ходову завтра?" },
  { t: "0:06", who: "Асистент", text: "Завтра є 9:30, 12:00 і 15:30.\nДіагностика 400 грн." },
  { t: "0:14", who: "Клієнт", text: "О 9:30. Мене звати Олег." },
];

function CallCard() {
  return (
    <div className="flex flex-col rounded-[24px] bg-[linear-gradient(170deg,#ffffff_35%,#e6e4fb)] p-3 text-ink-2 md:p-4">
      <div className="flex items-center gap-3 rounded-[18px] bg-ink-2 p-3 text-white md:p-4">
        <span className="grid size-11 shrink-0 place-items-center rounded-full bg-lime text-ink-2">
          <PhoneIcon size={18} />
        </span>
        <div className="min-w-0 flex-1">
          <p className="font-display text-[13px] font-semibold">Вхідний дзвінок</p>
          <p className="mt-0.5 truncate font-body text-[11.5px] text-white/55">+380 67 123 45 12 · 21:47</p>
        </div>
        <span className="flex items-center gap-1.5 rounded-full bg-white/10 px-2.5 py-1.5 font-body text-[10.5px] font-medium">
          <span aria-hidden="true" className="size-1.5 animate-pulse rounded-full bg-[#ff5c39]" />
          01:12
        </span>
      </div>
      <ol className="mt-4 space-y-4 px-2 md:px-3">
        {LINES.map((l) => (
          <li key={l.t} className="grid grid-cols-[34px_1fr] gap-x-2">
            <span className="pt-[3px] font-pixel text-[8px] text-ink-2/45">{l.t}</span>
            <div>
              <span className={`inline-block rounded-full px-2 py-[3px] font-body text-[9.5px] font-semibold ${l.who === "Асистент" ? "bg-ink-2 text-lime" : "bg-ink-2/8 text-ink-2/70"}`}>{l.who}</span>
              <p className="mt-1.5 font-body text-[13px] leading-[1.45] font-medium whitespace-pre-line">{l.text}</p>
            </div>
          </li>
        ))}
      </ol>
      <div className="mx-2 mt-5 flex items-center gap-3 border-t border-ink-2/10 pt-4 md:mx-3">
        <span className="grid size-9 shrink-0 place-items-center rounded-full bg-ink-2 text-lime" aria-hidden="true">
          <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
            <path d="m3.5 8.5 3 3 6-7" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </span>
        <div>
          <p className="font-display text-[14px] font-semibold">Записано в календар</p>
          <p className="mt-0.5 font-body text-[12px] text-ink-2/55">середа, 9:30 · майстер Андрій</p>
        </div>
      </div>
      <p className="mx-2 mt-4 mb-1 font-body text-[11.5px] text-ink-2/45 md:mx-3">0:21 · сповіщення вже у вас</p>
    </div>
  );
}

/** «Від дзвінка до запису» (Figma 624:306): the week calendar + the call that booked a slot. Phones: the call first, then the calendar. */
export function VCalendar() {
  return (
    <DarkSection id="booking" className="pt-14 md:pt-[100px]">
      <SectionHead
        tone="dark"
        tag="Запис"
        title={
          <>
            Від дзвінка
            <br />
            до запису
          </>
        }
        titleClassName={h2OnDark}
        lead="Асистент бачить ваш графік, обирає вільне вікно з клієнтом і ставить запис сам."
        leadWidth={403}
      />
      <div className="mt-8 grid grid-cols-1 gap-4 md:mt-12 lg:mt-[60px] lg:grid-cols-[1fr_380px] lg:gap-5">
        <Reveal className="max-lg:order-2">
          <Calendar />
        </Reveal>
        <Reveal delay={100} className="max-lg:order-1">
          <CallCard />
        </Reveal>
      </div>
    </DarkSection>
  );
}
