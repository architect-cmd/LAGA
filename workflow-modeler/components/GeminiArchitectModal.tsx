import React, { useState, useCallback } from 'react';
import { GeminiAgentConfig } from '../types';
import { GEMINI_AGENT_CONFIGS } from '../geminiConfigs';
import { ClipboardIcon, CpuChipIcon, CodeBracketSquareIcon, DocumentTextIcon } from './icons';

interface GeminiArchitectModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const TabButton: React.FC<{ active: boolean; onClick: () => void; children: React.ReactNode }> = ({ active, onClick, children }) => (
    <button
        onClick={onClick}
        className={`flex-shrink-0 px-4 py-3 text-sm font-semibold transition-colors border-b-2
            ${active 
                ? 'text-cyan-400 border-cyan-400' 
                : 'text-slate-400 border-transparent hover:text-white hover:border-slate-500'}`}
    >
        {children}
    </button>
);

const Section: React.FC<{ title: string; icon: React.ReactNode; children: React.ReactNode; copyText?: string; copyId?: string; }> = ({ title, icon, children, copyText, copyId }) => {
    const [copied, setCopied] = useState(false);

    const handleCopy = useCallback(() => {
        if (copyText) {
            navigator.clipboard.writeText(copyText).then(() => {
                setCopied(true);
                setTimeout(() => setCopied(false), 2000);
            });
        }
    }, [copyText]);
    
    return (
        <div>
            <div className="flex justify-between items-center mb-2">
                <h4 className="text-lg font-semibold text-slate-200 flex items-center gap-3">
                    <span className="w-6 h-6 text-cyan-400">{icon}</span>
                    {title}
                </h4>
                {copyText && (
                     <button 
                        onClick={handleCopy} 
                        className="px-3 py-1 text-xs font-semibold rounded-md bg-slate-600 hover:bg-slate-500 transition-colors flex items-center gap-1"
                    >
                        <span className="w-4 h-4"><ClipboardIcon /></span>
                        {copied ? 'Kopierad!' : 'Kopiera'}
                    </button>
                )}
            </div>
            <div className="pl-9 text-slate-400 text-sm leading-relaxed space-y-2">
                {children}
            </div>
        </div>
    );
};

const GeminiArchitectModal: React.FC<GeminiArchitectModalProps> = ({ isOpen, onClose }) => {
  const [activeTabId, setActiveTabId] = useState<string>(GEMINI_AGENT_CONFIGS[0]?.id || '');
  
  if (!isOpen) {
    return null;
  }
  
  const activeConfig = GEMINI_AGENT_CONFIGS.find(c => c.id === activeTabId);

  const handleBackdropClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (e.target === e.currentTarget) {
      onClose();
    }
  };

  return (
    <div
      className="fixed inset-0 bg-black bg-opacity-75 flex justify-center items-start z-50 p-4 overflow-y-auto"
      onClick={handleBackdropClick}
    >
      <div className="bg-slate-800 rounded-lg shadow-2xl w-full max-w-4xl border border-slate-600 my-8 transform transition-all duration-300 scale-95 animate-fade-in flex flex-col">
        <div className="p-6 border-b border-slate-700 flex justify-between items-center sticky top-0 bg-slate-800 z-10">
          <h2 className="text-2xl font-bold text-fuchsia-400">Gemini Architect Configurations</h2>
          <button onClick={onClose} className="text-slate-400 hover:text-white">
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
          </button>
        </div>
        
        <div className="border-b border-slate-700 px-4 flex-shrink-0">
            <div className="flex -mb-px">
                {GEMINI_AGENT_CONFIGS.map(config => (
                    <TabButton key={config.id} active={activeTabId === config.id} onClick={() => setActiveTabId(config.id)}>
                        {config.name}
                    </TabButton>
                ))}
            </div>
        </div>

        <div className="p-6 max-h-[70vh] overflow-y-auto space-y-8">
            {activeConfig ? (
                <>
                    <p className="text-slate-300 pl-9 border-l-4 border-fuchsia-500">{activeConfig.description}</p>
                    <Section 
                        title="System Prompt" 
                        icon={<DocumentTextIcon />}
                        copyText={activeConfig.systemPrompt}
                        copyId={`${activeConfig.id}-prompt`}
                    >
                        <pre className="bg-slate-900/50 text-slate-300 p-4 rounded-md whitespace-pre-wrap font-mono text-xs">
                            <code>{activeConfig.systemPrompt}</code>
                        </pre>
                    </Section>

                    {activeConfig.responseSchema && (
                        <Section 
                            title="Response Schema (JSON Output)" 
                            icon={<CodeBracketSquareIcon />}
                            copyText={JSON.stringify(activeConfig.responseSchema, null, 2)}
                            copyId={`${activeConfig.id}-schema`}
                        >
                             <pre className="bg-slate-900/50 text-slate-300 p-4 rounded-md whitespace-pre-wrap font-mono text-xs">
                                <code>{JSON.stringify(activeConfig.responseSchema, null, 2)}</code>
                            </pre>
                        </Section>
                    )}

                    {activeConfig.tools && (
                        <Section title="Verktyg (Tools)" icon={<CpuChipIcon />}>
                            <div className="flex flex-wrap gap-2">
                                {activeConfig.tools.map(tool => (
                                    <span key={tool} className="text-xs px-2 py-1 rounded-full bg-slate-700 text-slate-300 font-medium">
                                        {tool}
                                    </span>
                                ))}
                            </div>
                        </Section>
                    )}
                </>
            ) : (
                <p>Välj en agent för att se dess konfiguration.</p>
            )}
        </div>
      </div>
      <style>{`
        @keyframes fade-in {
          from { opacity: 0; transform: scale(0.95); }
          to { opacity: 1; transform: scale(1); }
        }
        .animate-fade-in {
          animation: fade-in 0.3s ease-out forwards;
        }
      `}</style>
    </div>
  );
};

export default GeminiArchitectModal;
