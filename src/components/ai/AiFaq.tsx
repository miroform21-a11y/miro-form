"use client";

import Image from "next/image";
import { useState } from "react";
import { SectionTag } from "@/components/ui/SectionTag";
import { Reveal } from "@/components/ui/Reveal";
import { TELEGRAM } from "./social";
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
    <section id="faq" className={`${wrap} scroll-mt-6 pt-14 md:pt-[100px] lg:pt-[100px] lg:pb-[100px]`}>
      <div className="grid grid-cols-1 lg:grid-cols-[407px_1fr] lg:gap-[21px]">
        <Reveal className="lg:row-span-2">
          <SectionTag tone="light">FAQ</SectionTag>
          <h2 className="mt-[18px] font-display text-[32px] leading-[1.05] font-bold tracking-[-0.03em] text-ink-2 md:mt-[19px] md:text-[44px] lg:text-[48px]">
            Питання
            <br />
            та відповіді
          </h2>
          <AskCard className="mt-[135px] h-[470px] max-lg:hidden" />
        </Reveal>

        <ul className="mt-[34px] flex flex-col gap-3 md:mt-7 lg:mt-0">
          {faq.map((item, i) => {
            const isOpen = open === i;
            const id = `ai-faq-${i}`;
            return (
              <Reveal as="li" delay={i * 50} key={item.q} className={`rounded-[24px] border-2 transition-colors duration-300 ${isOpen ? "border-lime bg-white" : "border-transparent bg-[#f4f4f2] hover:bg-[#ededeb]"}`}>
                <button
                  type="button"
                  aria-expanded={isOpen}
                  aria-controls={id}
                  onClick={() => setOpen(isOpen ? -1 : i)}
                  className="flex min-h-[83px] w-full items-center gap-0 py-5 pr-3 pl-[14px] text-left md:min-h-[83.5px] md:pr-[22px] md:pl-6 lg:min-h-[82px] lg:pr-6 lg:pl-7"
                >
                  <span className={`w-[36px] shrink-0 font-pixel text-[12px] text-[#8cc700] md:w-[56px] lg:w-[60px] ${isOpen ? "" : "opacity-35"}`}>{String(i + 1).padStart(2, "0")}</span>
                  <span className="max-w-[228px] flex-1 font-display text-[16px] leading-[1.3] font-medium tracking-[-0.01em] text-ink-2 md:max-w-none md:text-[17px]">{item.q}</span>
                  <span className={`ml-3 grid size-[42px] shrink-0 place-items-center rounded-full transition-colors ${isOpen ? "bg-lime" : "bg-white"}`}>
                    <Image src={isOpen ? "/images/ai/faq-minus.svg" : "/images/ai/faq-plus.svg"} alt="" width={16} height={16} />
                  </span>
                </button>
                <div id={id} hidden={!isOpen} className="pr-5 pb-6 pl-[50px] md:pr-[30px] md:pb-7 md:pl-20 lg:pl-[88px]">
                  <p className="max-w-[642px] font-body text-[15px] leading-[1.55] text-ink-2/65 md:text-[15.5px]">{item.a}</p>
                </div>
              </Reveal>
            );
          })}
        </ul>

        <Reveal className="mt-7 lg:hidden">
          <AskCard className="h-[470px] md:h-[300px]" />
        </Reveal>
      </div>
    </section>
  );
}

/** «Ask card»: Telegram question card with the glass render (below the image at 1440 / 390, to the right at 834). */
function AskCard({ className = "" }: { className?: string }) {
  return (
    <div className={`relative overflow-hidden rounded-[24px] bg-ink ${className}`}>
      <div className="relative z-10 px-6 pt-9 md:px-8 lg:px-8">
        <p className="pl-2 font-display text-[20px] leading-[1.1] font-semibold text-white md:pl-0">
          Не знайшли
          <br />
          відповідь?
        </p>
        <p className="mt-3 max-w-[290px] pl-2 font-body text-[15px] leading-[1.5] text-white/80 md:pl-0">Напишіть нам у Telegram — відповімо протягом 15 хвилин.</p>
        <Pill href={TELEGRAM} external className="mt-6 max-md:w-full">
          Поставити питання
        </Pill>
      </div>
      <div className="absolute top-[273px] left-[-1px] h-[199px] w-[352px] overflow-hidden md:top-0 md:right-0 md:left-auto md:h-[300px] md:w-[409px] lg:top-[242px] lg:left-0 lg:h-[231px] lg:w-[409px]">
        <Image src="/images/ai/ask-glass.png" alt="" aria-hidden="true" width={735} height={980} className="absolute top-[-14px] left-0 w-full max-w-none md:top-0 md:h-[461px] md:object-cover lg:top-[-14px] lg:h-auto" />
      </div>
    </div>
  );
}
