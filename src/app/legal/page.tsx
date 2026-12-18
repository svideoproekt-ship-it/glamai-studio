"use client";

// Правовая страница GlamAI Studio: /legal
// Impressum (§ 5 DDG) + Datenschutzerklärung (GDPR, кратко) — минимум доверия
// для клиентов из ЕС, прежде всего для немецкого захода.
//
// ВАЖНО (владелец): заполни ТРИ константы OWNER_* ниже своими данными.
// Пока стоят метки [ЗАПОЛНИТЬ…], на странице они подсвечены золотым.
// Файл правится один раз — значения показываются на всех четырёх языках.
//
// Клиентский флоу НЕ тронут: страница отдельная, в интерфейсе приложения
// на неё нет кнопок, никаких проверок гео/доступа не добавлено — клиенты
// из РФ и всех остальных стран заходят как раньше.

import { useEffect, useState } from "react";

// ——— заполни эти три строки своими данными ———
const OWNER_NAME = "Серёжечкин Виктор Дмитриевич]";
const OWNER_ADDRESS = "РФ Красноярский край Балахтинский район с.Еловка ";
const OWNER_EMAIL = "svidtoproekt@gmail.com";

const BOT_LINK = "https://t.me/GlamAIStudioBot";
const APP_VERSION = "v1.19.0";

type Lang = "de" | "en" | "ru" | "fr";

interface LegalText {
  heading: string;
  impressumTitle: string;
  impressumIntro: string;
  operatorLabel: string;
  addressLabel: string;
  emailLabel: string;
  contentLabel: string;
  privacyTitle: string;
  privacyIntro: string;
  bullets: string[];
  photoNote: string;
  processorsNote: string;
  rightsTitle: string;
  rights: string; // {EMAIL} подставляется из OWNER_EMAIL
  refundNote: string;
  disclaimer: string;
  backHome: string;
}

const CONTENT: Record<Lang, LegalText> = {
  de: {
    heading: "Rechtliches — GlamAI Studio",
    impressumTitle: "Impressum",
    impressumIntro: "Angaben gemäß § 5 DDG (Digitale-Dienste-Gesetz):",
    operatorLabel: "Betreiber:",
    addressLabel: "Anschrift:",
    emailLabel: "E-Mail:",
    contentLabel: "Verantwortlich für den Inhalt nach § 18 Abs. 2 MStV:",
    privacyTitle: "Datenschutzerklärung (Kurzfassung)",
    privacyIntro: "Diese Kurzfassung erklärt, welche Daten GlamAI Studio verarbeitet:",
    bullets: [
      "Telegram-Konto: ID, @username, Vorname und Sprache deines Telegram-Clients — damit funktioniert dein Zugang und die Sprache des Bots;",
      "hochgeladenes Foto: wird ausschließlich verarbeitet, um dein Make-up-Bild zu erzeugen — nicht für Werbung, nicht für Training, nicht für Dritte;",
      "Zahlungen mit Telegram Stars: abgewickelt von Telegram — wir sehen weder Karten- noch Bankdaten, nur Betrag und Zahlungs-ID.",
    ],
    photoNote:
      "Fotos werden nicht dauerhaft auf unserem Server gespeichert: dein Foto geht in die Erzeugung, das fertige Bild erscheint in deinem Telegram-Chat.",
    processorsNote:
      "Dienstleister: Hosting durch Vercel Inc. (EU/USA) und ein KI-Bilddienst, der dein Foto verarbeitet. Keine Tracker, keine Werbung von Dritten.",
    rightsTitle: "Deine Rechte",
    rights:
      "Du kannst jederzeit Auskunft, Berichtigung oder Löschung deiner Daten verlangen — schreib an {EMAIL} oder direkt an den Bot @GlamAIStudioBot. Wir antworten innerhalb von 30 Tagen.",
    refundNote:
      "Käufe mit Telegram Stars wickelt Telegram ab. Fragen zu einer Zahlung stellst du am schnellsten per E-Mail oder im Bot.",
    disclaimer: "Kurzfassung — keine Rechtsberatung.",
    backHome: "Zur App",
  },
  en: {
    heading: "Legal — GlamAI Studio",
    impressumTitle: "Legal notice (Impressum)",
    impressumIntro: "Information required under § 5 of the German Digital Services Act (DDG):",
    operatorLabel: "Operator:",
    addressLabel: "Address:",
    emailLabel: "E-mail:",
    contentLabel: "Responsible for content under § 18 (2) MStV:",
    privacyTitle: "Privacy notice (short version)",
    privacyIntro: "This short version explains what data GlamAI Studio processes:",
    bullets: [
      "Your Telegram account: ID, @username, first name and client language — used to run your access and pick the bot's language;",
      "your uploaded photo: processed solely to generate your make-up image — not used for advertising, training or sharing;",
      "payments with Telegram Stars: handled by Telegram — we never see card or bank details, only the amount and the payment ID.",
    ],
    photoNote:
      "Photos are not stored permanently on our server: your photo goes into the generation and the finished image appears in your Telegram chat.",
    processorsNote:
      "Service providers: hosting by Vercel Inc. (EU/USA) and an AI image service that processes your photo. No trackers, no third-party advertising.",
    rightsTitle: "Your rights",
    rights:
      "You can request access, correction or deletion of your data at any time — write to {EMAIL} or message the bot @GlamAIStudioBot. We answer within 30 days.",
    refundNote:
      "Purchases made with Telegram Stars are processed by Telegram. For payment questions, e-mail or the bot is the fastest route.",
    disclaimer: "Short version — not legal advice.",
    backHome: "Open the app",
  },
  ru: {
    heading: "Правовая информация — GlamAI Studio",
    impressumTitle: "Выходные данные (Impressum)",
    impressumIntro: "Сведения согласно § 5 немецкого закона о цифровых услугах (DDG):",
    operatorLabel: "Оператор:",
    addressLabel: "Адрес:",
    emailLabel: "E-mail:",
    contentLabel: "Ответственный за содержание (§ 18 Abs. 2 MStV):",
    privacyTitle: "Политика конфиденциальности (кратко)",
    privacyIntro: "Что GlamAI Studio обрабатывает и зачем:",
    bullets: [
      "аккаунт Telegram: ID, @username, имя и язык клиента — это нужно для входа и выбора языка бота;",
      "загруженное фото: обрабатывается только чтобы собрать твой образ — ни в рекламу, ни в обучение, ни третьим лицам оно не уходит;",
      "оплата Звёздами Telegram: проводит сам Telegram — мы не видим ни карт, ни счетов, только сумму и ID платежа.",
    ],
    photoNote:
      "Фотографии не хранятся на нашем сервере постоянно: фото уходит в генерацию, готовый образ приходит в твой чат Telegram.",
    processorsNote:
      "Поставщики услуг: хостинг Vercel Inc. (ЕС/США) и ИИ-сервис обработки изображений. Трекеров нет, сторонней рекламы нет.",
    rightsTitle: "Твои права",
    rights:
      "Можешь в любой момент запросить доступ, исправление или удаление своих данных — напиши на {EMAIL} или боту @GlamAIStudioBot. Ответим в течение 30 дней.",
    refundNote:
      "Покупки за Звёзды проводит Telegram. Быстрее всего вопрос по платежу решится письмом или сообщением боту.",
    disclaimer: "Краткая версия — не юридическая консультация.",
    backHome: "Открыть приложение",
  },
  fr: {
    heading: "Informations légales — GlamAI Studio",
    impressumTitle: "Mentions légales (Impressum)",
    impressumIntro:
      "Informations requises par l'article 5 de la loi allemande sur les services numériques (DDG) :",
    operatorLabel: "Exploitant :",
    addressLabel: "Adresse :",
    emailLabel: "E-mail :",
    contentLabel: "Responsable du contenu au sens du § 18 al. 2 MStV :",
    privacyTitle: "Politique de confidentialité (version courte)",
    privacyIntro: "Cette version courte explique quelles données GlamAI Studio traite :",
    bullets: [
      "ton compte Telegram : identifiant, @username, prénom et langue du client — nécessaires pour ton accès et la langue du bot ;",
      "la photo envoyée : traitée uniquement pour créer ton image de maquillage — ni publicité, ni entraînement, ni partage ;",
      "les paiements en Stars Telegram : traités par Telegram — nous ne voyons ni carte ni coordonnées bancaires, seulement le montant et l'identifiant de paiement.",
    ],
    photoNote:
      "Les photos ne sont pas conservées durablement sur notre serveur : ta photo sert à la génération et l'image finie apparaît dans ta conversation Telegram.",
    processorsNote:
      "Fournisseurs : hébergement par Vercel Inc. (UE/États-Unis) et un service d'IA qui traite ta photo. Aucun traqueur, aucune publicité de tiers.",
    rightsTitle: "Tes droits",
    rights:
      "Tu peux à tout moment demander l'accès, la rectification ou la suppression de tes données — écris à {EMAIL} ou au bot @GlamAIStudioBot. Réponse sous 30 jours.",
    refundNote:
      "Les achats en Stars Telegram sont traités par Telegram. Pour toute question de paiement, le plus rapide est d'écrire par e-mail ou au bot.",
    disclaimer: "Version courte — ne constitue pas un avis juridique.",
    backHome: "Ouvrir l'application",
  },
};

/** Метки-заглушки подсвечиваем золотым — чтобы незаполненное бросалось в глаза. */
function isTodo(value: string): boolean {
  return value.startsWith("[");
}

export default function LegalPage() {
  const [lang, setLang] = useState<Lang>("en");

  // Язык выбираем по языку браузера при первом рендере (немцу — немецкий).
  useEffect(() => {
    const n = (typeof navigator !== "undefined" ? navigator.language : "en").toLowerCase();
    if (n.startsWith("de")) setLang("de");
    else if (n.startsWith("ru")) setLang("ru");
    else if (n.startsWith("fr")) setLang("fr");
    else setLang("en");
  }, []);

  const t = CONTENT[lang];
  const ownerRows: { label: string; value: string }[] = [
    { label: t.operatorLabel, value: OWNER_NAME },
    { label: t.addressLabel, value: OWNER_ADDRESS },
    { label: t.emailLabel, value: OWNER_EMAIL },
  ];
  const langs: Lang[] = ["de", "en", "ru", "fr"];

  return (
    <div className="min-h-screen bg-[#FAF6EC] text-[#1E2B22]">
      {/* Шапка: бренд + переключатель языка */}
      <header className="sticky top-0 z-10 border-b border-[#E5DCC8] bg-[#FAF6EC]/95 backdrop-blur">
        <div className="mx-auto flex max-w-2xl flex-wrap items-center justify-between gap-2 px-4 py-3">
          <a href="/" className="font-serif text-lg font-bold tracking-wide">
            GlamAI Studio
          </a>
          <nav className="flex gap-1" aria-label="Language">
            {langs.map((l) => (
              <button
                key={l}
                type="button"
                onClick={() => setLang(l)}
                aria-pressed={lang === l}
                className={
                  "rounded-full px-3 py-1 text-sm font-medium transition-colors " +
                  (lang === l
                    ? "bg-[#1E2B22] text-[#F8F1E1]"
                    : "bg-white/70 text-[#1E2B22] hover:bg-white")
                }
              >
                {l.toUpperCase()}
              </button>
            ))}
          </nav>
        </div>
      </header>

      <main className="mx-auto max-w-2xl px-4 py-6">
        <h1 className="mb-5 font-serif text-2xl font-bold">{t.heading}</h1>

        {/* Impressum */}
        <section className="mb-5 rounded-3xl border border-[#E5DCC8] bg-white p-5">
          <h2 className="mb-1 font-serif text-lg font-bold">{t.impressumTitle}</h2>
          <p className="mb-3 text-sm text-[#1E2B22]/70">{t.impressumIntro}</p>
          <dl className="space-y-2 text-sm">
            {ownerRows.map((row) => (
              <div key={row.label} className="flex flex-wrap gap-x-2">
                <dt className="font-semibold">{row.label}</dt>
                <dd className={isTodo(row.value) ? "font-medium text-[#B98A2E]" : ""}>
                  {row.value}
                </dd>
              </div>
            ))}
            <div className="flex flex-wrap gap-x-2">
              <dt className="font-semibold">{t.contentLabel}</dt>
              <dd className={isTodo(OWNER_NAME) ? "font-medium text-[#B98A2E]" : ""}>
                {OWNER_NAME}
              </dd>
            </div>
          </dl>
        </section>

        {/* Datenschutzerklärung */}
        <section className="mb-5 rounded-3xl border border-[#E5DCC8] bg-white p-5">
          <h2 className="mb-1 font-serif text-lg font-bold">{t.privacyTitle}</h2>
          <p className="mb-2 text-sm text-[#1E2B22]/70">{t.privacyIntro}</p>
          <ul className="mb-3 list-disc space-y-1.5 pl-5 text-sm">
            {t.bullets.map((b) => (
              <li key={b.slice(0, 32)}>{b}</li>
            ))}
          </ul>
          <p className="mb-2 text-sm">{t.photoNote}</p>
          <p className="text-sm">{t.processorsNote}</p>
        </section>

        {/* Права и платежи */}
        <section className="mb-5 rounded-3xl border border-[#E5DCC8] bg-white p-5">
          <h2 className="mb-1 font-serif text-lg font-bold">{t.rightsTitle}</h2>
          <p className="mb-2 text-sm">
            {t.rights.replace("{EMAIL}", OWNER_EMAIL)}
          </p>
          <p className="text-sm">{t.refundNote}</p>
        </section>

        <footer className="pb-8 text-center text-xs text-[#1E2B22]/60">
          <p className="mb-2">{t.disclaimer}</p>
          <p className="mb-2">
            <a href={BOT_LINK} className="font-medium text-[#B98A2E] underline">
              @GlamAIStudioBot
            </a>
            {" · "}
            <a href="/" className="font-medium text-[#B98A2E] underline">
              {t.backHome}
            </a>
          </p>
          <p>GlamAI Studio · {APP_VERSION}</p>
        </footer>
      </main>
    </div>
  );
}
