"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { SectionTag } from "@/components/ui/SectionTag";
import { Honeypot, readHoneypot } from "@/components/ui/Honeypot";
import { socialLinks } from "@/data/navigation";
import { routes } from "@/i18n/locale";
import { contactError } from "@/lib/contact";
import { submitLead } from "@/lib/submitLead";
import { PLAN_EVENT, Pill, darkOuter } from "./parts";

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

  return (
    <section id="contact" className={`${darkOuter} pt-5 scroll-mt-6`}>
      <div className="relative mx-auto max-w-[1364px] overflow-hidden rounded-[40px] bg-[#0a0a0a] max-md:rounded-[32px]">
        {/* background photo + shades (Figma 439:1171) */}
        <div aria-hidden="true" className="pointer-events-none absolute inset-0">
          <Image src="/images/ai/contact-bg.png" alt="" fill sizes="(max-width: 1440px) 100vw, 1364px" className="object-cover opacity-90 max-lg:opacity-50" />
          <div className="absolute inset-0 bg-[linear-gradient(90deg,rgba(10,10,10,0.2)_25%,rgba(10,10,10,0.9)_60%)] max-lg:bg-[rgba(10,10,10,0.55)]" />
          <div className="absolute inset-0 bg-[linear-gradient(180deg,#0a0a0a_0%,rgba(10,10,10,0)_13%)]" />
          <Image src="/images/ai/contact-esc.png" alt="" width={1981} height={794} className="absolute top-[482px] left-[11px] w-[814px] max-w-none max-lg:hidden" />
        </div>

        <div className="relative grid grid-cols-[1fr_588px] gap-10 p-[46px] pl-[52px] max-xl:grid-cols-[1fr_520px] max-lg:grid-cols-1 max-md:p-5 max-md:pt-10">
          <div className="pt-[42px] max-lg:pt-0">
            <SectionTag tone="dark">Контакти</SectionTag>
            <p className="mt-6 font-pixel text-[13px] text-white/60">Make the right decision</p>
            <h2 className="mt-5 font-display text-[clamp(34px,4.03vw,58px)] leading-[1.05] font-bold tracking-[-0.03em] text-white">
              Хочете
              <br />
              асистента
              <br />
              <span className="text-lime">на свій сайт?</span>
            </h2>
            <p className="mt-6 max-w-[460px] font-body text-[17px] leading-[1.5] text-white/90">
              Покажемо безкоштовне демо на вашому сайті. Відповімо протягом 15 хвилин.
            </p>
            <div className="mt-8 flex flex-wrap gap-2.5">
              {(
                [
                  ["TELEGRAM", socialLinks.telegram],
                  ["WHATSAPP", socialLinks.whatsapp],
                  ["INSTAGRAM", socialLinks.instagram],
                ] as const
              ).map(([t, href]) => (
                <a
                  key={t}
                  href={href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="rounded-full border border-white/30 px-5 py-[14px] font-display text-[12px] font-medium text-white transition-colors hover:border-lime hover:text-lime"
                >
                  {t}
                </a>
              ))}
            </div>
          </div>

          <form
            onSubmit={onSubmit}
            noValidate
            className="relative rounded-[32px] border border-white/12 bg-white/5 p-[39px] backdrop-blur-[10px] max-sm:p-6"
          >
            <Honeypot />
            <h3 className="font-display text-[26px] leading-[1.2] font-semibold text-white">Безкоштовне демо</h3>
            <p className="mt-2 font-body text-[15px] text-white/60">Покажемо, як асистент відповідатиме вашим клієнтам.</p>

            <div className="mt-7 flex flex-col gap-5">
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
                {errors.name && <span className="mt-1.5 block font-body text-[12px] tracking-normal text-[#ff8a70]">{errors.name}</span>}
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
                {errors.contact && <span className="mt-1.5 block font-body text-[12px] tracking-normal text-[#ff8a70]">{errors.contact}</span>}
              </label>
              <label className={label}>
                ВАШ САЙТ
                <input value={site} onChange={(e) => setSite(e.target.value)} inputMode="url" autoComplete="url" placeholder="https://" className={`${input} border-white/14`} />
              </label>
              <fieldset>
                <legend className={label}>ТАРИФ</legend>
                <div className="mt-2.5 flex flex-wrap gap-2">
                  {tariffs.map((t) => (
                    <button
                      key={t}
                      type="button"
                      aria-pressed={tariff === t}
                      onClick={() => setTariff(t)}
                      className={`rounded-full px-[18px] py-3 font-display text-[13px] font-medium transition-colors ${
                        tariff === t ? "bg-lime text-ink-2" : "border border-white/14 text-white/80 hover:border-white/40"
                      }`}
                    >
                      {t}
                    </button>
                  ))}
                </div>
              </fieldset>
            </div>

            <p className="mt-6 font-body text-[12px] leading-[1.5] text-white/45">
              Натискаючи кнопку, ви погоджуєтеся з{" "}
              <a href={socialLinks.privacy} className="underline underline-offset-2 hover:text-white/70">
                політикою конфіденційності
              </a>
              .
            </p>
            <Pill type="submit" disabled={status === "sending"} className="mt-4 w-full">
              {status === "sending" ? "Надсилаємо…" : "Отримати демо"}
            </Pill>
            {status === "error" && (
              <p role="alert" className="mt-3 font-body text-[13px] text-[#ff8a70]">
                Не вдалося надіслати. Спробуйте ще раз або напишіть нам у Telegram.
              </p>
            )}
          </form>
        </div>
      </div>
    </section>
  );
}
