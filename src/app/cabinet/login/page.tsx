import { redirect } from "next/navigation";
import { currentClient } from "@/server/agent/cabinet-auth";
import { socialLinks } from "@/data/navigation";
import { CabinetLoginForm } from "./CabinetLoginForm";

export default async function CabinetLoginPage() {
  if (await currentClient()) redirect("/cabinet");
  return (
    <main className="grid min-h-dvh place-items-center bg-[#F6F6F4] px-4 font-body text-[#111]">
      <div className="w-full max-w-[400px]">
        <div className="mb-6 flex items-center justify-center gap-2.5">
          <span className="grid size-10 place-items-center rounded-[12px] bg-[#111] font-display text-[15px] font-bold text-lime">M</span>
          <span className="font-display text-[16px] font-semibold">MIROFORM</span>
        </div>
        <div className="rounded-[24px] bg-white p-6 shadow-[0_0_0_1px_#EBEBE7]">
          <h1 className="text-[22px] font-semibold tracking-[-0.02em]">Кабінет AI-асистента</h1>
          <p className="mt-1 mb-5 text-[14px] leading-[1.45] text-[#6B6B67]">Розмови з клієнтами, заявки й налаштування вашого асистента.</p>
          <CabinetLoginForm />
        </div>
        <p className="mt-5 text-center text-[13px] text-[#8A8A86]">
          Немає ключа?{" "}
          <a href={socialLinks.telegram} target="_blank" rel="noreferrer" className="font-semibold text-[#111] underline">
            Напишіть нам у Telegram
          </a>
        </p>
      </div>
    </main>
  );
}
