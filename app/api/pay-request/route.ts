// Заявка на подписку или на розничный ПАКЕТ: клиент нажал кнопку в paywall —
// его данные улетают в /admin, владельцу не нужно перепечатывать ID из сообщения.
//
// v49.1: помимо «start»/«salon» принимаем и пакеты gen1/five74/start46 —
// так работает кнопка «Оплатить рублями» в paywall: заявка падает в админку,
// владелец сверяет чек и зачисляет пакет одной кнопкой (действие grant_pack).
//
// Безопасность: ID, @username и имя берём ИЗ ПОДПИСАННОЙ СЕССИИ, а не из
// тела запроса — подделать заявку от чужого имени нельзя. Ошибку наружу
// не отдаём: заявка — вспомогательная механика, чат с владельцем откроется
// в любом случае.

import { NextRequest, NextResponse } from "next/server";
import { SESSION_COOKIE, verifySession } from "@/lib/auth";
import { RETAIL_PACKS, type PackId } from "@/lib/tariffs";
import { createPayRequest, getUser } from "@/lib/store";

export const runtime = "nodejs";

/** Разрешённые значения plan: два тарифа + id розничных пакетов (v49.1). */
type PayTarget = "start" | "salon" | PackId;

function normalizePlan(value?: string): PayTarget {
  const v = String(value ?? "");
  if (v === "start" || v === "salon") return v;
  if (RETAIL_PACKS.some((p) => p.id === v)) return v as PackId;
  return "start";
}

export async function POST(req: NextRequest) {
  const tid = verifySession(req.cookies.get(SESSION_COOKIE)?.value, process.env.AUTH_SECRET ?? "");
  if (tid === null) {
    return NextResponse.json({ ok: false }, { status: 401 });
  }

  const body = (await req.json().catch(() => ({}))) as { plan?: string };
  const plan = normalizePlan(body.plan);

  try {
    const user = await getUser(tid);
    if (!user) {
      return NextResponse.json({ ok: false }, { status: 401 });
    }
    await createPayRequest(
      { telegramId: user.telegramId, username: user.username, firstName: user.firstName },
      plan
    );
    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("[pay-request] ошибка БД:", err instanceof Error ? err.message : err);
    // Не ломаем клиентский сценарий: чат откроется, заявку владелец внесёт руками
    return NextResponse.json({ ok: false });
  }
}
