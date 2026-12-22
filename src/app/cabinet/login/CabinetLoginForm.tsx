"use client";

import { useActionState } from "react";
import { cabinetLogin, type CabinetLoginState } from "../actions";

export function CabinetLoginForm() {
  const [state, action, pending] = useActionState<CabinetLoginState, FormData>(cabinetLogin, {});
  return (
    <form action={action} className="space-y-3">
      <label className="block">
        <span className="mb-1.5 block text-[13px] font-semibold text-[#3A3A38]">Ключ доступу</span>
        <input
          name="key"
          required
          autoComplete="off"
          autoCapitalize="characters"
          spellCheck={false}
          placeholder="MF-XXXX-XXXX-XXXX-XXXX"
          className="h-12 w-full rounded-[12px] border border-[#E4E4E0] px-3.5 font-mono text-[16px] tracking-[0.04em] uppercase outline-none focus:border-[#111]"
        />
      </label>
      {state.error && (
        <p role="alert" className="rounded-[12px] bg-[#FDECEA] px-3.5 py-2.5 text-[13px] text-[#B3261E]">
          {state.error}
        </p>
      )}
      <button type="submit" disabled={pending} className="h-12 w-full rounded-[12px] bg-[#111] text-[15px] font-semibold text-white transition hover:bg-[#2a2a2a] disabled:opacity-50">
        {pending ? "Перевіряємо…" : "Увійти"}
      </button>
    </form>
  );
}
