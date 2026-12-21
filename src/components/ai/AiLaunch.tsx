import Image from "next/image";
import { SectionHead, wrap } from "./parts";

/** «Запуск + кабінет» (Figma 469:14): timeline + cabinet + install snippet, exported as one board. */
export function AiLaunch() {
  return (
    <section id="launch" className={`${wrap} pt-[60px] pb-5 scroll-mt-6`}>
      <SectionHead
        tone="light"
        tag="Запуск"
        title={
          <>
            Запуск за добу.
            <br />
            Розмови — під рукою
          </>
        }
        lead="Ви присилаєте ціни й відповіді на часті питання — ми налаштовуємо асистента й додаємо один рядок коду на сайт."
        leadWidth={317}
        className="lg:pr-[63px]"
      />
      <div className="mt-14 max-lg:-mx-[clamp(20px,6.25vw,90px)] max-lg:overflow-x-auto max-lg:px-[clamp(20px,6.25vw,90px)] max-lg:[scrollbar-width:none]">
        <Image
          src="/images/ai/launch-board.svg"
          alt="Запуск за 4 кроки: бриф, навчання, демо, запуск; кабінет з розмовами та заявками; один рядок коду на будь-якому сайті"
          width={1260}
          height={754}
          className="h-auto w-full max-lg:w-[960px] max-lg:max-w-none"
        />
      </div>
    </section>
  );
}
