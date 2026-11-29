// Реквизиты для ручной оплаты переводом. С v49.2 реквизиты СЧЁТА зашиты в код
// как значения по умолчанию — на Vercel ничего добавлять не нужно. Если владелец
// сменит банк, каждую строку можно переопределить переменной окружения
// (PAYMENT_RECIPIENT / PAYMENT_ACCOUNT_NUMBER / PAYMENT_BANK_FULL / PAYMENT_BIC /
// PAYMENT_CORR_ACCOUNT → Redeploy): значение окружения всегда сильнее дефолта.
//
// ВАЖНО: это ПУБЛИЧНЫЕ данные — их показывают всем клиентам, секретов здесь
// нет. Секретные ключи (TELEGRAM_BOT_TOKEN, AUTH_SECRET, PROXY_API_KEY и т.п.)
// через paywall никогда не передаются.

export interface PayInfo {
  /** Короткое имя банка у строки карты, напр. «Сбер» (переменная PAYMENT_BANK) */
  bank: string;
  /** Номер телефона СБП. С v49.1 клиентам НЕ показываем: перевод по телефону
   *  уходит на «главную карту» личного кабинета банка. Поле оставлено только
   *  для совместимости старых переменных окружения. */
  phone: string;
  /** Номер карты получателя — ДОПОЛНИТЕЛЬНЫЙ путь (не во всех банках есть
   *  перевод по номеру карты, напр. в Россельхозбанке его нет) */
  card: string;
  /** Имя получателя на карте, напр. «Виктор С.» */
  holder: string;
  /** Ссылка «Перевести по ссылке» из банка (СБП) — если получится создать */
  link: string;
  /** Ссылка на профиль владельца в мессенджере MAX (max.ru) — необязательно */
  maxLink: string;
  // v49.2: полные реквизиты счёта — ГЛАВНЫЙ ручной путь. Работают из ЛЮБОГО
  // банка РФ (Россельхозбанк, Сбер, Т-Банк и др.) через «Платёж по реквизитам».
  /** Получатель (ФИО владельца счёта) */
  recipient: string;
  /** Номер счёта получателя (20 цифр) */
  account: string;
  /** Полное наименование банка получателя */
  bankFull: string;
  /** БИК банка получателя */
  bic: string;
  /** Корреспондентский счёт банка получателя */
  corr: string;
}

// Реквизиты счёта получателя — значения по умолчанию (сборка v49.2).
const DEFAULT_DETAILS = {
  recipient: "СЕРЕЖЕЧКИН ВИКТОР ДМИТРИЕВИЧ",
  account: "40817810831004277365",
  bankFull: "КРАСНОЯРСКОЕ ОТДЕЛЕНИЕ N 8646 ПАО СБЕРБАНК",
  bic: "040407627",
  corr: "30101810800000000627",
};

export function getPayInfo(): PayInfo {
  return {
    bank: process.env.PAYMENT_BANK?.trim() || "",
    phone: process.env.PAYMENT_PHONE?.trim() || "",
    card: process.env.PAYMENT_CARD_NUMBER?.trim() || "",
    holder: process.env.PAYMENT_CARD_OWNER?.trim() || "",
    link: process.env.PAYMENT_LINK?.trim() || "",
    maxLink: process.env.OWNER_MAX_LINK?.trim() || "",
    recipient: process.env.PAYMENT_RECIPIENT?.trim() || DEFAULT_DETAILS.recipient,
    account:
      process.env.PAYMENT_ACCOUNT_NUMBER?.trim() || DEFAULT_DETAILS.account,
    bankFull: process.env.PAYMENT_BANK_FULL?.trim() || DEFAULT_DETAILS.bankFull,
    bic: process.env.PAYMENT_BIC?.trim() || DEFAULT_DETAILS.bic,
    corr: process.env.PAYMENT_CORR_ACCOUNT?.trim() || DEFAULT_DETAILS.corr,
  };
}

/** Реквизиты считаем заданными, когда есть счёт получателя (он зашит дефолтом)
 *  или номер карты из переменных окружения. */
export function payInfoComplete(p: PayInfo): boolean {
  return p.account.length > 0 || p.card.length > 0;
}

/** Что закодировать в QR-код оплаты. Приоритет:
 *  1) ссылка банка (если владелец создал PAYMENT_LINK — банк открывается сразу
 *     с готовым переводом);
 *  2) РЕКВИЗИТЫ СЧЁТА в общероссийском стандарте «QR с реквизитами» (ST00012) —
 *     этот формат печатают в счётах 1С и понимают банковские приложения:
 *     камера подставляет поля формы «Платёж по реквизитам» (Сбер, Т-Банк,
 *     Альфа и др.); если приложение не распознало — реквизиты видны текстом
 *     рядом, ввод вручную работает в любом банке;
 *  3) номер карты — запасной вариант, когда реквизиты не заданы. */
export function payQrPayload(p: PayInfo): string {
  if (p.link) return p.link;
  if (p.recipient && p.account && p.bic) {
    const parts = [
      "ST00012",
      `Name=${p.recipient}`,
      `PersonalAcc=${p.account}`,
      `BankName=${p.bankFull}`,
      `BIC=${p.bic}`,
    ];
    if (p.corr) parts.push(`CorrespAcc=${p.corr}`);
    return parts.join("|");
  }
  return p.card || "";
}

/** Однострочный текст всех реквизитов — для кнопки «Скопировать все реквизиты».
 *  Подписи полей по-русски: вставлять будут в приложение российского банка. */
export function payDetailsText(p: PayInfo): string {
  return [
    `Получатель: ${p.recipient}`,
    `Номер счёта: ${p.account}`,
    `Банк получателя: ${p.bankFull}`,
    `БИК: ${p.bic}`,
    `Корр. счёт: ${p.corr}`,
  ].join("\n");
}
