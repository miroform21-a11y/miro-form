import Image from "next/image";
import { Reveal } from "@/components/ui/Reveal";
import { SectionHead, wrap } from "./parts";

const alt = "Запуск за 4 кроки: бриф, навчання, демо, запуск; кабінет з розмовами та заявками; один рядок коду на будь-якому сайті";

/** «Запуск + кабінет» (Figma 469:14): timeline + cabinet + install snippet; each frame's board is exported as is. */
export function AiLaunch() {
  return (
    <section id="launch" className={`${wrap} scroll-mt-6 pt-14 md:pt-[100px] lg:pt-[60px] lg:pb-5`}>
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
        titleClassName="max-md:!text-[27px]"
        lead="Ви присилаєте ціни й відповіді на часті питання — ми налаштовуємо асистента й додаємо один рядок коду на сайт."
        leadMobile={null}
        leadWidth={317}
        leadWidthTablet={490}
        className="lg:pr-[63px]"
      />
      <Reveal className="mt-7 md:mt-[65px] lg:mt-14">
        <Image src="/images/ai/launch-board-m.svg" alt={alt} width={350} height={1068} className="h-auto w-full md:hidden" />
        <Image src="/images/ai/launch-board-t.svg" alt={alt} width={754} height={1019} className="h-auto w-full max-md:hidden lg:hidden" />
        <Image src="/images/ai/launch-board.svg" alt={alt} width={1260} height={754} className="h-auto w-full max-lg:hidden" />
      </Reveal>
    </section>
  );
}
