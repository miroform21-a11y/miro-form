"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { SectionTag } from "@/components/ui/SectionTag";
import { Honeypot, readHoneypot } from "@/components/ui/Honeypot";
import { socialLinks } from "@/data/navigation";
import { Reveal } from "@/components/ui/Reveal";
import { social } from "./social";
import { routes } from "@/i18n/locale";
import { contactError } from "@/lib/contact";
import { submitLead } from "@/lib/submitLead";
import { PLAN_EVENT, Pill, darkOuter } from "./parts";
import { Parallax } from "./motion";

const tariffs = ["Старт", "Бізнес", "Про", "Ще не знаю"];

const label = "block font-display text-[11px] font-medium tracking-[0.06em] text-white/50";
const input =
  "mt-2.5 h-[60px] w-full rounded-[16px] border bg-white/4 px-5 font-body text-[16px] text-white outline-none transition-colors placeholder:text-white/35 focus:border-lime/70";

/** «DARK 3 · Контакти» (Figma 439:1171): free demo request → /api/lead (Telegram), then the thank-you page. */
export function AiContact() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [contact, setContact] = useState("");
  const [site, setSite] = useState("");
  const [tariff, setTariff] = useState("Бізнес");
  const [errors, setErrors] = useState<{ name?: string; contact?: string }>({});
  const [status, setStatus] = useState<"idle" | "sending" | "error">("idle");
  const sending = useRef(false);

  useEffect(() => {
    const onPlan = (e: Event) => {
      const p = (e as CustomEvent<string>).detail;
      if (tariffs.includes(p)) setTariff(p);
    };
    window.addEventListener(PLAN_EVENT, onPlan);
    return () => window.removeEventListener(PLAN_EVENT, onPlan);
  }, []);

  const onSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (sending.current) return;
    const trap = readHoneypot(e.currentTarget);
    const found: typeof errors = {};
    if (name.trim().length < 2) found.name = "Вкажіть, як до вас звертатися";
    const ce = contactError(contact, "uk");
    if (ce) found.contact = ce;
    setErrors(found);
    if (Object.keys(found).length) return;

    sending.current = true;
    setStatus("sending");
    try {
      const message = ["AI-асистент: безкоштовне демо", `Тариф: ${tariff}`, site.trim() && `Сайт: ${site.trim()}`].filter(Boolean).join("\n");
      await submitLead({ kind: "lead", name: name.trim(), contact: contact.trim(), message }, trap, "uk");
      router.push(routes.uk.thankYou);
    } catch {
      sending.current = false;
      setStatus("error");
    }
  };

  const err = (m?: string) => m && <span className="mt-1.5 block font-body text-[12px] tracking-normal text-[#ff8a70]">{m}</span>;

  return (
    <section id="contact" className={`${darkOuter} scroll-mt-6 pt-14 md:pt-[100px] lg:pt-5`}>
      <div className="relative mx-auto max-w-[1364px] overflow-hidden rounded-[28px] border border-white/8 bg-[#0a0a0a] md:rounded-[40px]">
        {/* background photo + shades (Figma 439:1171) */}
        <div aria-hidden="true" className="pointer-events-none absolute inset-0">
          <Image src="/images/ai/contact-bg.png" alt="" fill sizes="(max-width: 1440px) 100vw, 1364px" className="object-cover opacity-60 lg:opacity-90" />
          <div className="absolute inset-0 bg-[rgba(10,10,10,0.55)] lg:bg-[linear-gradient(90deg,rgba(10,10,10,0.2)_25%,rgba(10,10,10,0.9)_60%)]" />
          <div className="absolute inset-0 bg-[linear-gradient(180deg,#0a0a0a_0%,rgba(10,10,10,0)_13%)]" />
        </div>
        <Parallax speed={0.06} className="absolute top-[482px] left-[11px] w-[814px] max-lg:hidden">
          <Image src="/images/ai/contact-esc.png" alt="" width={1981} height={794} className="w-full" />
        </Parallax>

        <div className="relative grid grid-cols-1 gap-[37px] px-[11px] pt-[39px] pb-[7px] md:gap-[47px] md:px-[39px] md:pt-[55px] md:pb-[41px] lg:grid-cols-[1fr_520px] lg:gap-10 lg:p-[46px] lg:pl-[66px] xl:grid-cols-[1fr_588px]">
          <Reveal className="max-md:px-2 lg:pt-[17px]">
            <SectionTag tone="dark">Контакти</SectionTag>
            <p className="mt-6 font-pixel text-[13px] text-white/60 max-md:hidden">Make the right decision</p>
            <h2 className="mt-[20px] -ml-[0.06em] font-display text-[32px] leading-[1.05] font-bold tracking-[-0.03em] text-white md:mt-[13px] md:text-[46px] lg:mt-5 lg:text-[clamp(46px,4.03vw,58px)]">
              Хочете
              <br />
              асистента
              <br />
              <span className="text-lime">на свій сайт?</span>
            </h2>
            <p className="mt-[19px] font-body text-[15px] leading-[1.55] text-white/90 md:hidden">
              Покажемо демо на вашому сайті.
              <br />
              Відповімо за 15 хвилин.
            </p>
            <p className="mt-[19px] max-w-[460px] font-body text-[17px] leading-[1.55] text-white/90 max-md:hidden lg:mt-6">
              Покажемо безкоштовне демо на вашому сайті. Відповімо протягом 15 хвилин.
            </p>
            <div className="mt-[27px] flex flex-wrap gap-2.5 max-md:hidden lg:mt-8">
              {social.map((l) => (
                <a
                  key={l.label}
                  href={l.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="rounded-full border border-white/30 px-5 py-[14px] font-display text-[12px] font-medium text-white transition-colors hover:border-lime hover:text-lime"
                >
                  {l.label}
                </a>
              ))}
            </div>
          </Reveal>

          <div className="relative">
            <Reveal delay={120} className="relative z-10">
              <form
                onSubmit={onSubmit}
                noValidate
                className="rounded-[32px] border border-white/12 bg-white/5 p-[19px] pt-[25px] backdrop-blur-[10px] md:p-[35px] md:pt-9 lg:p-[38px] lg:pt-9"
              >
                <Honeypot />
                <h3 className="font-display text-[22px] leading-[1.2] font-semibold tracking-[-0.02em] text-white md:text-[26px]">Безкоштовне демо</h3>
                <p className="mt-2 font-body text-[15px] text-white/60 max-md:hidden">Покажемо, як асистент відповідатиме вашим клієнтам.</p>

                <div className="mt-[22px] flex flex-col gap-[18px] md:mt-[26px] md:gap-[14px]">
                  <label className={label}>
                    ІМ&apos;Я
                    <input
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      autoComplete="name"
                      placeholder="Як до вас звертатися"
                      aria-invalid={Boolean(errors.name)}
                      className={`${input} ${errors.name ? "border-[#ff5c39]" : "border-white/14"}`}
                    />
                    {err(errors.name)}
                  </label>
                  <label className={label}>
                    ТЕЛЕФОН АБО TELEGRAM
                    <input
                      value={contact}
                      onChange={(e) => setContact(e.target.value)}
                      autoComplete="tel"
                      placeholder="+380"
                      aria-invalid={Boolean(errors.contact)}
                      className={`${input} ${errors.contact ? "border-[#ff5c39]" : "border-white/14"}`}
                    />
                    {err(errors.contact)}
                  </label>
                  <label className={`${label} max-md:hidden`}>
                    ВАШ САЙТ
                    <input value={site} onChange={(e) => setSite(e.target.value)} inputMode="url" autoComplete="url" placeholder="https://" className={`${input} border-white/14`} />
                  </label>
                  <fieldset className="max-md:hidden">
                    <legend className={label}>ТАРИФ</legend>
                    <div className="mt-2.5 flex flex-wrap gap-2">
                      {tariffs.map((t) => (
                        <button
                          key={t}
                          type="button"
                          aria-pressed={tariff === t}
                          onClick={() => setTariff(t)}
                          className={`rounded-full px-[18px] py-[11px] font-display text-[12px] font-medium transition-colors ${
                            tariff === t ? "border border-lime bg-lime text-ink-2" : "border border-white/30 text-white hover:border-white/60"
                          }`}
                        >
                          {t}
                        </button>
                      ))}
                    </div>
                  </fieldset>
                </div>

                <Consent cls="mt-[34px] max-md:hidden lg:mt-[54px]" />
                <Pill type="submit" disabled={status === "sending"} className="mt-6 w-full max-md:!pl-6 md:mt-4">
                  {status === "sending" ? "Надсилаємо…" : "Отримати демо"}
                </Pill>
                <Consent cls="mt-[14px] md:hidden" />
                {status === "error" && (
                  <p role="alert" className="mt-3 font-body text-[13px] text-[#ff8a70]">
                    Не вдалося надіслати. Спробуйте ще раз або напишіть нам у Telegram.
                  </p>
                )}
              </form>
            </Reveal>
            {/* 390: the esc key sits under the form, slightly tucked behind it */}
            <Image src="/images/ai/contact-esc.png" alt="" aria-hidden="true" width={1981} height={794} className="pointer-events-none relative z-0 -mt-[34px] -ml-[11px] w-[355px] max-w-none translate-y-[34px] md:hidden" />
          </div>
        </div>
      </div>
    </section>
  );
}

function Consent({ cls }: { cls: string }) {
  return (
    <p className={`font-body text-[12px] leading-[1.5] text-white/45 ${cls}`}>
      Натискаючи кнопку, ви погоджуєтеся з{" "}
      <a href={socialLinks.privacy} className="underline underline-offset-2 hover:text-white/70">
        політикою конфіденційності
      </a>
      .
    </p>
  );
}
