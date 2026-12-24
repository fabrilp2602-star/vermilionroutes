import type { WaLocale } from './config';

/** Mensajes fijos (no generados por IA) en los 8 idiomas del sitio. */
export interface FixedTexts {
  /** Se antepone a la primera respuesta: el cliente sabe que habla con un bot. */
  intro: string;
  optOutConfirm: string;
  optInConfirm: string;
  handoff: string;
  aiFallback: string;
  textOnly: string;
}

export const FIXED_TEXTS: Record<WaLocale, FixedTexts> = {
  es: {
    intro: '¡Hola! ¿Cómo estás? Soy el asistente virtual (un bot) de Vermilion Routes. Si prefieres una persona o una llamada, escribe "asesor".',
    optOutConfirm: 'Listo, no te enviaremos más mensajes. Si quieres volver a escribirnos, responde ALTA.',
    optInConfirm: '¡Bienvenido de nuevo! ¿En qué viaje te ayudo?',
    handoff: 'Gracias. Te paso con un asesor de nuestro equipo en Quito, que te escribe por aquí en breve. 🙌 Si quieres una llamada o una cita, déjame el día, la hora y tu zona horaria.',
    aiFallback: 'Gracias por escribir a Vermilion Routes. Un asesor te responde por aquí en breve.',
    textOnly: 'Por ahora solo puedo leer mensajes de texto. ¿Me lo escribes, por favor? Así te ayudo más rápido.',
  },
  en: {
    intro: 'Hi, how are you? I am the virtual assistant (a bot) at Vermilion Routes. If you prefer a person or a call, just type "agent".',
    optOutConfirm: "Done, we won't message you again. If you want to talk to us later, reply START.",
    optInConfirm: 'Welcome back! Which trip can I help you with?',
    handoff: 'Thank you. I am passing you to an advisor from our Quito team, who will reply here shortly. 🙌 If you would like a call or an appointment, send me the day, time and your time zone.',
    aiFallback: 'Thanks for writing to Vermilion Routes. An advisor will reply here shortly.',
    textOnly: 'For now I can only read text messages. Could you type it for me? That way I can help you faster.',
  },
  fr: {
    intro: 'Bonjour ! Je suis l’assistant virtuel (un bot) de Vermilion Routes. Pour parler à une personne, écrivez « conseiller ».',
    optOutConfirm: 'C’est noté, nous ne vous enverrons plus de messages. Pour nous réécrire, répondez START.',
    optInConfirm: 'Bon retour ! Pour quel voyage puis-je vous aider ?',
    handoff: 'Merci. Je vous mets en relation avec un conseiller de notre équipe à Quito, qui vous répondra ici très bientôt. 🙌 Pour un appel ou un rendez-vous, indiquez le jour, l’heure et votre fuseau horaire.',
    aiFallback: 'Merci d’avoir écrit à Vermilion Routes. Un conseiller vous répondra ici très bientôt.',
    textOnly: 'Pour l’instant je ne lis que les messages texte. Pouvez-vous l’écrire ? Je vous aiderai plus vite.',
  },
  de: {
    intro: 'Hallo! Ich bin der virtuelle Assistent (ein Bot) von Vermilion Routes. Für einen Menschen schreiben Sie „Berater“.',
    optOutConfirm: 'Erledigt, wir schreiben Ihnen nicht mehr. Wenn Sie uns später schreiben möchten, antworten Sie START.',
    optInConfirm: 'Willkommen zurück! Bei welcher Reise kann ich helfen?',
    handoff: 'Danke. Ich verbinde Sie mit einem Berater unseres Teams in Quito, der Ihnen hier in Kürze antwortet. 🙌 Für einen Anruf oder Termin nennen Sie bitte Tag, Uhrzeit und Zeitzone.',
    aiFallback: 'Danke für Ihre Nachricht an Vermilion Routes. Ein Berater antwortet Ihnen hier in Kürze.',
    textOnly: 'Im Moment kann ich nur Textnachrichten lesen. Könnten Sie es bitte schreiben? So helfe ich Ihnen schneller.',
  },
  it: {
    intro: 'Ciao! Sono l’assistente virtuale (un bot) di Vermilion Routes. Per parlare con una persona scrivi "operatore".',
    optOutConfirm: 'Fatto, non ti invieremo altri messaggi. Se vuoi riscriverci, rispondi START.',
    optInConfirm: 'Bentornato! Per quale viaggio posso aiutarti?',
    handoff: 'Grazie. Ti passo a un consulente del nostro team a Quito, che ti risponderà qui a breve. 🙌 Per una chiamata o un appuntamento, indicami giorno, ora e fuso orario.',
    aiFallback: 'Grazie per aver scritto a Vermilion Routes. Un consulente ti risponderà qui a breve.',
    textOnly: 'Per ora posso leggere solo messaggi di testo. Me lo scrivi, per favore? Così ti aiuto più in fretta.',
  },
  pt: {
    intro: 'Olá! Sou o assistente virtual (um bot) da Vermilion Routes. Para falar com uma pessoa, escreva "atendente".',
    optOutConfirm: 'Pronto, não enviaremos mais mensagens. Se quiser falar conosco depois, responda START.',
    optInConfirm: 'Bem-vindo de volta! Em qual viagem posso ajudar?',
    handoff: 'Obrigado. Vou passar você para um consultor da nossa equipe em Quito, que responde aqui em breve. 🙌 Se quiser uma ligação ou um horário marcado, informe o dia, a hora e o seu fuso.',
    aiFallback: 'Obrigado por escrever para a Vermilion Routes. Um consultor responde aqui em breve.',
    textOnly: 'Por enquanto só consigo ler mensagens de texto. Pode escrever, por favor? Assim ajudo você mais rápido.',
  },
  ja: {
    intro: 'こんにちは！Vermilion Routesのバーチャルアシスタント（ボット）です。担当者をご希望の場合は「担当者」と送ってください。',
    optOutConfirm: '承知しました。今後メッセージはお送りしません。再開する場合は START と返信してください。',
    optInConfirm: 'おかえりなさい！どのご旅行についてお手伝いしましょうか？',
    handoff: 'ありがとうございます。キトのスタッフにおつなぎします。まもなくこちらでご連絡いたします。🙌 お電話やご予約をご希望の場合は、日付・時間・タイムゾーンをお知らせください。',
    aiFallback: 'Vermilion Routes へのご連絡ありがとうございます。まもなくスタッフがこちらでご返信いたします。',
    textOnly: '現在はテキストメッセージのみ読み取れます。文字で送っていただけますか？より早くご案内できます。',
  },
  zh: {
    intro: '您好！我是 Vermilion Routes 的虚拟助手（机器人）。如需人工服务，请发送"客服"。',
    optOutConfirm: '好的，我们将不再向您发送消息。如需再次联系，请回复 START。',
    optInConfirm: '欢迎回来！请问您想了解哪条行程？',
    handoff: '谢谢。我将为您转接基多团队的旅行顾问，他会尽快在这里回复您。🙌 如需电话或预约，请告诉我日期、时间和您所在的时区。',
    aiFallback: '感谢您联系 Vermilion Routes。旅行顾问会尽快在这里回复您。',
    textOnly: '目前我只能阅读文字消息。可以请您用文字发送吗？这样我能更快地帮助您。',
  },
};
