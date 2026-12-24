'use client';

import React, { useState, useRef, useEffect } from 'react';
import {
  MessageCircle,
  Bot,
  Sparkles,
  Send,
  X,
  ChevronRight,
  Phone,
  ShieldCheck,
  UserCheck,
  Cpu,
  RefreshCw,
  ArrowRight,
  CheckCircle2,
} from 'lucide-react';

import { useLocale, useTranslations } from 'next-intl';
import { VoiceInputButton } from '@/components/ui/VoiceInputButton';
import { isBotOrCrawler } from '@/utils/isBot';
import { ChatMarkdown } from '@/components/ui/ChatMarkdown';
import { setChatPanelOpen } from '@/hooks/useChatPanelOpen';
import { usePathname } from 'next/navigation';
import { showsMobileTabBar } from '@/data/mobileTabBar';
import { trackGenerateLead, trackWhatsAppClick } from '@/lib/analytics/trackLead';
import { useFooterVisibility } from '@/hooks/useFooterVisibility';

interface ChatMessage {
  role: 'system' | 'user' | 'assistant';
  content: string;
  providerUsed?: string;
  id?: string;
  timestamp?: Date;
}

export function ConciergeWidget() {
  const locale = useLocale();
  const t = useTranslations();
  // En móvil, donde hay barra inferior tipo app, Pyro se abre desde ella y el botón flotante se oculta.
  const withTabBar = showsMobileTabBar(usePathname());
  const GREETINGS_BY_LOCALE: Record<string, string> = {
    es: '¡Hola! ¿Cómo estás? 👋 Soy **Pyro**, el asistente virtual (soy un bot) de Vermilion Routes.\n\nPregúntame lo que quieras sobre Ecuador y Galápagos. Y si prefieres hablar con una persona o agendar una llamada, dímelo y te paso enseguida.',
    en: 'Hi there, how are you? 👋 I am **Pyro**, the virtual assistant (a bot) at Vermilion Routes.\n\nAsk me anything about Ecuador and Galápagos. If you would rather talk to a person or book a call, just say so and I will connect you right away.',
    fr: 'Bonjour, comment allez-vous ? 👋 Je suis **Pyro**, l’assistant virtuel (un bot) de Vermilion Routes.\n\nPosez-moi vos questions sur l’Équateur et les Galápagos. Si vous préférez parler à une personne ou prévoir un appel, dites-le-moi et je vous mets en relation.',
    de: 'Hallo, wie geht es Ihnen? 👋 Ich bin **Pyro**, der virtuelle Assistent (ein Bot) von Vermilion Routes.\n\nFragen Sie mich alles über Ecuador und Galápagos. Wenn Sie lieber mit einem Menschen sprechen oder einen Anruf vereinbaren möchten, sagen Sie es einfach.',
    it: 'Ciao, come stai? 👋 Sono **Pyro**, l’assistente virtuale (un bot) di Vermilion Routes.\n\nChiedimi ciò che vuoi su Ecuador e Galápagos. Se preferisci parlare con una persona o fissare una chiamata, dimmelo e ti metto in contatto.',
    pt: 'Olá, tudo bem? 👋 Sou **Pyro**, o assistente virtual (um bot) da Vermilion Routes.\n\nPergunte o que quiser sobre o Equador e Galápagos. Se preferir falar com uma pessoa ou agendar uma ligação, é só dizer.',
    ja: 'こんにちは、お元気ですか？👋 Vermilion Routesのバーチャルアシスタント（ボット）の**Pyro**です。\n\nエクアドルとガラパゴスについて何でもお聞きください。担当者との会話や電話のご予約をご希望の場合は、すぐにおつなぎします。',
    zh: '您好，最近好吗？👋 我是 Vermilion Routes 的虚拟助手（机器人）**Pyro**。\n\n关于厄瓜多尔和加拉帕戈斯，欢迎随时提问。如果您想与真人沟通或预约通话，请告诉我，我马上为您转接。',
  };

  const TOUR_INQUIRY_BY_LOCALE: Record<string, (title: string) => string> = {
    es: (title) => `¡Hola! Veo que te interesa la expedición **${title}**. Con gusto puedo asesorarte con itinerarios, mejores temporadas y cotizaciones personalizadas. ¿En qué fechas planeas viajar?`,
    en: (title) => `Hello! I see you are interested in the **${title}** expedition. I can assist you with availability, custom itineraries, and rates. When are you planning to travel?`,
    fr: (title) => `Bonjour ! Je vois que l'expédition **${title}** vous intéresse. Je serais ravie de vous renseigner sur les disponibilités et itinéraires sur mesure. Quelles sont vos dates ?`,
    de: (title) => `Hallo! Ich sehe, dass Sie sich für die Expedition **${title}** interessieren. Gerne helfe ich Ihnen mit Reisedaten und maßgeschneiderten Angeboten weiter. Wann möchten Sie reisen?`,
    it: (title) => `Ciao! Vedo che sei interessato alla spedizione **${title}**. Sarò felice di fornirti disponibilità e dettagli su misura. In quali date vorresti viaggiare?`,
    pt: (title) => `Olá! Vejo que tem interesse na expedição **${title}**. Terei todo o prazer em ajudar com disponibilidade e roteiros personalizados. Quais são as suas datas de viagem?`,
    ja: (title) => `こんにちは！**${title}**のツアーにご興味をお持ちいただきありがとうございます。日程やカスタマイズについてご案内いたします。ご旅行の予定時期をお知らせください。`,
    zh: (title) => `您好！看到您对**${title}**行程感兴趣。我很乐意为您提供具体的行程细节、排期及定制报价。请问您计划什么时候出行？`,
  };

  const TOOLTIP_TEXT: Record<string, string> = {
    es: '¡Chatea con nosotros! WhatsApp & Especialista',
    en: 'Chat with us! WhatsApp & Travel Specialist',
    fr: 'Discutez avec nous ! WhatsApp & Conseiller',
    de: 'Chatten Sie mit uns! WhatsApp & Assistent',
    it: 'Chatta con noi! WhatsApp & Assistente',
    pt: 'Converse conosco! WhatsApp e Assistente',
    ja: 'チャットでお問い合わせ！WhatsApp & AI',
    zh: '在线咨询！WhatsApp 与专属顾问',
  };

  const LUXURY_CONCIERGE_I18N: Record<string, {
    title: string;
    subtitle: string;
    responseGuarantee: string;
    whatsappBtn: string;
    smsBtn: string;
    aiBtn: string;
    waMessage: string;
    smsMessage: string;
  }> = {
    en: {
      title: 'Have questions about Galapagos?',
      subtitle: 'Text our Expedition Designers (US SMS / WhatsApp)',
      responseGuarantee: '⚡ Response under 15 min',
      whatsappBtn: 'WhatsApp',
      smsBtn: 'US SMS',
      aiBtn: 'AI Concierge',
      waMessage: 'Hello Vermilion Routes! I have a question about Galapagos expeditions and private cabin availability.',
      smsMessage: 'Hello Vermilion Routes! I have a question about Galapagos expeditions and private cabin availability.',
    },
    es: {
      title: '¿Preguntas sobre Galápagos?',
      subtitle: 'Escribe a nuestros Diseñadores (SMS / WhatsApp)',
      responseGuarantee: '⚡ Respuesta en < 15 min',
      whatsappBtn: 'WhatsApp',
      smsBtn: 'SMS Directo',
      aiBtn: 'Concierge AI',
      waMessage: '¡Hola Vermilion Routes! Tengo consultas sobre expediciones a Galápagos y disponibilidad de cabinas.',
      smsMessage: '¡Hola Vermilion Routes! Tengo consultas sobre expediciones a Galápagos y disponibilidad de cabinas.',
    },
    fr: {
      title: 'Des questions sur les Galápagos ?',
      subtitle: 'Écrivez à nos concepteurs (SMS / WhatsApp)',
      responseGuarantee: '⚡ Réponse en < 15 min',
      whatsappBtn: 'WhatsApp',
      smsBtn: 'SMS Direct',
      aiBtn: 'Concierge IA',
      waMessage: 'Bonjour Vermilion Routes ! J\'ai des questions sur les expéditions aux Galápagos et les disponibilités.',
      smsMessage: 'Bonjour Vermilion Routes ! J\'ai des questions sur les expéditions aux Galápagos et les disponibilités.',
    },
    de: {
      title: 'Fragen zu Galápagos?',
      subtitle: 'Schreiben Sie unseren Designern (SMS / WhatsApp)',
      responseGuarantee: '⚡ Antwort in < 15 Min.',
      whatsappBtn: 'WhatsApp',
      smsBtn: 'SMS',
      aiBtn: 'KI-Concierge',
      waMessage: 'Hallo Vermilion Routes! Ich habe eine Frage zu Galápagos-Expeditionen und verfügbaren Kabinen.',
      smsMessage: 'Hallo Vermilion Routes! Ich habe eine Frage zu Galápagos-Expeditionen und verfügbaren Kabinen.',
    },
    it: {
      title: 'Domande sulle Galápagos?',
      subtitle: 'Scrivi ai nostri Expedition Designer (SMS / WhatsApp)',
      responseGuarantee: '⚡ Risposta in < 15 min',
      whatsappBtn: 'WhatsApp',
      smsBtn: 'SMS Diretto',
      aiBtn: 'Concierge AI',
      waMessage: 'Buongiorno Vermilion Routes! Ho delle domande sulle spedizioni alle Galapagos e disponibilità cabine.',
      smsMessage: 'Buongiorno Vermilion Routes! Ho delle domande sulle spedizioni alle Galapagos e disponibilità cabine.',
    },
    pt: {
      title: 'Dúvidas sobre Galápagos?',
      subtitle: 'Fale com nossos Designers (SMS / WhatsApp)',
      responseGuarantee: '⚡ Resposta em < 15 min',
      whatsappBtn: 'WhatsApp',
      smsBtn: 'SMS Direto',
      aiBtn: 'Concierge IA',
      waMessage: 'Olá Vermilion Routes! Tenho dúvidas sobre as expedições em Galápagos e disponibilidade de cabinas.',
      smsMessage: 'Olá Vermilion Routes! Tenho dúvidas sobre as expedições em Galápagos e disponibilidade de cabinas.',
    },
    ja: {
      title: 'ガラパゴス旅行についてのご質問？',
      subtitle: '遠征デザイナーに直接連絡（SMS / WhatsApp）',
      responseGuarantee: '⚡ 15分以内の回答保証',
      whatsappBtn: 'WhatsApp',
      smsBtn: 'SMS送信',
      aiBtn: 'AIコンシェルジュ',
      waMessage: 'Vermilion Routes ご担当者様、ガラパゴス遠征ツアーと客室の空き状況について質問があります。',
      smsMessage: 'Vermilion Routes ご担当者様、ガラパゴス遠征ツアーと客室の空き状況について質問があります。',
    },
    zh: {
      title: '关于加拉帕戈斯行程有疑问？',
      subtitle: '直接联络探险定制专家（短信 / WhatsApp）',
      responseGuarantee: '⚡ 承诺 15 分钟内快速回复',
      whatsappBtn: 'WhatsApp',
      smsBtn: '短信咨询',
      aiBtn: 'AI 礼宾顾问',
      waMessage: '您好 Vermilion Routes！我想咨询加拉帕戈斯群岛探险航线及游艇舱位余位。',
      smsMessage: '您好 Vermilion Routes！我想咨询加拉帕戈斯群岛探险航线及游艇舱位余位。',
    },
  };

  const defaultGreeting = GREETINGS_BY_LOCALE[locale] || GREETINGS_BY_LOCALE.en;
  const conciergeCopy = LUXURY_CONCIERGE_I18N[locale] || LUXURY_CONCIERGE_I18N.en;

  const [isOpenMenu, setIsOpenMenu] = useState(false);
  const [isOpenChat, setIsOpenChat] = useState(false);
  const [isCalloutVisible, setIsCalloutVisible] = useState(true);
  const isFooterVisible = useFooterVisibility();
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: '1',
      role: 'assistant',
      content: defaultGreeting,
      timestamp: new Date(),
    },
  ]);
  const [inputMessage, setInputMessage] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [selectedProvider, setSelectedProvider] = useState<string>('google');
  const [sessionId] = useState(() => `session_${Date.now()}_${Math.random().toString(36).substring(2,9)}`);
  const [leadCaptured, setLeadCaptured] = useState(false);

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const phoneNumber = '593960039156';

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    if (isOpenChat) {
      scrollToBottom();
    }
  }, [messages, isOpenChat]);

  // Avisa a los botones flotantes (WhatsApp, Cookies) para que no tapen el menú ni el chat
  useEffect(() => {
    setChatPanelOpen(isOpenMenu || isOpenChat);
  }, [isOpenMenu, isOpenChat]);

  useEffect(() => () => setChatPanelOpen(false), []);

  // Update default greeting if locale changes
  useEffect(() => {
    setMessages((prev) => {
      if (prev.length <= 1) {
        return [
          {
            id: '1',
            role: 'assistant',
            content: defaultGreeting,
            timestamp: new Date(),
          },
        ];
      }
      return prev;
    });
  }, [defaultGreeting]);

  // Listen for open concierge events
  useEffect(() => {
    const handleOpenGeneral = () => {
      setIsOpenMenu(false);
      setIsOpenChat(true);
    };

    const handleOpenTour = (e: Event) => {
      const customEvent = e as CustomEvent<{ tourTitle?: string }>;
      setIsOpenMenu(false);
      setIsOpenChat(true);
      if (customEvent.detail?.tourTitle) {
        const title = customEvent.detail.tourTitle;
        const inquiryFn = TOUR_INQUIRY_BY_LOCALE[locale] || TOUR_INQUIRY_BY_LOCALE.en;
        const inquiryPrompt = inquiryFn(title);
        
        setMessages((prev) => {
          const alreadyHasTourMsg = prev.some((m) => m.content.includes(title));
          if (alreadyHasTourMsg) return prev;
          return [
            ...prev,
            {
              id: Date.now().toString(),
              role: 'assistant',
              content: inquiryPrompt,
              timestamp: new Date(),
            },
          ];
        });
      }
    };

    window.addEventListener('open-concierge-chat', handleOpenGeneral);
    window.addEventListener('open-tour-chat', handleOpenTour);
    return () => {
      window.removeEventListener('open-concierge-chat', handleOpenGeneral);
      window.removeEventListener('open-tour-chat', handleOpenTour);
    };
  }, [locale]);

  const handleSendMessage = async (textToSend?: string) => {
    const query = textToSend || inputMessage.trim();
    if (!query || isLoading) return;

    const newMessages: ChatMessage[] = [...messages, { role: 'user', content: query }];
    setMessages(newMessages);
    setInputMessage('');
    setIsLoading(true);

    try {
      const res = await fetch('/api/concierge/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messages: newMessages.map((m) => ({ role: m.role, content: m.content })),
          provider: selectedProvider,
          locale: locale || 'en',
          sessionId,
        }),
      });

      const data = await res.json();
      if (res.ok && data.success) {
        setMessages((prev) => [
          ...prev,
          {
            role: 'assistant',
            content: data.message,
            providerUsed: data.providerUsed,
          },
        ]);
        if (data.leadSubmitted && !leadCaptured) {
          setLeadCaptured(true);
          trackGenerateLead({ method: 'ai_concierge', placement: 'concierge_chat' });
        }
      } else {
        throw new Error(data.error || 'Failed to get response');
      }
    } catch (err: any) {
      console.error('Concierge Chat error:', err);
      setMessages((prev) => [
        ...prev,
        {
          role: 'assistant',
          content: t('concierge.errorFallback'),
          providerUsed: 'Fallback System',
        },
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  const getWhatsAppLink = (customText?: string) => {
    const defaultText = customText
      ? encodeURIComponent(customText)
      : encodeURIComponent(t('concierge.defaultWaMessage'));
    return `https://wa.me/${phoneNumber}?text=${defaultText}`;
  };

  const transferChatToWhatsApp = () => {
    const lastUserMsgs = messages.filter((m) => m.role === 'user').map((m) => m.content).join(' | ');
    const summary = t('concierge.transferSummary', { topics: (lastUserMsgs || 'Ecuador & Galápagos').slice(0, 500) });
    trackWhatsAppClick('concierge_transfer');
    window.open(getWhatsAppLink(summary), '_blank', 'noopener,noreferrer');
  };

  if (isBotOrCrawler()) return null;

  return (
    <>
      {/* FLOATING CONCIERGE BUTTON */}
      <div
        className={`fixed right-4 z-50 hidden md:flex md:bottom-[10rem] flex-col items-end sm:right-6 transition-all duration-300 ${
          isFooterVisible
            ? 'opacity-0 pointer-events-none translate-y-3'
            : 'opacity-100 pointer-events-auto translate-y-0'
        }`}
      >
        {/* POPOVER SELECTION MENU */}
        {isOpenMenu && !isOpenChat && (
          <div className="mb-4 w-80 sm:w-96 bg-zinc-900/95 backdrop-blur-xl border border-amber-500/30 rounded-2xl shadow-2xl p-4 text-white animate-in fade-in slide-in-from-bottom-4 duration-200">
            <div className="flex items-center justify-between pb-3 border-b border-zinc-800">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-full bg-amber-500/20 flex items-center justify-center border border-amber-500/40 text-amber-400">
                  <Sparkles className="w-4 h-4" />
                </div>
                <div>
                  <h4 className="font-serif text-sm font-semibold text-amber-200">
                    {t('concierge.title')}
                  </h4>
                  <p className="text-[11px] text-zinc-400">{t('concierge.selectAssistance')}</p>
                </div>
              </div>
              <button
                suppressHydrationWarning
                onClick={() => setIsOpenMenu(false)}
                className="text-zinc-400 hover:text-white p-1 rounded-lg hover:bg-zinc-800 transition-colors cursor-pointer"
                aria-label={t('concierge.closeChat')}
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="mt-3 space-y-2">
              {/* Option 1: AI Concierge */}
              <button
                suppressHydrationWarning
                onClick={() => {
                  setIsOpenMenu(false);
                  setIsOpenChat(true);
                }}
                className="w-full text-left p-3 rounded-xl bg-gradient-to-r from-amber-950/40 to-zinc-800/60 hover:from-amber-900/50 hover:to-zinc-800 border border-amber-500/30 hover:border-amber-400/60 transition-all duration-200 group flex items-start gap-3 cursor-pointer"
              >
                <div className="p-2.5 rounded-xl bg-amber-500 text-zinc-950 font-bold group-hover:scale-105 transition-transform shadow-lg shadow-amber-500/20 mt-0.5">
                  <Bot className="w-5 h-5" />
                </div>
                <div className="flex-1">
                  <div className="flex items-center justify-between">
                    <span className="font-medium text-xs text-amber-200 flex items-center gap-1.5">
                      {t('concierge.aiConcierge')} <span className="text-[10px] bg-amber-400/20 text-amber-300 px-1.5 py-0.5 rounded-md">{t('concierge.aiConciergeBadge')}</span>
                    </span>
                    <ChevronRight className="w-4 h-4 text-amber-400 group-hover:translate-x-1 transition-transform" />
                  </div>
                  <p className="text-[11px] text-zinc-300 mt-0.5">
                    {t('concierge.aiConciergeDesc')}
                  </p>
                </div>
              </button>

              {/* Option 2: Human Specialist on WhatsApp */}
              <a
                href={getWhatsAppLink()}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => setIsOpenMenu(false)}
                className="w-full text-left p-3 rounded-xl bg-zinc-800/50 hover:bg-emerald-950/40 border border-zinc-700/60 hover:border-emerald-500/40 transition-all duration-200 group flex items-start gap-3 cursor-pointer"
              >
                <div className="p-2.5 rounded-xl bg-emerald-500 text-white font-bold group-hover:scale-105 transition-transform shadow-lg shadow-emerald-500/20 mt-0.5">
                  <MessageCircle className="w-5 h-5" />
                </div>
                <div className="flex-1">
                  <div className="flex items-center justify-between">
                    <span className="font-medium text-xs text-emerald-300 flex items-center gap-1.5">
                      {t('concierge.directWhatsapp')} <span className="text-[10px] bg-emerald-500/20 text-emerald-300 px-1.5 py-0.5 rounded-md">{t('concierge.directWhatsappBadge')}</span>
                    </span>
                    <ChevronRight className="w-4 h-4 text-emerald-400 group-hover:translate-x-1 transition-transform" />
                  </div>
                  <p className="text-[11px] text-zinc-300 mt-0.5">
                    {t('concierge.directWhatsappDesc')}
                  </p>
                </div>
              </a>
            </div>

            <div className="mt-3 pt-2 border-t border-zinc-800/80 flex items-center justify-between text-[10px] text-zinc-400">
              <span className="flex items-center gap-1">
                <ShieldCheck className="w-3 h-3 text-amber-400" /> {t('concierge.authorizedOperator')}
              </span>
              <span className="text-zinc-500">{t('concierge.responseTime')}</span>
            </div>
          </div>
        )}



        {/* TRIGGER BUTTON WITH HOVER TOOLTIP & POINTER */}
        {!isOpenChat && (
          <button
            suppressHydrationWarning
            onClick={() => setIsOpenMenu(!isOpenMenu)}
            className="relative flex items-center justify-center w-12 h-12 sm:w-14 sm:h-14 bg-gradient-to-tr from-amber-600 to-emerald-600 hover:from-amber-500 hover:to-emerald-500 text-white rounded-full shadow-2xl shadow-amber-900/40 hover:shadow-emerald-500/50 hover:scale-110 active:scale-95 transition-all duration-300 group border-2 border-white/30 cursor-pointer"
            aria-label={t('concierge.openMenu')}
          >
            {/* Tooltip on hover */}
            <div className="absolute left-[68px] top-1/2 -translate-y-1/2 bg-zinc-950/95 backdrop-blur-md text-white text-xs font-semibold px-3.5 py-2 rounded-xl whitespace-nowrap opacity-0 group-hover:opacity-100 transition-all duration-300 pointer-events-none shadow-2xl border border-amber-500/40 flex items-center gap-2 -translate-x-2 group-hover:translate-x-0 z-50">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse shrink-0" />
              <span className="text-zinc-100 font-medium tracking-wide">
                {TOOLTIP_TEXT[locale] || TOOLTIP_TEXT.en}
              </span>
              <span className="absolute -left-1 top-1/2 -translate-y-1/2 w-2 h-2 bg-zinc-950 border-b border-l border-amber-500/40 rotate-45" />
            </div>

            {/* Pulsing Aura */}
            <span className="absolute inset-0 rounded-full bg-amber-500 animate-ping opacity-25 group-hover:opacity-45" />
            
            <div className="relative z-10 flex items-center justify-center">
              {isOpenMenu ? (
                <X className="w-6 h-6 stroke-[2.5]" />
              ) : (
                <Bot className="w-7 h-7 stroke-[2.2] animate-bounce-short group-hover:scale-110 transition-transform" />
              )}
            </div>

            {/* Notification Badge */}
            <span className="absolute -top-1 -right-1 w-4 h-4 bg-emerald-500 border-2 border-zinc-950 rounded-full animate-pulse" />
          </button>
        )}
      </div>

      {/* INTERACTIVE AI CONCIERGE CHAT DRAWER */}
      {isOpenChat && (
        <div className="fixed bottom-4 left-4 z-50 w-[92vw] sm:w-[420px] h-[600px] max-h-[85vh] bg-zinc-950 text-white rounded-2xl shadow-2xl border border-zinc-800 flex flex-col overflow-hidden animate-in fade-in slide-in-from-bottom-6 duration-300">
          {/* CHAT HEADER */}
          <div className="bg-gradient-to-r from-zinc-900 via-zinc-900 to-amber-950/60 p-3.5 border-b border-zinc-800 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="relative">
                <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-amber-500 to-emerald-500 p-0.5 shadow-md">
                  <div className="w-full h-full bg-zinc-900 rounded-full flex items-center justify-center text-amber-400">
                    <Bot className="w-5 h-5" />
                  </div>
                </div>
                <span className="absolute bottom-0 right-0 w-3 h-3 bg-emerald-500 border-2 border-zinc-900 rounded-full" />
              </div>
              <div>
                <div className="flex items-center gap-1.5">
                  <h3 className="font-serif font-semibold text-sm text-amber-100">Pyro</h3>
                    <span className="text-[10px] bg-amber-500/20 text-amber-300 px-1.5 py-0.2 rounded font-sans">
                      {t('concierge.aiConcierge')}
                    </span>
                </div>
                <p className="text-[11px] text-zinc-400 flex items-center gap-1">
                  <span>{t('concierge.aiSpecialistTitle')}</span>
                </p>
              </div>
            </div>

            <div className="flex items-center gap-1">
              <button
                suppressHydrationWarning
                onClick={() => setIsOpenChat(false)}
                className="text-zinc-400 hover:text-white p-1.5 rounded-lg hover:bg-zinc-800 transition-colors"
                aria-label={t('concierge.closeChat')}
              >
                <X className="w-5 h-5" />
              </button>
            </div>
          </div>

          {/* QUICK PROMPT PILLS */}
          <div className="bg-zinc-900/80 px-3 py-2 border-b border-zinc-800/60 overflow-x-auto flex items-center gap-2 no-scrollbar">
            <span className="text-[10px] text-zinc-400 shrink-0 flex items-center gap-1">
              <Sparkles className="w-3 h-3 text-amber-400" /> {t('concierge.suggestions')}
            </span>
            <button
              suppressHydrationWarning
              onClick={() => handleSendMessage(t('concierge.sugg1'))}
              className="text-[11px] whitespace-nowrap bg-zinc-800 hover:bg-amber-950/50 hover:border-amber-500/40 border border-zinc-700/60 text-zinc-200 px-2.5 py-1 rounded-full transition-colors"
            >
              {t('concierge.pillCruises')}
            </button>
            <button
              suppressHydrationWarning
              onClick={() => handleSendMessage(t('concierge.sugg2'))}
              className="text-[11px] whitespace-nowrap bg-zinc-800 hover:bg-amber-950/50 hover:border-amber-500/40 border border-zinc-700/60 text-zinc-200 px-2.5 py-1 rounded-full transition-colors"
            >
              {t('concierge.pillCombo')}
            </button>
            <button
              suppressHydrationWarning
              onClick={() => handleSendMessage(t('concierge.sugg3'))}
              className="text-[11px] whitespace-nowrap bg-zinc-800 hover:bg-amber-950/50 hover:border-amber-500/40 border border-zinc-700/60 text-zinc-200 px-2.5 py-1 rounded-full transition-colors"
            >
              {t('concierge.pillQuote')}
            </button>
          </div>

          {/* CHAT MESSAGES STREAM */}
          <div className="flex-1 p-4 overflow-y-auto space-y-4 text-xs sm:text-sm bg-zinc-950/50">
            {messages.map((msg, index) => (
              <div
                key={index}
                className={`flex gap-2.5 ${
                  msg.role === 'user' ? 'justify-end' : 'justify-start'
                }`}
              >
                {msg.role === 'assistant' && (
                  <div className="w-7 h-7 rounded-full bg-gradient-to-br from-amber-500 to-amber-700 flex items-center justify-center text-zinc-950 shrink-0 font-bold mt-1 shadow-sm">
                    <Bot className="w-4 h-4" />
                  </div>
                )}

                <div
                  className={`max-w-[85%] rounded-2xl p-3 shadow-md text-xs sm:text-sm leading-relaxed ${
                    msg.role === 'user'
                      ? 'bg-amber-600 text-white rounded-br-xs'
                      : 'bg-zinc-900 border border-zinc-800 text-zinc-200 rounded-bl-xs'
                  }`}
                >
                  {msg.role === 'assistant' ? (
                    <ChatMarkdown content={msg.content} />
                  ) : (
                    <div className="whitespace-pre-line">{msg.content}</div>
                  )}

                  {msg.providerUsed && (
                    <div className="mt-2 pt-1.5 border-t border-zinc-800/80 text-[10px] text-zinc-500 flex items-center justify-between">
                      <span>{msg.providerUsed}</span>
                      <span className="text-amber-400/80">Vermilion AI</span>
                    </div>
                  )}
                </div>
              </div>
            ))}

            {isLoading && (
              <div className="flex gap-2.5 justify-start items-center">
                <div className="w-7 h-7 rounded-full bg-amber-500/20 flex items-center justify-center text-amber-400 shrink-0">
                  <Bot className="w-4 h-4 animate-spin" />
                </div>
                <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-3 text-xs text-zinc-400 flex items-center gap-2">
                  <span className="inline-block w-2 h-2 rounded-full bg-amber-400 animate-pulse" />
                  <span>{t('concierge.crafting')}</span>
                </div>
              </div>
            )}

            <div ref={messagesEndRef} />
          </div>

          {/* LEAD CONFIRMATION BANNER */}
          {leadCaptured && (
            <div className="bg-emerald-950/60 border-t border-emerald-500/30 p-2.5 px-4 flex items-center justify-between text-emerald-300 text-xs">
              <span className="flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-400" /> {t('concierge.leadSaved')}
              </span>
              <span className="text-[10px] text-emerald-400/80">{t('concierge.advisorsWillContact')}</span>
            </div>
          )}

          {/* WHATSAPP TRANSFORMATION ACTION */}
          <div className="bg-zinc-900/90 px-3 py-2 border-t border-zinc-800 flex items-center justify-between">
            <span className="text-[11px] text-zinc-400">{t('concierge.preferHuman')}</span>
            <button
              suppressHydrationWarning
              onClick={transferChatToWhatsApp}
              className="text-[11px] font-medium bg-emerald-600/20 hover:bg-emerald-600/30 text-emerald-300 border border-emerald-500/40 px-2.5 py-1 rounded-lg transition-colors flex items-center gap-1.5"
            >
              <MessageCircle className="w-3.5 h-3.5 text-emerald-400" />
                {t('concierge.transferWhatsApp')}
            </button>
          </div>

          {/* CHAT INPUT FORM */}
          <p className="px-4 pt-2 text-[10px] leading-snug text-zinc-400">{t('concierge.aiDisclosure')}</p>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleSendMessage();
            }}
            className="p-3 bg-zinc-900 border-t border-zinc-800 flex items-center gap-2"
          >
            <input
              type="text"
              value={inputMessage}
              onChange={(e) => setInputMessage(e.target.value)}
              placeholder={t('concierge.typeMessage')}
              suppressHydrationWarning
              className="flex-1 bg-zinc-950 border border-zinc-800 text-white placeholder-zinc-500 text-xs sm:text-sm rounded-xl px-3 py-2.5 focus:outline-none focus:border-amber-500 transition-colors"
              disabled={isLoading}
            />
            <VoiceInputButton
              locale={locale}
              disabled={isLoading}
              labelStart={t('concierge.voiceStart')}
              labelStop={t('concierge.voiceStop')}
              onText={(text) => setInputMessage((prev) => (prev ? `${prev} ${text}` : text))}
            />
            <button
              type="submit"
              disabled={isLoading || !inputMessage.trim()}
              suppressHydrationWarning
              className="bg-amber-500 hover:bg-amber-400 disabled:opacity-50 disabled:hover:bg-amber-500 text-zinc-950 font-bold p-2.5 rounded-xl transition-transform active:scale-95 shadow-md flex items-center justify-center shrink-0"
              aria-label={t('concierge.sendMessage')}
            >
              <Send className="w-4 h-4" />
            </button>
          </form>
        </div>
      )}
    </>
  );
}
