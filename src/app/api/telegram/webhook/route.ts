// v49: Webhook Telegram — входящая точка платежей Telegram Stars.
//
// Как работает Stars-оплата в боте:
//  1. Мини-приложение просит /api/pay/stars создать счёт → сервер вызывает
//     Bot API createInvoiceLink (валюта XTR) → клиенту возвращается ссылка.
//  2. Клиент открывает счёт через WebApp.openInvoice и платит Звёздами.
//  3. Telegram присылает сюда pre_checkout_query — на него НУЖНО ответить
//     answerPreCheckoutQuery (ok=true) в течение 10 секунд, иначе оплата
//     отменится на стороне клиента.
//  4. После оплаты Telegram присылает message.successful_payment — здесь
//     зачисляем генерации на баланс (идемпотентно по charge_id) и говорим
//     «спасибо» в личку.
//
// Безопасность: Telegram подписывает каждый апдейт заголовком
// X-Telegram-Bot-Api-Secret-Token, заданным при setWebhook. Сверяем его с
// TELEGRAM_WEBHOOK_SECRET. Чужой запрос не сможет подсунуть фейковую оплату.
// Настройка — кнопка в /admin (экшен webhook_setup), она вызовет setWebhook
// с адресом этого роута.

import { NextRequest, NextResponse } from "next/server";
import {
  creditPaidGenerations,
  getBotSetting,
  getUser,
  latestPendingPlan,
  rowAllowance,
  setBotSetting,
} from "@/lib/store";
import { packById } from "@/lib/tariffs";
import { thanksText, langFromCode, packTitle, planTitle, t } from "@/lib/i18n";
import {
  parsePackPayload,
  tgCall,
  webhookSecret,
  type TgUpdate,
} from "@/lib/telegram";

export const runtime = "nodejs";

export async function POST(req: NextRequest) {
  // Подпись Telegram: обязательна, если секрет задан в переменных окружения.
  const secret = webhookSecret();
  if (secret && req.headers.get("x-telegram-bot-api-secret-token") !== secret) {
    return NextResponse.json({ ok: false, error: "forbidden" }, { status: 403 });
  }

  const update = (await req.json().catch(() => null)) as TgUpdate | null;
  if (!update) return NextResponse.json({ ok: true });

  try {
    // Шаг 3: подтвердить счёт. Payload формата v49.<pack>.<telegramId>.
    if (update.pre_checkout_query) {
      const q = update.pre_checkout_query;
      const parsed = parsePackPayload(q.invoice_payload ?? "");
      const valid =
        parsed !== null &&
        q.currency === "XTR" &&
        q.total_amount > 0 &&
        parsed.tid === q.from?.id;
      // Текст отказа — на языке клиента (если он уже есть в базе).
      let errorMessage: string | undefined;
      if (!valid) {
        const lang = langFromCode((await getUser(q.from?.id ?? 0).catch(() => null))?.languageCode);
        errorMessage = t(lang, "pw.sessionNote");
      }
      await tgCall("answerPreCheckoutQuery", {
        pre_checkout_query_id: q.id,
        ok: valid,
        error_message: valid ? undefined : errorMessage,
      });
      return NextResponse.json({ ok: true });
    }

    // Шаг 4: оплата прошла — зачисляем генерации.
    const sp = update.message?.successful_payment;
    if (sp && update.message?.chat?.id) {
      const tid = update.message.chat.id;
      const parsed = parsePackPayload(sp.invoice_payload ?? "");
      const pack = parsed ? packById(parsed.pack) : null;
      const chargeId = String(sp.telegram_payment_charge_id ?? "").slice(0, 128);
      if (!parsed || !pack || sp.currency !== "XTR") {
        // Неизвестный payload — платеж всё равно фиксируем (без зачисления),
        // чтобы сумму можно было вручную зачесть из админки.
        console.error("[webhook] неизвестный payload:", sp.invoice_payload, chargeId);
        await creditPaidGenerations({
          telegramId: tid,
          pack: "unknown",
          generations: 0,
          stars: Number(sp.total_amount ?? 0),
          rub: 0,
          chargeId: chargeId || `unknown-${Date.now()}`,
        });
        return NextResponse.json({ ok: true });
      }
      const credited = await creditPaidGenerations({
        telegramId: tid,
        pack: pack.id,
        generations: pack.generations,
        stars: Number(sp.total_amount ?? pack.stars),
        rub: pack.rub,
        chargeId,
      });
      // Благодарность с новым остатком — на языке клиента (glam_users.language_code).
      // Отправляем только при первом зачислении, чтобы при ретрае вебхука
      // не приходило дублирующее сообщение.
      if (credited) {
        const user = await getUser(tid);
        const allowance = user ? rowAllowance(user) : null;
        const name = user?.firstName ?? "мастер";
        const remaining = allowance ? allowance.remaining : pack.generations;
        const lang = langFromCode(user?.languageCode);
        await tgCall("sendMessage", {
          chat_id: tid,
          text: thanksText(lang, {
            name,
            pack: packTitle(lang, pack.id),
            n: pack.generations,
            rest: remaining,
          }),
        });
      }
      return NextResponse.json({ ok: true });
    }

    // ---------- v1.18.3: ЧЕК-ИНБОКС ----------
    // Любое обычное сообщение боту (НЕ successful_payment): чек клиента после
    // ручной оплаты, вопрос, команда. Раньше бот молча глотал всё — чеки
    // клиентов пропадали, и владелец не узнавал об оплате. Теперь:
    //  · сообщение владельца (username совпал с OWNER_TG_USERNAME) — бот
    //    запоминает его chat_id в glam_bot_settings: с этого момента чеки
    //    клиентов автоматически прилетают ему в личку;
    //  · сообщение клиента — пересылается владельцу (имя, @username, ID и
    //    заявка из paywall, если клиент жал кнопку), клиенту уходит
    //    подтверждение «чек получен»;
    //  · команды (/start и прочие) получают подсказку вместо пересылки.
    // Обрабатываем только личные чаты (chat_id > 0) — группы не трогаем.
    const msg = update.message;
    if (msg?.chat?.id && msg.chat.id > 0 && msg.from) {
      const chatId = msg.chat.id;
      const fromUsername = (msg.from.username ?? "").toLowerCase();
      const ownerName = (process.env.OWNER_TG_USERNAME?.trim() ?? "")
        .replace(/^@/, "")
        .toLowerCase();

      // Ветка владельца: уведомления «подключаются» одним сообщением боту.
      // Отвечаем только при ПЕРВОМ запоминании — дальше молчим, чтобы не
      // спамить владельцу при каждом его сообщении.
      if (ownerName && fromUsername === ownerName) {
        const known = await getBotSetting("owner_chat_id");
        if (known !== String(chatId)) {
          await setBotSetting("owner_chat_id", String(chatId));
          await tgCall("sendMessage", {
            chat_id: chatId,
            text: t("ru", "srv.ownerLinked"),
          });
        }
        return NextResponse.json({ ok: true });
      }

      const user = await getUser(chatId).catch(() => null);
      const lang = langFromCode(user?.languageCode);
      const text = (msg.text ?? "").trim();

      // Команды — подсказка, без пересылки и без «чек получен».
      if (text.startsWith("/")) {
        await tgCall("sendMessage", {
          chat_id: chatId,
          text: t(lang, "srv.clientStart"),
        });
        return NextResponse.json({ ok: true });
      }

      // Клиент: пересылаем владельцу (если он подключён) и подтверждаем клиенту.
      const ownerChatRaw = await getBotSetting("owner_chat_id");
      const ownerChat = ownerChatRaw ? Number(ownerChatRaw) : 0;
      if (ownerChat > 0) {
        const name =
          [msg.from.first_name, msg.from.last_name].filter(Boolean).join(" ") ||
          user?.firstName ||
          "клиент";
        const who = msg.from.username ? `${name} (@${msg.from.username})` : name;
        // Что клиент просил: последняя ждущая заявка (он жал кнопку в paywall) —
        // владелец сразу видит, какой тариф зачислять.
        const pendingPlan = await latestPendingPlan(chatId).catch(() => null);
        const planLabel = pendingPlan
          ? pendingPlan === "start" || pendingPlan === "salon"
            ? planTitle("ru", pendingPlan)
            : packTitle("ru", pendingPlan)
          : null;
        const header =
          `Сообщение от клиента: ${who} · ID ${chatId}` +
          (planLabel ? ` · заявка: ${planLabel}` : "");
        // v1.18.8: фиксируем успех пересылки. tgCall не бросает исключений —
        // раньше при сбое Telegram-вызова клиент всё равно получал «чек передан
        // владельцу», а владелец не видел ничего. Теперь: если НЕ прошла ни
        // шапка, ни пересылка — честно сообщаем клиенту (srv.clientFail) и
        // возвращаем 500: Telegram повторит доставку апдейта, пересылка
        // выполнится снова.
        const sentHeader = await tgCall("sendMessage", { chat_id: ownerChat, text: header });
        const forwarded = await tgCall("forwardMessage", {
          chat_id: ownerChat,
          from_chat_id: chatId,
          message_id: msg.message_id ?? 0,
        });
        if (!sentHeader.ok && !forwarded.ok) {
          console.error(
            "[webhook] пересылка владельцу не удалась:",
            sentHeader.description ?? "",
            forwarded.description ?? ""
          );
          await tgCall("sendMessage", { chat_id: chatId, text: t(lang, "srv.clientFail") });
          return NextResponse.json({ ok: false }, { status: 500 });
        }
      } else {
        console.warn(
          "[webhook] сообщение клиента, но владелец ещё не писал боту — переслать некуда"
        );
      }
      await tgCall("sendMessage", {
        chat_id: chatId,
        text: t(lang, "srv.clientAck"),
      });
      return NextResponse.json({ ok: true });
    }
  } catch (err) {
    // БД упала — Telegram перезапустит доставку апдейта сам (нужен не-200).
    console.error("[webhook] ошибка обработки:", err instanceof Error ? err.message : err);
    return NextResponse.json({ ok: false }, { status: 500 });
  }

  return NextResponse.json({ ok: true });
}
