import Image from "next/image";
import { LiveChat } from "./LiveChat";
import { Reveal } from "@/components/ui/Reveal";
import type { Locale } from "@/i18n/locale";
import { SectionHead, darkInner, darkOuter, darkRadius } from "./parts";

/** «Зміни без програміста» (Figma 479:2015): dark sheet, editor mock on the left, live assistant on the right. */
export function AiChanges({ locale = "uk" }: { locale?: Locale }) {
  const en = locale === "en";
  return (
    <section id="how" data-agent-hide="" className={`${darkOuter} scroll-mt-6 pt-14 md:pt-[100px] lg:pt-10 lg:pb-5`}>
      <div className={`relative overflow-hidden bg-ink pt-10 pb-5 md:pt-14 md:pb-10 lg:pt-[60px] lg:pb-[60px] ${darkRadius} ${darkInner}`}>
        <SectionHead
          tone="dark"
          tag={en ? "No developer needed" : "Зміни без програміста"}
          title={
            en ? (
              <>
                New price — <span className="max-md:hidden">the bot</span>
                <br />
                <span className="max-md:hidden">knows it </span>in 2 minutes
              </>
            ) : (
              <>
                Нова ціна — <span className="max-md:hidden">асистент</span>
                <br />
                <span className="max-md:hidden">знає </span>за 2 хвилини
              </>
            )
          }
          titleClassName="md:!text-[44px] lg:!text-[56px]"
          hideTagMobile
          lead={en ? "Prices, deals, hours and tone — update them in your dashboard or with one message to us. No developer, no waiting." : "Ціни, акції, графік і тон — оновлюєте у кабінеті або одним повідомленням нам. Без програміста й без очікування."}
          leadMobile={
            en ? (
              <>
                Prices, deals and hours — one
                <br />
                message, no developer.
              </>
            ) : (
              <>
                Ціни, акції й графік — одним
                <br />
                повідомленням, без програміста.
              </>
            )
          }
        />

        <div className="mt-8 grid grid-cols-1 gap-4 md:mt-[44px] lg:mt-14 lg:grid-cols-2 lg:gap-5">
          <Reveal className="overflow-hidden rounded-[42px] max-md:hidden lg:rounded-[36.5px]">
            <Image src={en ? "/images/ai/editor-canvas-en.svg" : "/images/ai/editor-canvas.svg"} alt={en ? "Assistant editor: updating a price in the knowledge base" : "Редактор асистента: оновлення ціни в базі знань"} width={620} height={712} className="h-auto w-full" />
          </Reveal>

          <Reveal delay={80} id="live-chat" className="scroll-mt-24 pt-[23px] md:rounded-[32px] md:border md:border-white/8 md:bg-white/6 md:rounded-[37px] md:p-[45px] lg:rounded-[32px] lg:p-[39px]">
            <p className="flex items-center gap-2.5 font-pixel text-[10px] text-lime max-md:px-2">
              <span className="size-2 rounded-full bg-lime shadow-[0_0_12px_#aeee05]" />
              {en ? "LIVE EXAMPLE" : "ЖИВИЙ ПРИКЛАД"}
            </p>
            <h3 className="mt-4 font-display text-[21px] leading-[1.2] font-semibold text-white max-md:px-2 md:mt-5 md:text-[28px] lg:mt-4 lg:text-[24px]">
              {en ? "Ask the assistant" : "Спитайте асистента"}
              <br />
              {en ? "anything" : "що завгодно"}
            </h3>
            <p className="mt-[11px] max-w-[290px] font-body text-[14px] leading-[1.5] text-white/60 max-md:px-2 md:mt-4 md:max-w-[460px] md:text-[17.5px] lg:mt-3 lg:max-w-[400px] lg:text-[15px]">
              <span className="md:hidden">{en ? "A real assistant — it answers live, just like on our clients’ sites." : "Справжній асистент — відповідає наживо, як на сайтах клієнтів."}</span>
              <span className="max-md:hidden">{en ? "This is a real assistant, not a picture — it answers live, just like on our clients’ sites." : "Це справжній асистент, а не картинка — він відповідає наживо, як на сайтах наших клієнтів."}</span>
            </p>
            <div className="mt-5 max-md:-mx-2 md:mt-7 lg:mt-6">
              <LiveChat locale={locale} />
            </div>
            <p className="mt-[18px] font-pixel text-[9px] text-white/40 max-md:px-0 md:mt-6 md:text-[10.5px] lg:mt-[22px] lg:text-[9px]">{en ? "↑ TYPE — IT’S A LIVE CHAT" : "↑ ПИШІТЬ — ЦЕ ЖИВИЙ ЧАТ"}</p>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
