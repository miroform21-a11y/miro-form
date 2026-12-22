"use client";

import { STATE_LABEL } from "@/agent/plans";
import type { Conversation } from "@/server/agent/types";
import type { ClientMonth } from "@/server/agent/summary";
import { Empty, cx, fmtWhen } from "./kit";

/** Pieces shared by the owner HQ and the client cabinet */

export const stateText = (m: Pick<ClientMonth, "state" | "days">) =>
  m.state === "trial" && m.days !== null ? `Пробний · ${m.days} дн.` : m.state === "soon" && m.days !== null ? `Оплата через ${m.days} дн.` : m.state === "grace" && m.days !== null ? `Прострочено ${-m.days} дн.` : STATE_LABEL[m.state];

export function ConversationList({ list, names, onOpen, loading }: { list: Conversation[]; names?: Map<string, string>; onOpen: (id: string) => void; loading?: boolean }) {
  if (!list.length) return <Empty>{loading ? "Шукаємо…" : "Розмов не знайдено."}</Empty>;
  return (
    <ul className={cx("divide-y divide-[#F0F0EC] rounded-[20px] bg-white shadow-[0_0_0_1px_#EBEBE7]", loading && "opacity-60")}>
      {list.map((c) => (
        <li key={c.id}>
          <button type="button" onClick={() => onOpen(c.id)} className="flex w-full items-start gap-3 px-4 py-3 text-left hover:bg-[#FAFAF8]">
            <div className="min-w-0 flex-1">
              <p className="truncate text-[14.5px] font-medium">{c.preview || "Без тексту"}</p>
              <p className="mt-0.5 truncate text-[12.5px] text-[#8A8A86]">
                {names ? `${names.get(c.clientId) ?? "—"} · ` : ""}
                {fmtWhen(c.lastAt)} · {Math.ceil(c.messages / 2)} пит. · {c.locale.toUpperCase()}
                {c.page ? ` · ${c.page.replace(/^https?:\/\/(www\.)?/, "")}` : ""}
              </p>
            </div>
            {c.lead && <span className="shrink-0 rounded-full bg-lime px-2.5 py-1 text-[11.5px] font-bold text-[#111]">Заявка</span>}
          </button>
        </li>
      ))}
    </ul>
  );
}

export function LeadCard({ lead }: { lead: { name: string; contact: string; summary: string } }) {
  const tel = lead.contact.replace(/[^\d+]/g, "");
  const href = lead.contact.trim().startsWith("@") ? `https://t.me/${lead.contact.trim().slice(1)}` : `tel:${tel}`;
  return (
    <div className="rounded-[18px] bg-lime p-4 text-[#111]">
      <p className="text-[12px] font-bold tracking-[0.06em] uppercase opacity-60">Заявка</p>
      <p className="mt-1 text-[17px] font-semibold">
        {lead.name} ·{" "}
        <a href={href} className="underline">
          {lead.contact}
        </a>
      </p>
      <p className="mt-1 text-[14px] leading-[1.45]">{lead.summary}</p>
    </div>
  );
}

