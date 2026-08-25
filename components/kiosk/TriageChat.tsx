'use client';

import { FormEvent, useEffect, useState } from 'react';
import { Mic, Sparkles, SendHorizonal, Volume2 } from 'lucide-react';
import { useVoiceInteraction } from '@/hooks/useVoiceInteraction';

type ChatMessage = {
  id: number;
  sender: 'assistant' | 'patient';
  text: string;
};

const initialMessages: ChatMessage[] = [
  {
    id: 1,
    sender: 'assistant',
    text: 'Hi, I’m the Novilion triage assistant. What brings you in today?',
  },
  {
    id: 2,
    sender: 'patient',
    text: 'I have a fever and cough for the past two days.',
  },
  {
    id: 3,
    sender: 'assistant',
    text: 'Thanks for sharing that. Are you having trouble breathing or chest pain?',
  },
];

export function TriageChat() {
  const [messages, setMessages] = useState(initialMessages);
  const [message, setMessage] = useState('');
  const [isSending, setIsSending] = useState(false);
  const { isListening, transcript, isSpeaking, startListening, stopListening, speak, stopSpeaking } =
    useVoiceInteraction();

  useEffect(() => {
    if (transcript) {
      setMessage(transcript);
    }
  }, [transcript]);

  const latestAssistantMessage = [...messages].reverse().find((item) => item.sender === 'assistant');

  const sendMessage = async (event?: FormEvent<HTMLFormElement>) => {
    event?.preventDefault();

    const patientMessage = message.trim();
    if (!patientMessage || isSending) {
      return;
    }

    const patientEntry: ChatMessage = {
      id: Date.now(),
      sender: 'patient',
      text: patientMessage,
    };

    setMessages((currentMessages) => [...currentMessages, patientEntry]);
    setMessage('');
    setIsSending(true);

    try {
      const apiUrl =
        process.env.NEXT_PUBLIC_TRIAGE_API_URL ||
        `${process.env.NEXT_PUBLIC_BASE_PATH || ''}/api/triage`;
      const response = await fetch(apiUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: patientMessage }),
      });
      const result = (await response.json()) as { ok?: boolean; response?: string; error?: string };

      if (!response.ok || !result.ok || !result.response) {
        throw new Error(result.error || 'The triage service is unavailable.');
      }

      const assistantEntry: ChatMessage = {
        id: Date.now() + 1,
        sender: 'assistant',
        text: result.response,
      };
      setMessages((currentMessages) => [...currentMessages, assistantEntry]);
      speak(result.response);
    } catch (error) {
      const assistantEntry: ChatMessage = {
        id: Date.now() + 1,
        sender: 'assistant',
        text: error instanceof Error ? error.message : 'The triage service is unavailable.',
      };
      setMessages((currentMessages) => [...currentMessages, assistantEntry]);
    } finally {
      setIsSending(false);
    }
  };

  return (
    <div className="grid h-full w-full grid-cols-1 lg:grid-cols-[1.2fr_0.8fr]">
      <section className="flex h-full flex-col bg-slate-50 p-6">
        <div className="mb-5 flex items-center justify-between rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
          <div>
            <p className="text-xs uppercase tracking-[0.2em] text-slate-500">Symptom Triage</p>
            <h2 className="text-3xl font-bold text-slate-900">AI Assistant</h2>
          </div>
          <div className="flex items-center gap-3 rounded-full bg-emerald-50 px-4 py-2 text-sm font-medium text-emerald-700">
            <Sparkles className="h-5 w-5" />
            Live triage
          </div>
        </div>

        <div className="flex-1 overflow-hidden rounded-3xl border border-slate-200 bg-white p-4 shadow-inner">
          <div className="flex h-full flex-col gap-4 overflow-y-auto p-2">
            {messages.map((chatMessage) => (
              <div
                key={chatMessage.id}
                className={`flex ${chatMessage.sender === 'assistant' ? 'justify-start' : 'justify-end'}`}
              >
                <div
                  className={`max-w-[80%] rounded-3xl px-5 py-4 text-xl leading-relaxed ${
                    chatMessage.sender === 'assistant'
                      ? 'bg-sky-50 text-slate-800 ring-1 ring-sky-100'
                      : 'bg-slate-900 text-white'
                  }`}
                >
                  {chatMessage.text}
                </div>
              </div>
            ))}
          </div>
        </div>

        <form onSubmit={sendMessage} className="mt-5 rounded-3xl border border-slate-200 bg-white p-4 shadow-sm">
          <div className="flex items-center gap-4">
            <button
              type="button"
              aria-label={isListening ? 'Stop listening' : 'Use microphone'}
              aria-pressed={isListening}
              onClick={isListening ? stopListening : startListening}
              className={`flex h-20 w-20 shrink-0 items-center justify-center rounded-full text-white shadow-lg transition-transform active:scale-95 ${
                isListening
                  ? 'animate-pulse bg-rose-500 ring-8 ring-rose-100'
                  : 'bg-sky-600 hover:bg-sky-700'
              }`}
            >
              <Mic className="h-7 w-7" />
            </button>

            <input
              aria-label="Type your message"
              value={message}
              onChange={(event) => setMessage(event.target.value)}
              placeholder="Type your response..."
              className="flex-1 rounded-2xl border border-slate-200 bg-slate-50 px-5 py-4 text-xl text-slate-800 placeholder:text-slate-400 focus:border-sky-500 focus:outline-none"
            />

            <button
              type="submit"
              aria-label="Send message"
              disabled={isSending || !message.trim()}
              className="flex h-16 w-16 items-center justify-center rounded-full bg-slate-900 text-white shadow-lg transition-transform active:scale-95 disabled:cursor-not-allowed disabled:opacity-40"
            >
              <SendHorizonal className={isSending ? 'h-7 w-7 animate-pulse' : 'h-7 w-7'} />
            </button>
          </div>
        </form>
      </section>

      <aside className="flex h-full flex-col bg-slate-900 p-6 text-white">
        <div className="rounded-3xl border border-slate-700 bg-slate-800/60 p-5">
          <p className="text-xs uppercase tracking-[0.2em] text-slate-300">Quick Actions</p>
          <div className="mt-4 flex flex-col gap-3">
            <button className="touch-target rounded-2xl bg-white text-slate-900">Check in</button>
            <button className="touch-target rounded-2xl bg-sky-600 text-white">Language: English</button>
            <button className="touch-target rounded-2xl border border-slate-600 bg-slate-800 text-white">Need help now?</button>
          </div>
        </div>

        <div className="mt-6 rounded-3xl border border-slate-700 bg-slate-800/60 p-5">
          <div className="mb-4 flex items-center justify-between">
            <p className="text-xl font-semibold">Voice Assist</p>
            <button
              type="button"
              aria-label={isSpeaking ? 'Stop speaking' : 'Read assistant question aloud'}
              onClick={isSpeaking ? stopSpeaking : () => latestAssistantMessage && speak(latestAssistantMessage.text)}
              className="flex h-12 w-12 items-center justify-center rounded-full bg-emerald-500 text-white"
            >
              <Volume2 className="h-5 w-5" />
            </button>
          </div>
          <p className="text-lg text-slate-300">
            “Are you having difficulty breathing, chest pain, or severe dizziness?”
          </p>
        </div>

        <div className="mt-auto rounded-3xl border border-slate-700 bg-slate-800/60 p-5">
          <p className="text-xs uppercase tracking-[0.2em] text-slate-300">Safety Notice</p>
          <p className="mt-3 text-lg text-slate-200">
            This kiosk is not a replacement for emergency care. If symptoms are severe, seek immediate medical attention.
          </p>
        </div>
      </aside>
    </div>
  );
}
