import type { Locale } from "@/i18n/locale";
import type { AiContent } from "../types";

/**
 * The AI-assistant product page (/ai-asystent, /en/ai-assistant): its plans, setup terms and FAQ, plus the facts
 * the chat on the site answers from. Edited in the admin («AI-асистент»); layout texts stay in the components.
 */
export const aiContent: Record<Locale, AiContent> = {
  uk: {
    currency: "грн / міс",
    priceFrom: "від 990 грн / міс",
    plans: [
      {
        name: "Старт",
        chips: ["300 ЧАТІВ", "1 МОВА"],
        desc: "Невеликий сайт або лендінг",
        price: "990",
        items: ["Заявки в Telegram", "Колір, аватар, ім'я під бренд", "Історія чатів за 30 днів", "Підтримка в Telegram"],
        featured: false,
      },
      {
        name: "Бізнес",
        chips: ["1 000 ЧАТІВ", "3 МОВИ"],
        desc: "Магазин чи сервіс з потоком клієнтів",
        price: "1 990",
        items: ["Усе з тарифу Старт", "Сам починає розмову", "Історія за рік і пошук", "Звіт щомісяця"],
        featured: true,
      },
      {
        name: "Про",
        chips: ["3 000 ЧАТІВ", "3 САЙТИ"],
        desc: "Мережа, кілька сайтів або філій",
        price: "3 490",
        items: ["Усе з тарифу Бізнес", "Заявки у вашу CRM", "Кілька сайтів в одному кабінеті", "Пріоритетна підтримка"],
        featured: false,
      },
    ],
    setupTitle: "Підключення безкоштовно — при оплаті за 3 місяці",
    setupText: "Помісячно — підключення 990 грн. Налаштуємо базу знань, дизайн чату й Telegram, встановимо на сайт.",
    faq: [
      {
        q: "На яких сайтах працює асистент?",
        a: "Framer, Webflow, WordPress, Shopify, Next.js або звичайний HTML. Ми додаємо один рядок коду — дизайн сайту не змінюється.",
      },
      {
        q: "Звідки він знає про мій бізнес?",
        a: "Ви надсилаєте ціни, умови й відповіді на часті питання — ми збираємо з них базу знань і перевіряємо відповіді перед запуском. Асистент відповідає тільки з неї.",
      },
      {
        q: "Що, якщо він не знає відповіді?",
        a: "Він не вигадує. Чесно каже, що уточнить, бере контакт клієнта і передає питання вам у Telegram — а ми додаємо відповідь у базу.",
      },
      {
        q: "Хто бачить історію чатів?",
        a: "Тільки ви — у своєму кабінеті. Там можна шукати по розмовах, фільтрувати заявки й вивантажувати їх в Excel. На тарифі «Старт» історія зберігається 30 днів, на «Бізнес» і «Про» — рік.",
      },
      {
        q: "Що буде, якщо чатів більше за ліміт?",
        a: "Асистент не вимкнеться посеред місяця. Ми попередимо заздалегідь і запропонуємо перейти на більший тариф.",
      },
      {
        q: "Чи безпечні дані моїх клієнтів?",
        a: "Так. Контакти й переписку бачите тільки ви, з'єднання захищене. Ми не продаємо дані й не використовуємо їх для реклами.",
      },
    ],
    agentNotes:
      "MIROFORM продає AI-асистента для сайтів: чат відповідає клієнтам 24/7 за ~3 секунди з бази знань бізнесу, уточнює деталі, бере ім'я й телефон і надсилає заявку в Telegram (на тарифі «Про» — у CRM). Запуск — за добу: клієнт надсилає ціни й відповіді, ми налаштовуємо асистента й додаємо один рядок коду на сайт (Framer, Webflow, WordPress, Shopify, Next.js, HTML). Дизайн чату (колір, аватар, ім'я, тон) — під бренд. Безкоштовне демо — на сайті клієнта.",
  },
  en: {
    currency: "/ month",
    priceFrom: "from $29 / month",
    plans: [
      {
        name: "Start",
        chips: ["300 CHATS", "1 LANGUAGE"],
        desc: "A small website or landing page",
        price: "$29",
        items: ["Leads in Telegram", "Your color, avatar and name", "30-day chat history", "Support in Telegram"],
        featured: false,
      },
      {
        name: "Business",
        chips: ["1,000 CHATS", "3 LANGUAGES"],
        desc: "A store or service with steady traffic",
        price: "$59",
        items: ["Everything in Start", "Starts the conversation", "1-year history and search", "Monthly report"],
        featured: true,
      },
      {
        name: "Pro",
        chips: ["3,000 CHATS", "3 SITES"],
        desc: "Chains, several sites or locations",
        price: "$99",
        items: ["Everything in Business", "Leads in your CRM", "Several sites in one dashboard", "Priority support"],
        featured: false,
      },
    ],
    setupTitle: "Free setup — when you pay for 3 months",
    setupText: "Monthly plans — a one-time $29 setup fee. We build the knowledge base, style the chat, connect Telegram and install it on your site.",
    faq: [
      {
        q: "Which websites does the assistant work on?",
        a: "Framer, Webflow, WordPress, Shopify, Next.js or plain HTML. We add one line of code — your site's design stays the same.",
      },
      {
        q: "How does it know about my business?",
        a: "You send us your prices, terms and answers to common questions — we turn them into a knowledge base and check the answers before launch. The assistant answers only from it.",
      },
      {
        q: "What if it doesn't know the answer?",
        a: "It never makes things up. It says it will check, takes the customer's contact and sends you the question in Telegram — and we add the answer to the knowledge base.",
      },
      {
        q: "Who can see the chat history?",
        a: "Only you, in your dashboard. You can search conversations, filter leads and export them to Excel. On Start the history is kept for 30 days, on Business and Pro — for a year.",
      },
      {
        q: "What happens if I go over the chat limit?",
        a: "The assistant won't switch off mid-month. We'll let you know in advance and suggest a bigger plan.",
      },
      {
        q: "Is my customers' data safe?",
        a: "Yes. Only you see contacts and conversations, and the connection is encrypted. We never sell data or use it for ads.",
      },
    ],
    agentNotes:
      "MIROFORM sells an AI assistant for websites: the chat answers customers 24/7 in about 3 seconds from the business's knowledge base, asks follow-up questions, takes a name and phone number and sends the lead to Telegram (to a CRM on the Pro plan). Launch takes one day: the client sends prices and answers, we set up the assistant and add one line of code to the site (Framer, Webflow, WordPress, Shopify, Next.js, HTML). The chat design (color, avatar, name, tone) matches the brand. A free demo runs on the client's own site.",
  },
};
