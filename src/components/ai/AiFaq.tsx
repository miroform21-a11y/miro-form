"use client";

import Image from "next/image";
import { useState } from "react";
import { SectionTag } from "@/components/ui/SectionTag";
import { socialLinks } from "@/data/navigation";
import { Pill, wrap } from "./parts";

const faq: { q: string; a: string }[] = [
  {
    q: "На яких сайтах працює асистент?",
    a: "Framer, Webflow, WordPress, Shopify, Next.js або звичайний HTML. Ми додаємо один рядок коду — дизайн сайту не змінюється.",
  },
  {
    q: "Звідки він знає про мій бізнес?",
    a: "Ви надсилаєте ціни, умови й відповіді на часті питання — ми збираємо з них базу знань і перевіряємо відповіді перед запуском. Асистент відповідає тільки з неї.",
  },
  {
    q: "Що, якщо він не знає відповіді?",
    a: "Він не вигадує. Чесно каже, що уточнить, бере контакт клієнта і передає питання вам у Telegram — а ми додаємо відповідь у базу.",
  },
  {
    q: "Хто бачить історію чатів?",
    a: "Тільки ви — у своєму кабінеті. Там можна шукати по розмовах, фільтрувати заявки й вивантажувати їх в Excel. На тарифі «Старт» історія зберігається 30 днів, на «Бізнес» і «Про» — рік.",
  },
  {
    q: "Що буде, якщо чатів більше за ліміт?",
    a: "Асистент не вимкнеться посеред місяця. Ми попередимо заздалегідь і запропонуємо перейти на більший тариф.",
  },
  {
    q: "Чи безпечні дані моїх клієнтів?",
    a: "Так. Контакти й переписку бачите тільки ви, з'єднання захищене. Ми не продаємо дані й не використовуємо їх для реклами.",
  },
];

/** FAQ (Figma 439:1120..439:1165): accordion, first item open; «Не знайшли відповідь?» card on the left. */
export function AiFaq() {
  const [open, setOpen] = useState(0);
  return (
    <section id="faq" className={`${wrap} pt-[100px] pb-[100px] scroll-mt-6 max-md:pt-16 max-md:pb-16`}>
      <div className="grid grid-cols-[407px_1fr] gap-[21px] max-lg:grid-cols-1 max-lg:gap-10">
        <div>
          <SectionTag tone="light">FAQ</SectionTag>
          <h2 className="mt-[19px] font-display text-[clamp(32px,3.33vw,48px)] leading-[1.05] font-bold tracking-[-0.03em] text-ink-2">
            Питання
            <br />
            та відповіді
          </h2>
          <div className="relative mt-[135px] h-[470px] overflow-hidden rounded-[24px] bg-ink p-8 max-lg:mt-8 max-lg:hidden">
            <p className="font-display text-[20px] leading-[1.1] font-semibold text-white">
              Не знайшли
              <br />
              відповідь?
            </p>
            <p className="mt-3 max-w-[300px] font-body text-[15px] leading-[1.5] text-white/80">Напишіть нам у Telegram — відповімо протягом 15 хвилин.</p>
            <Pill href={socialLinks.telegram} external className="relative z-10 mt-6">
              Поставити питання
            </Pill>
            <div className="absolute top-[242px] left-0 h-[231px] w-[409px] overflow-hidden">
              <Image src="/images/ai/ask-glass.png" alt="" aria-hidden="true" width={735} height={980} className="absolute top-[-14px] left-0 w-[409px] max-w-none" />
            </div>
          </div>
        </div>

        <ul className="flex flex-col gap-3 lg:pt-[54px]">
          {faq.map((item, i) => {
            const isOpen = open === i;
            const id = `ai-faq-${i}`;
            return (
              <li key={item.q} className={`rounded-[24px] transition-colors ${isOpen ? "border-2 border-lime bg-white" : "border-2 border-transparent bg-[#f4f4f2]"}`}>
                <button
                  type="button"
                  aria-expanded={isOpen}
                  aria-controls={id}
                  onClick={() => setOpen(isOpen ? -1 : i)}
                  className="flex min-h-[82px] w-full items-center gap-6 px-[30px] py-5 text-left max-sm:gap-4 max-sm:px-5"
                >
                  <span className={`font-pixel text-[12px] text-[#8cc700] ${isOpen ? "" : "opacity-35"}`}>{String(i + 1).padStart(2, "0")}</span>
                  <span className="flex-1 font-display text-[17px] leading-[1.3] font-medium tracking-[-0.01em] text-ink-2 max-sm:text-[15px]">{item.q}</span>
                  <span className={`grid size-[42px] shrink-0 place-items-center rounded-full ${isOpen ? "bg-lime" : "bg-white"}`}>
                    <Image src={isOpen ? "/images/ai/faq-minus.svg" : "/images/ai/faq-plus.svg"} alt="" width={16} height={16} />
                  </span>
                </button>
                <div id={id} hidden={!isOpen} className="pr-[30px] pb-7 pl-[90px] max-sm:pr-5 max-sm:pl-5">
                  <p className="max-w-[640px] font-body text-[15.5px] leading-[1.55] text-ink-2/65">{item.a}</p>
                </div>
              </li>
            );
          })}
          <li className="lg:hidden">
            <div className="rounded-[24px] bg-ink p-6">
              <p className="font-display text-[20px] leading-[1.1] font-semibold text-white">Не знайшли відповідь?</p>
              <p className="mt-3 font-body text-[15px] leading-[1.5] text-white/80">Напишіть нам у Telegram — відповімо протягом 15 хвилин.</p>
              <Pill href={socialLinks.telegram} external className="mt-5">
                Поставити питання
              </Pill>
            </div>
          </li>
        </ul>
      </div>
    </section>
  );
}
