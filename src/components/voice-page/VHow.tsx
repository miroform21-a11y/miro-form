import { Reveal } from "@/components/ui/Reveal";
import { SectionHead, Sheet, h2OnSheet } from "./parts";

const STEPS = [
  { t: ["Клієнт", "дзвонить"], d: "На ваш звичайний номер.|Для клієнта нічого не міняється.", icon: "phone" },
  { t: ["Ви не", "берете"], d: "Зайнято чи вже вечір —|після 3 гудків іде на асистента.", icon: "missed" },
  { t: ["Асистент", "говорить"], d: "Відповідає живим голосом,|називає ціну й час, записує.", icon: "mic" },
  { t: ["Запис", "у календар"], d: "Ім’я, телефон, послуга й час.|Вам одразу сповіщення.", icon: "cal" },
] as const;

const TIMELINE = [
  { time: "21:47:02", t: "Дзвінок", d: "Клієнт набирає сервіс", done: true },
  { time: "21:47:14", t: "3 гудки", d: "Сервіс закритий, ніхто не бере", done: true },
  { time: "21:47:15", t: "Асистент бере", d: "«Добрий вечір, слухаю вас!»", lime: true },
  { time: "21:48:20", t: "Домовились", d: "Ходова, завтра о 9:30", lime: true },
  { time: "21:48:21", t: "Запис", d: "У календарі, вам сповіщення", lime: true },
];

function StepIcon({ name }: { name: (typeof STEPS)[number]["icon"] }) {
  const p = { stroke: "currentColor", strokeWidth: 1.8, strokeLinecap: "round" as const, strokeLinejoin: "round" as const, fill: "none" };
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true">
      {name === "phone" && <path {...p} d="M21.5 16.9v2.6a1.8 1.8 0 0 1-2 1.8 17.8 17.8 0 0 1-13.2-8.2A17.8 17.8 0 0 1 3.5 5.3a1.8 1.8 0 0 1 1.8-2h2.6a1.8 1.8 0 0 1 1.8 1.6c.1.9.3 1.7.6 2.5a1.8 1.8 0 0 1-.4 1.9L8.8 10.4a14.4 14.4 0 0 0 5.4 5.4l1.1-1.1a1.8 1.8 0 0 1 1.9-.4c.8.3 1.6.5 2.5.6a1.8 1.8 0 0 1 1.6 1.8Z" />}
      {name === "missed" && (
        <>
          <path {...p} d="M21.5 16.9v2.6a1.8 1.8 0 0 1-2 1.8 17.8 17.8 0 0 1-13.2-8.2A17.8 17.8 0 0 1 3.5 5.3a1.8 1.8 0 0 1 1.8-2h2.6a1.8 1.8 0 0 1 1.8 1.6c.1.9.3 1.7.6 2.5a1.8 1.8 0 0 1-.4 1.9L8.8 10.4a14.4 14.4 0 0 0 5.4 5.4l1.1-1.1a1.8 1.8 0 0 1 1.9-.4c.8.3 1.6.5 2.5.6a1.8 1.8 0 0 1 1.6 1.8Z" />
          <path {...p} d="m16 3 5 5m0-5-5 5" />
        </>
      )}
      {name === "mic" && (
        <>
          <rect {...p} x="9" y="2.5" width="6" height="12" rx="3" />
          <path {...p} d="M5 11a7 7 0 0 0 14 0M12 18v3.5" />
        </>
      )}
      {name === "cal" && (
        <>
          <rect {...p} x="3.5" y="5" width="17" height="15.5" rx="2.5" />
          <path {...p} d="M3.5 10h17M8 3v4M16 3v4" />
        </>
      )}
    </svg>
  );
}

/** «Як це працює» (Figma 576:307): four steps and the timeline of one evening call. */
export function VHow() {
  return (
    <Sheet id="how" className="pt-0" innerClassName="pt-10 pb-5 md:pt-14 md:pb-10 lg:pt-[96px] lg:pb-[58px]">
      <SectionHead
        tone="light"
        tag="Як це працює"
        title={
          <>
            Ви не берете.
            <br />
            Асистент бере
          </>
        }
        titleClassName={h2OnSheet}
        lead="Ваш номер не міняється. Просто дзвінок, який ви не встигли взяти, більше не губиться."
        leadWidth={366}
      />

      <ol className="mt-8 grid grid-cols-1 gap-3 md:mt-12 md:grid-cols-2 md:gap-4 lg:mt-[56px] lg:grid-cols-4 lg:gap-[40px]">
        {STEPS.map((s, i) => {
          const last = i === STEPS.length - 1;
          return (
            <Reveal as="li" key={s.icon} delay={i * 80} className="relative">
              <div
                className={`flex h-full flex-col rounded-[24px] p-5 md:min-h-[280px] md:p-[30px] lg:min-h-[300px] lg:px-[24px] ${
                  last ? "bg-[linear-gradient(160deg,#ffffff_20%,#e4e2fb)] text-ink-2 shadow-[0_10px_30px_rgba(90,80,200,0.08)]" : "bg-ink-2 text-white"
                }`}
              >
                <span className={`grid size-11 place-items-center rounded-full ${last ? "bg-ink-2 text-lime" : "bg-white/8 text-lime"}`}>
                  <StepIcon name={s.icon} />
                </span>
                <h3 className="mt-5 font-display text-[21px] leading-[1.15] font-semibold tracking-[-0.02em] md:mt-auto md:text-[22px] md:pt-10 lg:text-[24px]">
                  {s.t[0]}
                  <br />
                  {s.t[1]}
                </h3>
                <p className={`mt-3 font-body text-[15px] leading-[1.5] ${last ? "text-ink-2/62" : "text-white/55"}`}>{s.d.split("|").map((part, j) => (j === 0 ? part : <span key={j}><br className="md:hidden" /><span className="max-md:hidden"> </span>{part}</span>))}</p>
              </div>
              {!last && (
                <span aria-hidden="true" className="absolute top-1/2 -right-[31px] z-10 hidden size-[22px] -translate-y-1/2 place-items-center rounded-full bg-lime text-ink-2 lg:grid">
                  <svg width="10" height="10" viewBox="0 0 10 10" fill="none">
                    <path d="M1 5h7.5M5.5 2 8.5 5l-3 3" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </span>
              )}
            </Reveal>
          );
        })}
      </ol>

      {/* one call, minute by minute: horizontal from 834, vertical on phones */}
      <Reveal className="mt-4 rounded-[24px] bg-white px-5 pt-6 pb-2 md:mt-5 md:px-8 md:pt-7 md:pb-8 lg:mt-6 lg:px-[46px] lg:pb-10">
        <p className="font-pixel text-[10px] text-ink-2/45">Як виглядає один дзвінок</p>
        <ol className="relative mt-6 md:mt-8 md:grid md:grid-cols-5">
          <span aria-hidden="true" className="absolute top-[30px] right-[10%] left-[10%] h-px bg-ink-2/12 max-md:hidden" />
          <span aria-hidden="true" className="absolute top-[6px] bottom-6 left-[5px] w-px bg-ink-2/12 md:hidden" />
          {TIMELINE.map((p) => (
            <li key={p.time} className="relative pb-6 pl-8 md:pb-0 md:pl-0 md:text-center">
              <p className="font-pixel text-[10px] text-ink-2/50 md:mb-[14px]">{p.time}</p>
              <span
                aria-hidden="true"
                className={`absolute top-[2px] left-0 size-[11px] rounded-full md:static md:mx-auto md:block md:size-[13px] ${p.lime ? "bg-lime shadow-[0_0_0_4px_rgba(174,238,5,0.25)]" : "bg-ink-2"}`}
              />
              <p className="mt-2 font-display text-[16px] font-semibold tracking-[-0.01em] md:mt-[18px] md:text-[14px] lg:text-[16px]">{p.t}</p>
              <p className="mt-1 font-body text-[13px] leading-[1.45] text-ink-2/55 md:mx-auto md:max-w-[140px] md:text-[12px] lg:max-w-none lg:text-[13px]">{p.d}</p>
            </li>
          ))}
        </ol>
      </Reveal>
    </Sheet>
  );
}
