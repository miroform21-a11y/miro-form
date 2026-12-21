import Image from "next/image";
import { LiveChat } from "./LiveChat";
import { SectionHead, darkInner, darkOuter } from "./parts";

/** «Зміни без програміста» (Figma 479:2015): dark sheet, editor mock on the left, live assistant on the right. */
export function AiChanges() {
  return (
    <section id="how" className={`${darkOuter} pt-10 pb-5 scroll-mt-6`}>
      <div className={`relative overflow-hidden rounded-[48px] bg-ink pt-[60px] pb-[60px] max-md:rounded-[32px] ${darkInner}`}>
        <SectionHead
          tone="dark"
          tag="Зміни без програміста"
          title={
            <>
              Нова ціна — асистент
              <br />
              знає за 2 хвилини
            </>
          }
          titleClassName="lg:text-[clamp(32px,3.9vw,56px)]"
          lead="Ціни, акції, графік і тон — оновлюєте у кабінеті або одним повідомленням нам. Без програміста й без очікування."
        />

        <div className="mt-14 grid grid-cols-2 gap-5 max-lg:grid-cols-1">
          <div className="overflow-hidden rounded-[32px] max-lg:mx-auto max-lg:w-full max-lg:max-w-[620px]">
            <Image src="/images/ai/editor-canvas.svg" alt="Редактор асистента: оновлення ціни в базі знань" width={620} height={712} className="h-auto w-full" />
          </div>

          <div id="live-chat" className="scroll-mt-24 rounded-[32px] border border-white/8 bg-white/6 p-10 max-lg:mx-auto max-lg:w-full max-lg:max-w-[620px] max-sm:p-4">
            <p className="flex items-center gap-2.5 font-pixel text-[10px] text-lime">
              <span className="size-2 rounded-full bg-lime shadow-[0_0_12px_#aeee05]" />
              ЖИВИЙ ПРИКЛАД
            </p>
            <h3 className="mt-4 font-display text-[24px] leading-[1.2] font-semibold text-white max-sm:text-[21px]">
              Спитайте асистента
              <br />
              що завгодно
            </h3>
            <p className="mt-3 max-w-[500px] font-body text-[15px] leading-[1.5] text-white/60">
              Це справжній асистент, а не картинка — він відповідає наживо, як на сайтах наших клієнтів.
            </p>
            <div className="mt-6">
              <LiveChat />
            </div>
            <p className="mt-5 text-center font-pixel text-[9px] text-white/40">↑ ПИШІТЬ — ЦЕ ЖИВИЙ ЧАТ</p>
          </div>
        </div>
      </div>
    </section>
  );
}
