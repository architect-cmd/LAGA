import React, { useState, useCallback } from 'react';
import { QA_AGENT_INFO } from '../constants';
import { CRITIQUE_POINTS, SUGGESTION_CATEGORIES } from '../content'; // Importera från ny content-fil
import { 
    AcademicCapIcon, 
    ExclamationTriangleIcon, 
    ClipboardIcon
} from './icons';

interface CritiqueModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const CollapsibleSection: React.FC<{ title: string; children: React.ReactNode; defaultOpen?: boolean }> = ({ title, children, defaultOpen = false }) => {
    const [isOpen, setIsOpen] = useState(defaultOpen);
    return (
        <div className="border-b border-slate-700 last:border-b-0">
            <button onClick={() => setIsOpen(!isOpen)} className="w-full text-left p-4 hover:bg-slate-700/50 transition-colors">
                <div className="flex justify-between items-center">
                    <h3 className="text-xl font-semibold text-cyan-400">{title}</h3>
                    <svg className={`w-6 h-6 transform transition-transform ${isOpen ? 'rotate-180' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" /></svg>
                </div>
            </button>
            {isOpen && <div className="p-4 pt-0">{children}</div>}
        </div>
    );
};

const CritiqueModal: React.FC<CritiqueModalProps> = ({ isOpen, onClose }) => {
  const [copied, setCopied] = useState(false);

  const handleCopy = useCallback(() => {
    navigator.clipboard.writeText(QA_AGENT_INFO.systemPrompt).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    });
  }, []);

  if (!isOpen) {
    return null;
  }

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
      <div className="bg-slate-800 rounded-lg shadow-2xl w-full max-w-4xl border border-slate-600 my-8 transform transition-all duration-300 scale-95 animate-fade-in">
        <div className="p-6 border-b border-slate-700 flex justify-between items-center sticky top-0 bg-slate-800 z-10">
          <h2 className="text-2xl font-bold text-amber-400">Strategisk Plan & Tekniska Förslag</h2>
          <button onClick={onClose} className="text-slate-400 hover:text-white">
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
          </button>
        </div>
        
        <div className="max-h-[80vh] overflow-y-auto">
          <CollapsibleSection title="Kritiska Dödsfällor" defaultOpen={true}>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 p-4">
              {CRITIQUE_POINTS.map(point => (
                <div key={point.title} className="bg-slate-900/50 p-4 rounded-lg flex items-start space-x-4">
                  <div className="flex-shrink-0 w-8 h-8 text-amber-500">{point.icon}</div>
                  <div>
                    <h4 className="font-bold text-slate-200">{point.title}</h4>
                    <p className="text-slate-400 text-sm">{point.content}</p>
                  </div>
                </div>
              ))}
            </div>
          </CollapsibleSection>

          <CollapsibleSection title="QA-Agent Plan">
            <div className="p-4 space-y-4">
              <div className="flex items-start space-x-4">
                <div className="flex-shrink-0 w-8 h-8 text-cyan-400"><AcademicCapIcon /></div>
                <div>
                  <h4 className="font-bold text-slate-200">{QA_AGENT_INFO.title}</h4>
                  <p className="text-slate-300">{QA_AGENT_INFO.description}</p>
                </div>
              </div>
              <div>
                <h3 className="text-lg font-semibold text-cyan-400 mb-2">System Prompt:</h3>
                <div className="relative">
                  <pre className="bg-slate-900 text-slate-300 p-4 rounded-md whitespace-pre-wrap font-mono text-sm overflow-x-auto">
                    <code>{QA_AGENT_INFO.systemPrompt}</code>
                  </pre>
                  <button onClick={handleCopy} className="absolute top-2 right-2 px-3 py-1 text-xs font-semibold rounded-md bg-slate-600 hover:bg-slate-500 transition-colors">
                    {copied ? 'Kopierad!' : 'Kopiera'}
                  </button>
                </div>
              </div>
            </div>
          </CollapsibleSection>

          <CollapsibleSection title="Förslag på Sub-moduler & Verktyg">
            <div className="p-4 space-y-6">
              {SUGGESTION_CATEGORIES.map(category => (
                  <div key={category.title}>
                      <h4 className="text-lg font-semibold text-slate-200 mb-3 flex items-center gap-2">
                          <span className="w-6 h-6 text-cyan-400">{category.icon}</span>
                          {category.title}
                      </h4>
                      <div className="space-y-2 pl-8 border-l-2 border-slate-700">
                          {category.items.map(item => (
                              <div key={item.title}>
                                  <p className="font-semibold text-slate-300">{item.title}</p>
                                  <p className="text-slate-400 text-sm">{item.description}</p>
                              </div>
                          ))}
                      </div>
                  </div>
              ))}
            </div>
          </CollapsibleSection>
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

export default CritiqueModal;
