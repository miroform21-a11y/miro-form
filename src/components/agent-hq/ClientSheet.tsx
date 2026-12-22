"use client";

import { useEffect, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { PLANS, PLAN_IDS, TRIAL_DAYS, monthlyPrice, type PlanId } from "@/agent/plans";
import { DEFAULT_CONFIG, EMPTY_OWNER, type AgentClient, type Conversation, type Payment } from "@/server/agent/types";
import type { ClientMonth } from "@/server/agent/summary";
import { deleteClient, issueKey, recordPayment, revokeKey, saveClient, searchConversations, setBlocked, setTrial } from "@/app/admin/agent/actions";
import { AssistantForm } from "@/components/agent-ui/AssistantForm";
import { Btn, Card, CopyBox, Field, Input, Kpi, Meter, Select, Sheet, StateBadge, Textarea, cx, fmtDay, money, num } from "@/components/agent-ui/kit";
import { ConversationList, stateText } from "@/components/agent-ui/conversations";

export const newClient = (): AgentClient => ({
  id: "",
  slug: "",
  name: "",
  origins: [],
  plan: "start",
  status: "trial",
  trialUntil: null,
  paidUntil: null,
  priceUah: null,
  internal: false,
  owner: { ...EMPTY_OWNER },
  notes: "",
  config: { ...DEFAULT_CONFIG, greeting: { ...DEFAULT_CONFIG.greeting }, chips: { uk: [...DEFAULT_CONFIG.chips.uk], en: [...DEFAULT_CONFIG.chips.en] } },
  tgChatId: null,
  hasCabinetKey: false,
  createdAt: "",
  updatedAt: "",
});

const slugFrom = (s: string) =>
  s
    .toLowerCase()
    .replace(/^https?:\/\//, "")
    .replace(/^www\./, "")
    .replace(/\.[a-z]{2,}(\/.*)?$/, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 40);

type Section = "main" | "assistant" | "chats";

export function ClientSheet({
  client,
  month,
  isNew,
  widgetSrc,
  cabinetUrl,
  payments,
  onClose,
  openConv,
}: {
  client: AgentClient;
  month?: ClientMonth;
  isNew: boolean;
  widgetSrc: string;
  cabinetUrl: string;
  payments: Payment[];
  onClose: () => void;
  openConv: (id: string) => void;
}) {
  const router = useRouter();
  const [v, setV] = useState(client);
  const [origins, setOrigins] = useState(client.origins.join(", "));
  const [section, setSection] = useState<Section>("main");
  const [error, setError] = useState<string | null>(null);
  const [note, setNote] = useState<string | null>(null);
  const [key, setKey] = useState<string | null>(null);
  const [pending, start] = useTransition();
  const [touchedSlug, setTouchedSlug] = useState(!isNew);
  const set = <K extends keyof AgentClient>(k: K, val: AgentClient[K]) => setV((x) => ({ ...x, [k]: val }));

  const act = (fn: () => Promise<{ ok: boolean; error?: string; key?: string; id?: string }>, okNote?: string, close?: boolean) =>
    start(async () => {
      setError(null);
      setNote(null);
      const r = await fn();
      if (!r.ok) return setError(r.error ?? "Помилка.");
      if (r.key) setKey(r.key);
      if (okNote) setNote(okNote);
      router.refresh();
      if (close) onClose();
    });

  const save = () => act(() => saveClient(isNew ? null : client.id, { ...v, origins }), isNew ? undefined : "Збережено.", isNew);
  const embed = `<script src="${widgetSrc}" data-site="${v.slug || "kod-klienta"}" defer></script>`;
  const price = monthlyPrice(v);

  return (
    <Sheet
      wide
      onClose={onClose}
      title={
        <span className="flex items-center gap-2">
          <span className="truncate">{isNew ? "Новий клієнт" : v.name}</span>
          {month && <StateBadge state={month.state} label={stateText(month)} />}
        </span>
      }
      footer={
        <>
          <Btn onClick={save} disabled={pending}>
            {isNew ? "Створити клієнта" : "Зберегти"}
          </Btn>
          <Btn kind="ghost" onClick={onClose}>
            Закрити
          </Btn>
          {error && <p className="w-full text-[13px] text-[#B3261E]">{error}</p>}
          {note && !error && <p className="w-full text-[13px] text-[#1E7B34]">{note}</p>}
        </>
      }
    >
      {!isNew && (
        <div className="flex gap-1 rounded-[14px] bg-[#EDEDEA] p-1">
          {(
            [
              ["main", "Клієнт і оплата"],
              ["assistant", "Асистент"],
              ["chats", "Розмови"],
            ] as [Section, string][]
          ).map(([id, l]) => (
            <button key={id} type="button" onClick={() => setSection(id)} className={cx("min-h-10 flex-1 rounded-[11px] text-[13px] font-semibold", section === id ? "bg-white shadow-[0_1px_3px_rgba(0,0,0,0.1)]" : "text-[#6B6B67]")}>
              {l}
            </button>
          ))}
        </div>
      )}

      {(isNew || section === "main") && (
        <>
          {month && (
            <div className="grid grid-cols-2 gap-2 md:grid-cols-4">
              <Kpi label="Чатів цього місяця" value={num(month.chats)} sub={month.limit < 0 ? "без ліміту" : `з ${num(month.limit)}`} />
              <Kpi label="Заявок" value={num(month.leads)} sub={month.chats ? `${Math.round((month.leads / month.chats) * 100)}% чатів` : "—"} />
              <Kpi label="Витрати на AI" value={money(month.costUah)} />
              <Kpi label="Маржа" value={month.marginUah === null ? "—" : money(month.marginUah)} tone={month.marginUah !== null && month.marginUah < 0 ? "bad" : "money"} />
            </div>
          )}
          {month && month.limit >= 0 && (
            <Card>
              <Meter used={month.chats} limit={month.limit} />
            </Card>
          )}

          <Card title="Клієнт">
            <div className="grid gap-3 md:grid-cols-2">
              <Field label="Назва бізнесу">
                <Input
                  value={v.name}
                  maxLength={120}
                  onChange={(e) => {
                    set("name", e.target.value);
                    if (!touchedSlug) set("slug", slugFrom(e.target.value));
                  }}
                  placeholder="Dental Studio"
                />
              </Field>
              <Field label="Код для віджета" hint={v.internal ? "Наш сайт, не змінюється" : "Латиницею, в коді вставки: data-site"}>
                <Input
                  value={v.slug}
                  disabled={v.internal}
                  maxLength={40}
                  onChange={(e) => {
                    setTouchedSlug(true);
                    set("slug", e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, ""));
                  }}
                  placeholder="dental-studio"
                />
              </Field>
              <Field className="md:col-span-2" label="Сайт(и) клієнта" hint="Через кому. Асистент відповідає тільки на цих адресах; www додається сам.">
                <Input
                  value={origins}
                  onChange={(e) => {
                    setOrigins(e.target.value);
                    if (!touchedSlug && !v.slug) set("slug", slugFrom(e.target.value.split(/[,\s]/)[0] ?? ""));
                  }}
                  placeholder="dental-studio.com.ua"
                />
              </Field>
            </div>
          </Card>

          {!v.internal && (
            <Card title="Тариф">
              <div className="grid gap-3 md:grid-cols-2">
                <Field label="Тариф">
                  <Select value={v.plan} onChange={(e) => set("plan", e.target.value as PlanId)}>
                    {PLAN_IDS.map((id) => (
                      <option key={id} value={id}>
                        {PLANS[id].name} — {money(PLANS[id].priceUah)} · {num(PLANS[id].chats)} чатів
                      </option>
                    ))}
                  </Select>
                </Field>
                <Field label="Своя ціна, ₴/міс" hint={`Порожньо — ціна тарифу (${money(PLANS[v.plan].priceUah)})`}>
                  <Input
                    type="number"
                    min={0}
                    value={v.priceUah ?? ""}
                    onChange={(e) => set("priceUah", e.target.value === "" ? null : Math.max(0, Math.round(Number(e.target.value))))}
                    placeholder={String(PLANS[v.plan].priceUah)}
                  />
                </Field>
                {isNew && (
                  <Field label="Старт" className="md:col-span-2">
                    <div className="flex flex-wrap gap-2">
                      <Btn kind={v.status === "trial" ? "primary" : "soft"} onClick={() => set("status", "trial")}>
                        Пробний {TRIAL_DAYS} днів
                      </Btn>
                      <Btn kind={v.status === "active" ? "primary" : "soft"} onClick={() => set("status", "active")}>
                        Одразу платний
                      </Btn>
                    </div>
                  </Field>
                )}
              </div>
            </Card>
          )}

          {!isNew && !v.internal && (
            <Card title="Доступ і оплата">
              <div className="space-y-3 text-[14px]">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-[#6B6B67]">Пробний період:</span>
                  {client.status === "trial" ? (
                    <>
                      <b>до {fmtDay(client.trialUntil)}</b>
                      <Btn kind="soft" disabled={pending} onClick={() => act(() => setTrial(client.id, 7, true), "Пробний продовжено на 7 днів.")}>
                        +7 днів
                      </Btn>
                      <Btn kind="soft" disabled={pending} onClick={() => act(() => setTrial(client.id, null), "Пробний вимкнено.")}>
                        Вимкнути пробний
                      </Btn>
                    </>
                  ) : (
                    <>
                      <span>вимкнено</span>
                      <Btn kind="soft" disabled={pending} onClick={() => act(() => setTrial(client.id, 7), "Пробний на 7 днів увімкнено.")}>
                        Дати 7 днів
                      </Btn>
                      <Btn kind="soft" disabled={pending} onClick={() => act(() => setTrial(client.id, TRIAL_DAYS), `Пробний на ${TRIAL_DAYS} днів увімкнено.`)}>
                        Дати {TRIAL_DAYS} днів
                      </Btn>
                    </>
                  )}
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-[#6B6B67]">Оплачено до:</span>
                  <b>{fmtDay(client.paidUntil)}</b>
                </div>
                <PaymentForm price={price} pending={pending} onPay={(months, amount, text) => act(() => recordPayment(client.id, months, amount, text), "Оплату записано, період продовжено.")} />
                <div className="flex flex-wrap gap-2 border-t border-[#F0F0EC] pt-3">
                  {client.status === "blocked" ? (
                    <Btn kind="soft" disabled={pending} onClick={() => act(() => setBlocked(client.id, false), "Розблоковано.")}>
                      Розблокувати
                    </Btn>
                  ) : (
                    <Btn kind="danger" disabled={pending} onClick={() => confirm(`Вимкнути асистента на сайті «${client.name}»?`) && act(() => setBlocked(client.id, true), "Заблоковано: віджет на сайті вимкнено.")}>
                      Заблокувати
                    </Btn>
                  )}
                </div>
                {payments.length > 0 && (
                  <ul className="divide-y divide-[#F0F0EC] border-t border-[#F0F0EC] pt-1 text-[13px]">
                    {payments.slice(0, 8).map((x) => (
                      <li key={x.id} className="flex gap-3 py-2">
                        <span className="w-24 text-[#8A8A86]">{fmtDay(x.paidAt)}</span>
                        <span className="flex-1 truncate">{x.note || `${x.months} міс.`}</span>
                        <span className="font-semibold tabular-nums">{money(x.amountUah)}</span>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </Card>
          )}

          {!v.internal && (
            <Card title="Власник">
              <div className="grid gap-3 md:grid-cols-2">
                <Field label="Ім'я">
                  <Input value={v.owner.name} maxLength={80} onChange={(e) => set("owner", { ...v.owner, name: e.target.value })} />
                </Field>
                <Field label="Телефон">
                  <Input value={v.owner.phone} maxLength={40} inputMode="tel" onChange={(e) => set("owner", { ...v.owner, phone: e.target.value })} />
                </Field>
                <Field label="Пошта">
                  <Input value={v.owner.email} maxLength={120} type="email" onChange={(e) => set("owner", { ...v.owner, email: e.target.value })} />
                </Field>
                <Field label="Telegram">
                  <Input value={v.owner.telegram} maxLength={60} onChange={(e) => set("owner", { ...v.owner, telegram: e.target.value })} placeholder="@username" />
                </Field>
              </div>
            </Card>
          )}

          <Card title="Заявки в Telegram">
            <Field label="ID чату клієнта" hint="Додайте нашого бота в групу клієнта і вставте ID групи (наприклад -1001234567890). Порожньо — заявки приходять у наш чат MIROFORM.">
              <Input value={v.tgChatId ?? ""} onChange={(e) => set("tgChatId", e.target.value.trim() || null)} placeholder="-100…" />
            </Field>
          </Card>

          {!isNew && (
            <Card title="Встановлення на сайт">
              <p className="mb-2 text-[13px] text-[#6B6B67]">Вставити перед &lt;/body&gt; на всіх сторінках. Працює на будь-якому сайті: WordPress, Webflow, Framer, Shopify, Wix, HTML.</p>
              <CopyBox value={embed} />
            </Card>
          )}

          {!isNew && !v.internal && (
            <Card title="Кабінет клієнта">
              <p className="text-[13.5px] leading-[1.5] text-[#3A3A38]">
                Клієнт бачить свої розмови, заявки, ліміт і сам змінює асистента на <b>{cabinetUrl.replace(/^https?:\/\//, "")}</b>.{" "}
                {client.hasCabinetKey ? "Ключ видано." : "Ключ ще не видано."}
              </p>
              {key && (
                <div className="mt-3 rounded-[14px] bg-[#111] p-3.5 text-white">
                  <p className="text-[12px] text-white/60">Ключ показується один раз — скопіюйте й надішліть клієнту:</p>
                  <p className="mt-1 font-mono text-[18px] font-semibold tracking-[0.06em] text-lime">{key}</p>
                  <Btn kind="lime" className="mt-2" onClick={() => navigator.clipboard?.writeText(`Ваш кабінет AI-асистента: ${cabinetUrl}\nКлюч входу: ${key}`)}>
                    Скопіювати з посиланням
                  </Btn>
                </div>
              )}
              <div className="mt-3 flex flex-wrap gap-2">
                <Btn kind="soft" disabled={pending} onClick={() => (!client.hasCabinetKey || confirm("Видати новий ключ? Старий перестане працювати.")) && act(() => issueKey(client.id))}>
                  {client.hasCabinetKey ? "Видати новий ключ" : "Видати ключ"}
                </Btn>
                {client.hasCabinetKey && (
                  <Btn kind="ghost" disabled={pending} onClick={() => confirm("Забрати доступ до кабінету?") && act(() => revokeKey(client.id), "Доступ до кабінету забрано.")}>
                    Забрати доступ
                  </Btn>
                )}
              </div>
            </Card>
          )}

          {!v.internal && (
            <Card title="Нотатки">
              <Textarea value={v.notes} maxLength={4000} onChange={(e) => set("notes", e.target.value)} placeholder="Видно тільки вам" />
            </Card>
          )}

          {!isNew && !v.internal && (
            <div className="pt-2">
              <Btn kind="danger" disabled={pending} onClick={() => confirm(`Видалити «${client.name}» разом з усіма розмовами й оплатами? Це не можна скасувати.`) && act(() => deleteClient(client.id), undefined, true)}>
                Видалити клієнта
              </Btn>
            </div>
          )}
        </>
      )}

      {!isNew && section === "assistant" && (
        <Card>
          <AssistantForm value={v.config} onChange={(c) => set("config", c)} businessName={v.name} />
        </Card>
      )}

      {!isNew && section === "chats" && <ClientChats clientId={client.id} openConv={openConv} />}
    </Sheet>
  );
}

function PaymentForm({ price, pending, onPay }: { price: number; pending: boolean; onPay: (months: number, amount: number | null, note: string) => void }) {
  const [months, setMonths] = useState(1);
  const [amount, setAmount] = useState("");
  return (
    <div className="rounded-[14px] bg-[#F6F6F4] p-3">
      <p className="mb-2 text-[13px] font-semibold">Оплата отримана</p>
      <div className="flex flex-wrap items-end gap-2">
        <div className="flex gap-1">
          {[1, 3, 6, 12].map((m) => (
            <button key={m} type="button" onClick={() => setMonths(m)} className={cx("h-11 rounded-[11px] px-3 text-[13px] font-semibold", months === m ? "bg-[#111] text-white" : "bg-white shadow-[0_0_0_1px_#E4E4E0]")}>
              {m === 12 ? "рік" : `${m} міс.`}
            </button>
          ))}
        </div>
        <Input className="w-36" type="number" min={0} value={amount} onChange={(e) => setAmount(e.target.value)} placeholder={String(price * months)} aria-label="Сума, грн" />
        <Btn disabled={pending} onClick={() => onPay(months, amount === "" ? null : Number(amount), months === 12 ? "Оплата за рік" : `Оплата за ${months} міс.`)}>
          Записати {money(amount === "" ? price * months : Number(amount))}
        </Btn>
      </div>
    </div>
  );
}

function ClientChats({ clientId, openConv }: { clientId: string; openConv: (id: string) => void }) {
  const [list, setList] = useState<Conversation[] | null>(null);
  const [leads, setLeads] = useState(false);
  useEffect(() => {
    let alive = true;
    searchConversations({ clientId, leadsOnly: leads }).then((l) => alive && setList(l));
    return () => {
      alive = false;
    };
  }, [clientId, leads]);
  return (
    <div className="space-y-3">
      <div className="flex gap-2">
        <Btn kind={leads ? "soft" : "primary"} onClick={() => setLeads(false)}>
          Усі
        </Btn>
        <Btn kind={leads ? "primary" : "soft"} onClick={() => setLeads(true)}>
          Лише заявки
        </Btn>
      </div>
      {list ? <ConversationList list={list} onOpen={openConv} /> : <p className="py-6 text-center text-[13px] text-[#8A8A86]">Завантаження…</p>}
    </div>
  );
}
