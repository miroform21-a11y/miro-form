import { Reveal } from "@/components/ui/Reveal";
import { DarkSection, SectionHead, h2OnDark } from "./parts";

const STEPS = [
  { n: "01", day: "ПН 10:00", t: "Ваш сайт", d: "Беремо послуги, ціни й графік" },
  { n: "02", day: "ПН 17:30", t: "Голос", d: "Обираємо голос і сценарій" },
  { n: "03", day: "ВТ 15:00", t: "Тест-дзвінок", d: "Дзвоните й перевіряєте самі" },
  { n: "04", day: "СР 12:00", t: "Запуск", d: "Вмикаємо переадресацію", now: true },
];

const TELEPHONY = ["Binotel", "Ringostat", "Київстар", "lifecell", "Vodafone", "Zadarma"];

const ROWS: [string, string][] = [
  ["Клієнт", "Олег"],
  ["Телефон", "+380 67 123 45 12"],
  ["Майстер", "Андрій"],
  ["Звідки", "дзвінок о 21:47, ви не взяли"],
];

function Dots() {
  return (
    <span className="flex gap-1.5" aria-hidden="true">
      <span className="size-2.5 rounded-full bg-[#ff5f57]" />
      <span className="size-2.5 rounded-full bg-[#febc2e]" />
      <span className="size-2.5 rounded-full bg-[#28c840]" />
    </span>
  );
}

/** The Telegram chat where every booking lands (illustration). */
function TgWindow() {
  return (
    <div className="overflow-hidden rounded-[18px] border border-white/10 bg-[#17181a]">
      <div className="relative flex h-9 items-center border-b border-white/8 px-4">
        <Dots />
        <span className="absolute left-1/2 -translate-x-1/2 font-body text-[10px] font-medium text-white/45 max-md:hidden">Telegram · АвтоДім — записи</span>
      </div>
      <div className="flex items-center gap-3 border-b border-white/8 px-4 py-3">
        <span className="grid size-9 place-items-center rounded-full bg-lime font-display text-[15px] font-bold text-ink-2">M</span>
        <div>
          <p className="font-display text-[13px] font-semibold text-white">АвтоДім · Асистент</p>
          <p className="font-body text-[11px] text-white/45">бот · приймає дзвінки 24/7</p>
        </div>
      </div>
      <div className="px-3 pt-4 pb-4 md:px-6 md:pb-6">
        <p className="mx-auto w-fit rounded-full bg-white/8 px-3 py-1 font-body text-[10.5px] font-medium text-white/60">Вівторок</p>
        <div className="mx-auto mt-4 max-w-[400px] space-y-2">
          <div className="rounded-[14px] bg-white/7 p-4">
            <p className="font-pixel text-[9px] text-lime">Новий запис</p>
            <p className="mt-2 font-display text-[13.5px] leading-[1.3] font-semibold text-white">Діагностика ходової — середа, 9:30</p>
            <dl className="mt-3 grid grid-cols-[84px_1fr] gap-y-1 font-body text-[12px]">
              {ROWS.map(([k, v]) => (
                <div key={k} className="contents">
                  <dt className="text-white/45">{k}</dt>
                  <dd className="font-medium text-white">{v}</dd>
                </div>
              ))}
            </dl>
            <p className="mt-1 text-right font-body text-[10px] text-white/35">21:48</p>
          </div>
          <div className="grid grid-cols-3 gap-1.5" aria-hidden="true">
            {["Прослухати", "Передзвонити", "Перенести"].map((b) => (
              <span key={b} className="rounded-[10px] bg-white/7 py-2 text-center font-body text-[11px] font-medium text-lime md:text-[12px]">
                {b}
              </span>
            ))}
          </div>
          <div className="flex w-[80%] items-center gap-3 rounded-[14px] bg-white/7 p-3">
            <span className="grid size-8 shrink-0 place-items-center rounded-full bg-lime text-ink-2" aria-hidden="true">
              <svg width="12" height="12" viewBox="0 0 16 16" fill="currentColor">
                <path d="M4.5 2.9v10.2a.8.8 0 0 0 1.2.7l8-5.1a.8.8 0 0 0 0-1.4l-8-5.1a.8.8 0 0 0-1.2.7Z" />
              </svg>
            </span>
            <span className="min-w-0 flex-1">
              <span className="flex h-4 items-center gap-[2px]" aria-hidden="true">
                {[5, 9, 14, 7, 12, 16, 8, 11, 6, 13, 9, 15, 7, 10, 5, 12, 8, 14, 6, 9, 11, 7].map((h, i) => (
                  <span key={i} className="w-[2px] rounded-full bg-white/50" style={{ height: h }} />
                ))}
              </span>
              <span className="mt-1 block font-body text-[10.5px] text-white/45">1:38 · запис розмови</span>
            </span>
          </div>
          <p className="rounded-[14px] bg-white/7 p-3 font-body text-[9.5px] leading-[1.5] text-white/80 max-md:px-2 md:text-[12px]">Коротко: стук спереду під час руху. Діагностика ходової 400 грн, ремонт оплачується окремо. Клієнт погодився.</p>
        </div>
      </div>
    </div>
  );
}

/** «Запуск + кабінет» (Figma 611:306): launch timeline, the Telegram feed and how calls reach the assistant. */
export function VLaunch() {
  return (
    <DarkSection id="launch" className="pt-14 md:pt-[100px]">
      <SectionHead
        tone="dark"
        tag="Запуск"
        title={
          <>
            Запуск за 2–3 дні.
            <br />
            Далі записує сам
          </>
        }
        titleClassName={h2OnDark}
        lead="Достатньо посилання на ваш сайт — послуги, ціни й графік зберемо самі. Решту уточнимо в Telegram."
        leadWidth={320}
      />

      <Reveal className="mt-8 rounded-[28px] border border-white/8 bg-[#111] p-4 md:mt-12 md:p-6 lg:mt-[60px] lg:rounded-[32px] lg:p-[40px]">
        <ol className="relative grid grid-cols-1 gap-5 pl-7 md:grid-cols-4 md:gap-4 md:pt-7 md:pl-0">
          <span aria-hidden="true" className="absolute top-[5px] right-[3%] left-[5px] h-px bg-lime/70 max-md:hidden" />
          <span aria-hidden="true" className="absolute top-2 bottom-8 left-[5px] w-px bg-lime/70 md:hidden" />
          {STEPS.map((s) => (
            <li key={s.n} className="relative">
              <span aria-hidden="true" className={`absolute top-[6px] -left-7 size-[11px] -translate-x-[0.5px] rounded-full border-2 border-lime md:-top-[28px] md:left-0 ${s.now ? "bg-lime shadow-[0_0_0_5px_rgba(174,238,5,0.2)]" : "bg-[#111]"}`} />
              <p className="flex items-center gap-2.5">
                <span className={`font-pixel text-[13px] ${s.now ? "text-lime" : "text-white/45"}`}>{s.n}</span>
                <span className={`rounded-full px-2 py-[3px] font-display text-[10px] font-medium ${s.now ? "bg-lime text-ink-2" : "bg-white/10 text-white/75"}`}>{s.day}</span>
              </p>
              <p className="mt-2 font-display text-[18px] font-semibold text-white">{s.t}</p>
              <p className="mt-1 font-body text-[13px] text-white/50">{s.d}</p>
            </li>
          ))}
        </ol>

        <div className="mt-8 grid grid-cols-1 gap-3 md:mt-10 lg:grid-cols-[1fr_456px] lg:gap-4">
          <TgWindow />
          <div className="grid grid-cols-1 gap-3 md:grid-cols-2 lg:grid-cols-1 lg:gap-4">
            <div className="relative overflow-hidden rounded-[18px] border border-white/10 bg-[#17181a]">
              <div className="relative flex h-9 items-center border-b border-white/8 px-4">
                <Dots />
                <span className="absolute left-1/2 -translate-x-1/2 font-body text-[12px] font-medium text-white/45">підключення</span>
              </div>
              <pre className="px-5 pt-5 pb-14 font-mono text-[13px] leading-[1.75] whitespace-pre-wrap text-white/85">
                <span className="text-white/40">{"// як дзвінок потрапляє до асистента\n"}</span>
                {"ваш номер\n  → не берете / зайнято\n  → неробочий час\n"}
                <span className="text-lime">→ AI-асистент</span>
              </pre>
              <span className="absolute right-4 bottom-4 rounded-full bg-lime px-3.5 py-2 font-display text-[11px] font-medium text-ink-2 shadow-[0_8px_20px_rgba(174,238,5,0.3)]">Номер не міняється</span>
            </div>
            <div className="rounded-[18px] border border-white/10 bg-[#17181a] p-5">
              <p className="font-pixel text-[9.5px] text-lime">Працює з</p>
              <p className="mt-3 font-display text-[15px] leading-[1.35] font-medium text-white">
                Вашою телефонією —
                <br />
                міняти номер не треба
              </p>
              <ul className="mt-5 flex flex-wrap gap-2">
                {TELEPHONY.map((t) => (
                  <li key={t} className="rounded-full bg-white/8 px-3.5 py-2 font-body text-[13px] font-medium text-white/80">
                    {t}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </Reveal>
    </DarkSection>
  );
}
