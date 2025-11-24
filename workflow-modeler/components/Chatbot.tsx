import { Chat, GoogleGenAI } from '@google/genai';
import React, { useEffect, useRef, useState } from 'react';
import { ChatMessage, WorkflowEdge, WorkflowNode } from '../types';
import { CpuChipIcon, PaperAirplaneIcon, UserIcon, XMarkIcon } from './icons';

interface ChatbotProps {
  isOpen: boolean;
  onClose: () => void;
  nodes: WorkflowNode[];
  edges: WorkflowEdge[];
}

const Chatbot: React.FC<ChatbotProps> = ({ isOpen, onClose, nodes, edges }) => {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [chat, setChat] = useState<Chat | null>(null);
  const [input, setInput] = useState('');

  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (isOpen) {
        const initChat = () => {
            try {
                // This call can fail if the API key is missing or invalid.
                const ai = new GoogleGenAI({ apiKey: import.meta.env.VITE_GOOGLE_API_KEY as string });

                const workflowContext = `You are a helpful AI assistant called 'Juridisk AI-Agent Flödesarkitekt Helper'. You are an expert in the workflow described below. Your goal is to answer user questions about the workflow, explain what different nodes do, or suggest improvements. Be concise and helpful. Here is the entire workflow structure in JSON format:\n\n${JSON.stringify({ nodes, edges }, null, 2)}`;

                // This call can fail if the model name is incorrect or there are network issues.
                const newChat = ai.chats.create({
                    model: 'gemini-flash-latest',
                    config: {
                        systemInstruction: workflowContext,
                    },
                });
                setChat(newChat);
                setMessages([{
                    role: 'model',
                    content: "Hej! Jag är din AI-assistent. Fråga mig vad som helst om detta arbetsflöde."
                }]);
            } catch (error) {
                console.error("Failed to initialize Gemini:", error);
                const friendlyMessage = "Ursäkta, jag kunde inte ansluta till AI-tjänsten. Det kan bero på ett nätverksproblem eller en ogiltig API-nyckel. Kontrollera utvecklarkonsolen för mer information.";
                setMessages([{
                    role: 'model',
                    content: friendlyMessage
                }]);
            }
        };
        initChat();
    }
  }, [isOpen, nodes, edges]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || isLoading || !chat) return;

    const userMessage: ChatMessage = { role: 'user', content: input };
    setMessages(prev => [...prev, userMessage]);
    setInput('');
    setIsLoading(true);

    try {
      // This call can fail due to network errors, API limits, or content safety flags.
      const response = await chat.sendMessage({ message: userMessage.content });
      const modelMessage: ChatMessage = { role: 'model', content: response.text };
      setMessages(prev => [...prev, modelMessage]);
    } catch (error) {
      console.error("Gemini API error:", error);
      const friendlyMessage = "Jag ber om ursäkt, jag stötte på ett problem när jag försökte svara. Det kan vara ett tillfälligt nätverksproblem eller ett fel med AI-tjänsten. Försök igen om en stund.";
      const errorMessage: ChatMessage = { role: 'model', content: friendlyMessage };
      setMessages(prev => [...prev, errorMessage]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <>
        <div
            className={`fixed inset-0 bg-black bg-opacity-60 z-40 transition-opacity duration-300 ${isOpen ? 'opacity-100' : 'opacity-0 pointer-events-none'}`}
            onClick={onClose}
        ></div>
        <div className={`fixed top-0 right-0 h-full bg-slate-800 border-l border-slate-700 shadow-2xl w-full max-w-md z-50 transform transition-transform duration-300 ease-in-out ${isOpen ? 'translate-x-0' : 'translate-x-full'} flex flex-col`}>
            <header className="p-4 border-b border-slate-700 flex justify-between items-center flex-shrink-0">
                <h2 className="text-xl font-bold text-cyan-400">Workflow-assistent</h2>
                <button onClick={onClose} className="p-1 rounded-full hover:bg-slate-700 transition-colors" aria-label="Stäng chatt">
                    <span className="w-6 h-6"><XMarkIcon /></span>
                </button>
            </header>

            <div className="flex-grow p-4 overflow-y-auto space-y-4">
                {messages.map((msg, index) => (
                    <div key={index} className={`flex items-start gap-3 ${msg.role === 'user' ? 'justify-end' : ''}`}>
                        {msg.role === 'model' && (
                            <div className="w-8 h-8 flex-shrink-0 bg-cyan-900 rounded-full flex items-center justify-center text-cyan-400">
                                <CpuChipIcon />
                            </div>
                        )}
                        <div className={`max-w-xs md:max-w-sm px-4 py-2 rounded-lg ${msg.role === 'user' ? 'bg-sky-700 text-white rounded-br-none' : 'bg-slate-700 text-slate-200 rounded-bl-none'}`}>
                            <p className="text-sm whitespace-pre-wrap">{msg.content}</p>
                        </div>
                         {msg.role === 'user' && (
                            <div className="w-8 h-8 flex-shrink-0 bg-slate-600 rounded-full flex items-center justify-center">
                                <UserIcon />
                            </div>
                        )}
                    </div>
                ))}
                {isLoading && (
                     <div className="flex items-start gap-3">
                        <div className="w-8 h-8 flex-shrink-0 bg-cyan-900 rounded-full flex items-center justify-center text-cyan-400">
                            <CpuChipIcon />
                        </div>
                        <div className="max-w-xs md:max-w-sm px-4 py-2 rounded-lg bg-slate-700 text-slate-200 rounded-bl-none">
                            <div className="flex items-center gap-2">
                                <span className="animate-pulse">...</span>
                            </div>
                        </div>
                    </div>
                )}
                <div ref={messagesEndRef} />
            </div>

            <footer className="p-4 border-t border-slate-700 flex-shrink-0">
                <form onSubmit={handleSendMessage} className="flex items-center gap-2">
                    <input
                        type="text"
                        value={input}
                        onChange={(e) => setInput(e.target.value)}
                        placeholder="Fråga om flödet..."
                        className="w-full bg-slate-900 border border-slate-600 rounded-full px-4 py-2 text-white placeholder-slate-400 focus:ring-2 focus:ring-cyan-500 focus:border-cyan-500"
                        disabled={isLoading}
                    />
                    <button
                        type="submit"
                        disabled={isLoading || !input.trim()}
                        className="p-2 rounded-full bg-cyan-600 text-white hover:bg-cyan-500 disabled:bg-slate-600 disabled:cursor-not-allowed transition-colors"
                        aria-label="Skicka meddelande"
                    >
                       <span className="w-6 h-6"><PaperAirplaneIcon /></span>
                    </button>
                </form>
            </footer>
        </div>
    </>
  );
};

export default Chatbot;