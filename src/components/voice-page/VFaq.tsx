"use client";

import Image from "next/image";
import { useState } from "react";
import { SectionTag } from "@/components/ui/SectionTag";
import { Reveal } from "@/components/ui/Reveal";
import { TELEGRAM } from "@/components/ai/social";
import { DarkSection, Pill } from "./parts";

export const VOICE_FAQ = [
  {
    q: "Як клієнт потрапляє на асистента?",
    qM: "Як клієнт потрапляє\nна асистента?",
    a: "Через переадресацію з вашого номера — коли зайнято, не берете або неробочий час. Або на новий номер. Свій номер міняти не треба.",
  },
  {
    q: "Звідки він знає послуги й вільний час?",
    qM: "Звідки він знає послуги\nй вільний час?",
    a: "Послуги й ціни беремо з вашого сайту або прайсу, графік — з вашого календаря. Змінили ціну чи вихідний — асистент одразу говорить по-новому.",
  },
  {
    q: "Що, якщо він не знає відповіді?",
    qM: "Що, якщо він не знає\nвідповіді?",
    a: "Не вигадує. Записує питання й контакт клієнта та надсилає вам — ви передзвоните, коли буде зручно.",
  },
  {
    q: "Клієнти не здогадаються, що це AI?",
    qM: "Клієнти не\nздогадаються, що це AI?",
    a: "Голос живий, з правильними наголосами й паузами. Якщо клієнт спитає, асистент чесно скаже, що він віртуальний помічник, — а клієнтам важливіше, що їх записали за хвилину.",
  },
  {
    q: "Що буде, коли закінчаться хвилини?",
    qM: "Що буде, коли\nзакінчаться хвилини?",
    a: "Асистент працює далі, понад пакет — 8 грн за хвилину. Попередимо заздалегідь, щоб ви могли перейти на більший тариф.",
  },
  {
    q: "Чи можна послухати розмови?",
    qM: "Чи можна послухати\nрозмови?",
    a: "Так. У кабінеті — аудіо й текст кожного дзвінка: хто дзвонив, що питав і на коли записався.",
  },
];

/** FAQ (Figma 575:498…575:547, 591:394): accordion on the dark page, first item open; «Не знайшли відповідь?» card. */
export function VFaq() {
  const [open, setOpen] = useState(0);
  return (
    <DarkSection id="faq" className="pt-14 md:pt-[100px]">
      <div className="grid grid-cols-1 lg:grid-cols-[407px_1fr] lg:gap-[21px]">
        <Reveal className="lg:row-span-2">
          <SectionTag tone="dark">FAQ</SectionTag>
          <h2 className="mt-[18px] font-display text-[32px] leading-[1.05] font-bold tracking-[-0.03em] text-white md:mt-[19px] md:text-[44px] lg:text-[48px]">
            Питання
            <br />
            та відповіді
          </h2>
          <AskCard className="mt-[135px] h-[470px] max-lg:hidden" />
        </Reveal>

        <ul className="mt-[34px] flex flex-col gap-3 md:mt-7 lg:mt-0">
          {VOICE_FAQ.map((item, i) => {
            const isOpen = open === i;
            const id = `voice-faq-${i}`;
            return (
              <Reveal as="li" delay={i * 50} key={item.q} className={`rounded-[24px] border-2 transition-colors duration-300 ${isOpen ? "border-lime bg-[#121212]" : "border-transparent bg-white/5 hover:bg-white/8"}`}>
                <button
                  type="button"
                  aria-expanded={isOpen}
                  aria-controls={id}
                  onClick={() => setOpen(isOpen ? -1 : i)}
                  className="flex min-h-[83px] w-full items-center py-5 pr-3 pl-3 text-left md:pr-[22px] md:pl-6 lg:pr-6 lg:pl-7"
                >
                  <span className={`w-[30px] shrink-0 font-pixel text-[11px] text-lime md:w-[56px] md:text-[12px] lg:w-[60px] ${isOpen ? "" : "opacity-35"}`}>{String(i + 1).padStart(2, "0")}</span>
                  <span className="flex-1 font-display text-[14px] leading-[1.3] font-medium tracking-[-0.01em] text-white md:text-[17px]">
                    <span className="whitespace-pre-line md:hidden">{item.qM}</span>
                    <span className="max-md:hidden">{item.q}</span>
                  </span>
                  <span className={`ml-2 grid size-9 shrink-0 md:ml-3 md:size-[42px] place-items-center rounded-full transition-[background-color,transform] duration-300 ${isOpen ? "rotate-180 bg-lime text-ink-2" : "bg-white/10 text-white"}`} aria-hidden="true">
                    <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
                      <path d="M1 7h12" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
                      {!isOpen && <path d="M7 1v12" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />}
                    </svg>
                  </span>
                </button>
                <div id={id} className={`grid transition-[grid-template-rows] duration-400 ease-(--ease-smooth) ${isOpen ? "grid-rows-[1fr]" : "grid-rows-[0fr]"}`}>
                  <div className="overflow-hidden" inert={!isOpen}>
                    <p className="max-w-[642px] pr-5 lg:max-w-[758px] pb-6 pl-[42px] font-body text-[15px] leading-[1.55] text-white/62 md:pr-[30px] md:pb-7 md:pl-20 md:text-[15.5px] lg:pl-[88px]">{item.a.replace(/ (\S+)$/, "\u00a0$1")}</p>
                  </div>
                </div>
              </Reveal>
            );
          })}
        </ul>

        <Reveal className="mt-7 lg:hidden">
          <AskCard className="h-[470px] md:h-[300px]" />
        </Reveal>
      </div>
    </DarkSection>
  );
}

function AskCard({ className = "" }: { className?: string }) {
  return (
    <div className={`relative overflow-hidden rounded-[24px] bg-[#161616] ring-1 ring-white/8 ${className}`}>
      <div className="relative z-10 px-6 pt-9 md:px-8">
        <p className="pl-2 font-display text-[20px] leading-[1.1] font-semibold text-white md:pl-0">
          Не знайшли
          <br />
          відповідь?
        </p>
        <p className="mt-3 max-w-[290px] pl-2 font-body text-[15px] leading-[1.5] text-white/75 md:pl-0">Напишіть нам у Telegram — відповімо протягом 15 хвилин.</p>
        <Pill href={TELEGRAM} external className="mt-6 max-md:w-full">
          Поставити питання
        </Pill>
      </div>
      <div className="absolute top-[273px] right-0 left-0 h-[199px] overflow-hidden md:top-0 md:right-0 md:left-auto md:h-[300px] md:w-[409px] lg:top-[242px] lg:left-0 lg:h-[231px] lg:w-[409px]">
        <div aria-hidden="true" className="absolute inset-y-0 left-0 z-10 hidden w-24 bg-gradient-to-r from-[#161616] to-transparent md:block lg:hidden" />
        <Image src="/images/ai/ask-glass.png" alt="" aria-hidden="true" width={735} height={980} className="absolute top-[-14px] left-[-1%] w-[102%] max-w-none md:top-0 md:left-0 md:h-[461px] md:w-full md:object-cover lg:top-[-14px] lg:left-[-18%] lg:h-auto lg:w-[118%]" />
      </div>
    </div>
  );
}
