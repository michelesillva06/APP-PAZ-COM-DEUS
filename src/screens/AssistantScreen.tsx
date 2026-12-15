import React, { useEffect, useRef, useState } from 'react';
import { ArrowLeft, Plus, Send, Sparkles } from 'lucide-react';
import { DoveEmblem, PrayingHandsIcon } from '../components/BrandIcons';
import { INITIAL_CHAT_MESSAGES } from '../data/content';
import type { ChatMessage, UserProfile } from '../types/app';

interface AssistantScreenProps {
  user: UserProfile;
  messages: ChatMessage[];
  onSaveMessages: (messages: ChatMessage[]) => void;
  onBack: () => void;
}

const QUICK_PROMPTS = [
  'Estou ansioso hoje',
  'Preciso de força para trabalhar',
  'Um versículo de esperança',
];

function nowTimeLabel(): string {
  return new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
}

export const AssistantScreen: React.FC<AssistantScreenProps> = ({
  user,
  messages,
  onSaveMessages,
  onBack,
}) => {
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const listEndRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    listEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, loading]);

  const sendToAssistant = async (
    userText: string | null,
    mode: 'chat' | 'prayer' = 'chat'
  ) => {
    if (loading) return;
    setError(null);

    let updated = [...messages];
    if (userText && userText.trim()) {
      const userMsg: ChatMessage = {
        id: `u-${Date.now()}`,
        role: 'user',
        text: userText.trim(),
        timestamp: nowTimeLabel(),
      };
      updated = [...updated, userMsg];
      onSaveMessages(updated);
      setInput('');
    }

    setLoading(true);
    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messages: updated.map((m) => ({ role: m.role, text: m.text })),
          mode,
          context: `Nome do usuário: ${user.name}. Objetivo espiritual: ${user.spiritualGoal}.`,
        }),
      });

      const data = (await res.json()) as { reply?: string; error?: string };
      if (!res.ok || !data.reply) {
        throw new Error(data.error || 'Não foi possível responder agora.');
      }

      const aiMsg: ChatMessage = {
        id: `a-${Date.now()}`,
        role: 'assistant',
        text: data.reply,
        timestamp: nowTimeLabel(),
        showPrayerAction: mode !== 'prayer',
      };
      onSaveMessages([...updated, aiMsg]);
    } catch (err: unknown) {
      setError(
        err instanceof Error
          ? err.message
          : 'Erro de conexão com o assistente bíblico.'
      );
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim()) return;
    void sendToAssistant(input, 'chat');
  };

  const handleResetChat = () => {
    setError(null);
    onSaveMessages(INITIAL_CHAT_MESSAGES);
  };

  return (
    <div className="w-full max-w-3xl mx-auto px-4 sm:px-6 pt-4 pb-24 md:pb-8 flex flex-col min-h-[calc(100vh-4rem)] md:min-h-[calc(100vh-2rem)]">
      <header className="flex items-center justify-between py-2 mb-3 border-b border-[#EAE4D9]">
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={onBack}
            aria-label="Voltar"
            className="w-10 h-10 rounded-full flex items-center justify-center text-[#2E261E] hover:bg-[#EFECE4] transition-colors"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <button
            type="button"
            onClick={handleResetChat}
            aria-label="Nova conversa"
            title="Nova conversa"
            className="w-10 h-10 rounded-full flex items-center justify-center text-[#2E261E] hover:bg-[#EFECE4] transition-colors"
          >
            <Plus className="w-5 h-5" />
          </button>
        </div>

        <h1 className="font-serif text-[22px] sm:text-2xl font-semibold text-[#2E261E] text-center">
          Converse com a Palavra
        </h1>

        <div className="w-10 h-10 rounded-full bg-[#EFECE4] flex items-center justify-center shrink-0">
          <DoveEmblem className="w-6 h-6" color="#22402C" />
        </div>
      </header>

      <div className="flex-1 overflow-y-auto space-y-4 py-2 pr-1">
        {messages.map((msg) => {
          if (msg.role === 'user') {
            return (
              <div key={msg.id} className="flex items-end justify-end gap-2.5">
                <div className="max-w-[78%] rounded-2xl rounded-br-sm bg-[#EAE7E1] px-4 py-3 text-sm text-[#2E261E] leading-relaxed shadow-2xs">
                  {msg.text}
                </div>
                <img
                  src={user.avatarUrl}
                  alt={user.name}
                  referrerPolicy="no-referrer"
                  className="w-8 h-8 rounded-full object-cover shrink-0 border border-white shadow-2xs"
                />
              </div>
            );
          }

          return (
            <div key={msg.id} className="space-y-2.5">
              <div className="flex items-start gap-2.5">
                <div className="w-8 h-8 rounded-full bg-[#EFECE4] border border-[#E2DDD2] flex items-center justify-center shrink-0 mt-1">
                  <DoveEmblem className="w-5 h-5" color="#4B684E" />
                </div>
                <div className="max-w-[85%] rounded-2xl rounded-tl-sm bg-[#F5F2EB] border border-[#EAE4D9] px-4 py-3.5 text-sm text-[#2E261E] leading-relaxed whitespace-pre-line shadow-2xs">
                  {msg.text}
                </div>
              </div>

              {msg.showPrayerAction && (
                <div className="pl-10">
                  <button
                    type="button"
                    disabled={loading}
                    onClick={() => void sendToAssistant('Sim, por favor ore comigo agora.', 'prayer')}
                    className="inline-flex items-center gap-2 rounded-full bg-[#E3ECEF] hover:bg-[#D5E3E8] text-[#1D3E53] px-4 py-2 text-xs sm:text-sm font-medium transition-colors min-h-[40px] disabled:opacity-60"
                  >
                    <PrayingHandsIcon className="w-4 h-4" />
                    <span>Fazer uma oração</span>
                  </button>
                </div>
              )}
            </div>
          );
        })}

        {loading && (
          <div className="flex items-center gap-2.5 pl-1">
            <div className="w-8 h-8 rounded-full bg-[#EFECE4] flex items-center justify-center">
              <Sparkles className="w-4 h-4 text-[#22402C] animate-pulse" />
            </div>
            <div className="rounded-2xl bg-[#F5F2EB] border border-[#EAE4D9] px-4 py-2.5 text-xs text-[#6B655D]">
              Refletindo na Palavra para responder com carinho...
            </div>
          </div>
        )}

        {error && (
          <div
            role="alert"
            className="rounded-2xl bg-[#FDF2F2] border border-[#F2D0CD] px-4 py-3 text-xs sm:text-sm text-[#9E352B]"
          >
            {error}
          </div>
        )}

        <div ref={listEndRef} />
      </div>

      <div className="flex items-center gap-2 overflow-x-auto no-scrollbar py-2">
        {QUICK_PROMPTS.map((prompt) => (
          <button
            key={prompt}
            type="button"
            disabled={loading}
            onClick={() => void sendToAssistant(prompt, 'chat')}
            className="px-3.5 py-1.5 rounded-full bg-white border border-[#E5DFD3] hover:border-[#22402C]/40 text-xs text-[#2E261E] whitespace-nowrap shrink-0 transition-colors"
          >
            {prompt}
          </button>
        ))}
      </div>

      <form
        onSubmit={handleSubmit}
        className="mt-1 flex items-center gap-2 rounded-full bg-white border border-[#DED8CC] p-1.5 pl-4 shadow-xs"
      >
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Digite sua mensagem..."
          disabled={loading}
          className="flex-1 bg-transparent text-sm text-[#2E261E] placeholder:text-[#8C857B] focus:outline-none min-w-0"
        />
        <button
          type="submit"
          disabled={loading || !input.trim()}
          aria-label="Enviar mensagem"
          className="w-10 h-10 rounded-full bg-[#22402C] hover:bg-[#193020] disabled:opacity-45 text-white flex items-center justify-center shrink-0 transition-colors"
        >
          <Send className="w-4 h-4" />
        </button>
      </form>
    </div>
  );
};
