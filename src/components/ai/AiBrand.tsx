import Image from "next/image";
import type { ReactNode } from "react";
import { SectionHead, wrap } from "./parts";
import { Carousel } from "./Carousel";
import { ScaleBox } from "./motion";
import type { Locale } from "@/i18n/locale";

type Brand = {
  name: string;
  initials: string;
  bg: string;
  dark: boolean;
  accent: string;
  accentText: string;
  online: string;
  avatarText: string;
  hello: string;
  ask: string;
  answer: ReactNode;
  hex: string;
  tone: string;
  selected?: boolean;
};

const brandsUk: Brand[] = [
  {
    name: "Марія · beauty-студія",
    initials: "М",
    bg: "linear-gradient(180deg,#ffb6a5 0%,#ffefeb 62%,#fff 80%,#fff 100%)",
    dark: true,
    accent: "#ff5c39",
    accentText: "#fff",
    online: "#ff5c39",
    avatarText: "#fff",
    hello: "Вітаю! Підкажу ціни й вільні вікна для запису.",
    ask: "Є час на манікюр у суботу?",
    answer: (
      <>
        <b>Субота:</b> 11:00, 14:30 і 17:00. Записати вас?
      </>
    ),
    hex: "#FF5C39",
    tone: "Дружній тон",
  },
  {
    name: "Дентал Плюс",
    initials: "D+",
    bg: "linear-gradient(180deg,#abc0ff 0%,#ecf1ff 62%,#fff 80%,#fff 100%)",
    dark: false,
    accent: "#3d6bff",
    accentText: "#fff",
    online: "#33994d",
    avatarText: "#fff",
    hello: "Добрий день! Я онлайн-адміністратор клініки.",
    ask: "Скільки коштує чистка зубів?",
    answer: (
      <>
        Професійна гігієна — <b>від 1 200 грн</b>, 60 хвилин. Підібрати час?
      </>
    ),
    hex: "#4573FF",
    tone: "Діловий тон",
    selected: true,
  },
  {
    name: "Оля · меблевий салон",
    initials: "О",
    bg: "linear-gradient(180deg,#dbf78e 0%,#f7fde6 62%,#fff 80%,#fff 100%)",
    dark: true,
    accent: "#aeee05",
    accentText: "#050505",
    online: "#aeee05",
    avatarText: "#050505",
    hello: "Вітаю! Я Оля. Підкажу ціни, розміри й терміни виготовлення.",
    ask: "Скільки коштує ліжко 160×200?",
    answer: (
      <>
        <b>«Сканді» 160×200</b> — від 18 900 грн, 14 днів. Підібрати матрац?
      </>
    ),
    hex: "#AEEE05",
    tone: "Турботливий тон",
  },
];

const brandsEn: Brand[] = [
  {
    ...brandsUk[0],
    name: "Maria · beauty studio",
    initials: "M",
    hello: "Hi! I can share prices and open slots for booking.",
    ask: "Any slots for nails on Saturday?",
    answer: (
      <>
        <b>Saturday:</b> 11:00, 2:30 and 5:00 pm. Shall I book you?
      </>
    ),
    tone: "Friendly tone",
  },
  {
    ...brandsUk[1],
    name: "Dental Plus",
    hello: "Good afternoon! I'm the clinic's online assistant.",
    ask: "How much is a teeth cleaning?",
    answer: (
      <>
        Professional cleaning — <b>from $120</b>, 60 minutes. Shall I find a time?
      </>
    ),
    tone: "Formal tone",
  },
  {
    ...brandsUk[2],
    name: "Olivia · furniture store",
    initials: "O",
    hello: "Hi! I'm Olivia. I can help with prices, sizes and lead times.",
    ask: "How much is a queen bed?",
    answer: (
      <>
        <b>Scandi queen bed</b> — from $890, 14 days. Need a mattress too?
      </>
    ),
    tone: "Caring tone",
  },
];

const W = {
  uk: { online: "● онлайн 24/7", input: "Напишіть питання…", color: "Ваш колір", carousel: "Приклади асистентів під бренд" },
  en: { online: "● online 24/7", input: "Type your question…", color: "Your color", carousel: "Brand-styled assistant examples" },
} as const;

function SendIcon({ color }: { color: string }) {
  return (
    <svg width="15" height="15" viewBox="0 0 16 16" fill="none" aria-hidden="true">
      <path d="M8 12.5V3.5M8 3.5L4 7.5M8 3.5L12 7.5" stroke={color} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

/** A static brand-styled chat widget preview (Figma «Chat widget — …», 300×417). */
function Widget({ b, w }: { b: Brand; w: (typeof W)[keyof typeof W] }) {
  const fg = b.dark ? "text-white" : "text-[#050505]";
  const bubble = b.dark ? "bg-[#1c1c1c] text-white" : "bg-[#f0f0f0] text-[#050505]";
  return (
    <div
      className={`relative flex h-[417px] w-[300px] flex-col overflow-hidden rounded-[23px] border shadow-[0_20px_50px_rgba(0,0,0,0.18)] ${b.dark ? "border-white/14 bg-[#0d0d0d]" : "border-[#050505]/8 bg-white"}`}
    >
      <div className={`flex h-[62.5px] items-center gap-[10px] border-b px-[14px] ${b.dark ? "border-white/8" : "border-[#050505]/8"}`}>
        <span className="grid size-[33px] place-items-center rounded-full font-display text-[10.8px] font-bold" style={{ background: b.accent, color: b.avatarText }}>
          {b.initials}
        </span>
        <span className="flex flex-col gap-[3px]">
          <span className={`font-display text-[11.7px] font-semibold ${fg}`}>{b.name}</span>
          <span className="font-body text-[9.6px]" style={{ color: b.online }}>
            {w.online}
          </span>
        </span>
      </div>
      <div className="flex flex-col gap-[15px] px-[12.5px] pt-[15px] font-body text-[11.25px] leading-[1.42] [&_b]:font-bold">
        <p className={`w-fit max-w-[232px] rounded-[15px] px-[11.7px] py-[9.2px] ${bubble}`}>{b.hello}</p>
        <p className="ml-auto w-fit rounded-[15px] px-[11.7px] py-[9.2px] whitespace-nowrap" style={{ background: b.accent, color: b.accentText }}>
          {b.ask}
        </p>
        <p className={`w-fit max-w-[232px] rounded-[15px] px-[11.7px] py-[9.2px] ${bubble}`}>{b.answer}</p>
      </div>
      <div className="mt-auto flex items-center gap-[9px] px-[12.5px] pb-[26px]">
        <span className={`flex h-[38px] flex-1 items-center rounded-full border px-[15px] font-body text-[10.8px] ${b.dark ? "border-white/12 bg-white/5 text-white/45" : "border-[#050505]/12 bg-[#050505]/5 text-[#050505]/45"}`}>
          {w.input}
        </span>
        <span className="grid size-[37px] place-items-center rounded-full" style={{ background: b.accent }}>
          <SendIcon color={b.accentText} />
        </span>
      </div>
    </div>
  );
}

/** «Під ваш бренд (градієнт)» (Figma 463:290): three brand-styled widgets, the middle one "selected"; a carousel below 1024. */
export function AiBrand({ locale = "uk" }: { locale?: Locale }) {
  const en = locale === "en";
  const w = W[locale];
  const brands = en ? brandsEn : brandsUk;
  return (
    <section className={`${wrap} pt-14 md:pt-[100px] lg:pt-[90px] lg:pb-[66px]`}>
      <SectionHead
        tone="light"
        tag={en ? "Your brand" : "Під ваш бренд"}
        title={
          en ? (
            <>
              Looks like your
              <br />
              site, not a template
            </>
          ) : (
            <>
              Схожий на ваш
              <br />
              сайт, <span className="max-md:hidden">а </span>не на шаблон
            </>
          )
        }
        lead={en ? "Color, avatar, name and manner of speaking — all on brand. Nobody will guess it's an off-the-shelf service." : "Колір, аватар, ім'я та манера спілкування — під ваш бренд. Ніхто не здогадається, що це готовий сервіс."}
        leadMobile={
          en ? (
            <>
              Color, avatar, name and tone —
              <br />
              all on brand.
            </>
          ) : (
            <>
              Колір, аватар, ім&apos;я й манера —
              <br />
              під ваш бренд.
            </>
          )
        }
        leadWidth={305}
        className="lg:pr-[75px]"
      />
      <Carousel en={en} label={w.carousel} start={1} className="mt-10 lg:mt-14">
        {brands.map((b) => (
          <ScaleBox key={b.name} w={404} h={600} className="rounded-[23px] border border-[#050505]/7 md:rounded-[26px] lg:rounded-[32px]" style={{ background: b.bg }}>
            <div className="absolute top-[43px] left-1/2 -translate-x-1/2">
              <Widget b={b} w={w} />
              {b.selected && (
                <>
                  <span aria-hidden="true" className="pointer-events-none absolute -inset-[6px] border-[1.5px] border-[#8cc700]">
                    {["-top-1 -left-1", "-top-1 -right-1", "-bottom-1 -left-1", "-right-1 -bottom-1"].map((p) => (
                      <span key={p} className={`absolute size-2 border-[1.5px] border-[#8cc700] bg-white ${p}`} />
                    ))}
                  </span>
                  <Image src="/images/ai/cursor.svg" alt="" width={20} height={20} className="pointer-events-none absolute top-[54px] left-[206px]" />
                  <span className="absolute top-[72px] left-[224px] rounded-full bg-lime px-[14px] py-[9px] font-display text-[11px] font-medium whitespace-nowrap text-ink-2">{w.color}</span>
                </>
              )}
            </div>
            <div className="absolute bottom-[90px] left-[31px] translate-y-full">
              <p className="font-display text-[16px] font-semibold tracking-[-0.01em] text-ink-2">{b.name}</p>
              <div className="mt-[13px] flex items-center gap-[10px]">
                <span className="size-7 rounded-full" style={{ background: b.hex }} />
                <span className="rounded-full bg-[#f4f4f2] px-[14px] py-[9px] font-display text-[11px] font-medium text-ink-2">{b.hex}</span>
                <span className="rounded-full bg-[#f4f4f2] px-[14px] py-[9px] font-display text-[11px] font-medium text-ink-2">{b.tone}</span>
              </div>
            </div>
          </ScaleBox>
        ))}
      </Carousel>
    </section>
  );
}
