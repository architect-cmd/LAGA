import React, { useState, useCallback } from 'react';
import { ClipboardIcon } from './icons';
import { NDA_TEXT, NCA_TEXT } from '../content'; // Importera från ny content-fil

interface ContractsModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const ContractsModal: React.FC<ContractsModalProps> = ({ isOpen, onClose }) => {
  const [copied, setCopied] = useState<string | null>(null);

  const handleCopy = useCallback((text: string, id: string) => {
    navigator.clipboard.writeText(text).then(() => {
      setCopied(id);
      setTimeout(() => setCopied(null), 2000);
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
          <h2 className="text-2xl font-bold text-teal-400">Kontraktsmallar (NDA & NCA)</h2>
          <button onClick={onClose} className="text-slate-400 hover:text-white">
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
          </button>
        </div>
        
        <div className="p-6 max-h-[75vh] overflow-y-auto space-y-8">
            <div>
                <h3 className="text-xl font-semibold text-cyan-400 mb-4">✅ KORT SVEP – VAD VI FIXAR</h3>
                <div className="overflow-x-auto">
                    <table className="w-full text-sm text-left text-slate-400">
                        <thead className="text-xs text-slate-300 uppercase bg-slate-700">
                            <tr>
                                <th scope="col" className="px-6 py-3">Avtal</th>
                                <th scope="col" className="px-6 py-3">Problem i original</th>
                                <th scope="col" className="px-6 py-3">Ny lösning</th>
                            </tr>
                        </thead>
                        <tbody>
                            <tr className="bg-slate-800 border-b border-slate-700">
                                <th scope="row" className="px-6 py-4 font-medium text-white whitespace-nowrap">NDA</th>
                                <td className="px-6 py-4">Ingen GDPR-klausul, saknar “data controller/processor”-språk</td>
                                <td className="px-6 py-4">🟡 Lägger Art. 28-ansvar & Schrems II-skydd</td>
                            </tr>
                            <tr className="bg-slate-800 border-b border-slate-700">
                                <th scope="row" className="px-6 py-4 font-medium text-white whitespace-nowrap">NDA</th>
                                <td className="px-6 py-4">Ingen “return or destroy”-skyldighet</td>
                                <td className="px-6 py-4">🟡 30-dagarskrav + certifikat</td>
                            </tr>
                            <tr className="bg-slate-800 border-b border-slate-700">
                                <th scope="row" className="px-6 py-4 font-medium text-white whitespace-nowrap">NDA</th>
                                <td className="px-6 py-4">Ingen “injunctive relief”-klausul</td>
                                <td className="px-6 py-4">🟡 Söker interimistiskt förbud direkt</td>
                            </tr>
                            <tr className="bg-slate-800 border-b border-slate-700">
                                <th scope="row" className="px-6 py-4 font-medium text-white whitespace-nowrap">NCA</th>
                                <td className="px-6 py-4">60 % lön utan skattetolkning</td>
                                <td className="px-6 py-4">🟡 Bruttolön + arbetsgivaravgift specificeras</td>
                            </tr>
                            <tr className="bg-slate-800 border-b border-slate-700">
                                <th scope="row" className="px-6 py-4 font-medium text-white whitespace-nowrap">NCA</th>
                                <td className="px-6 py-4">Saknar “garden leave”-alternativ</td>
                                <td className="px-6 py-4">🟡 Bolaget får sätta på betald ledighet i stället</td>
                            </tr>
                             <tr className="bg-slate-800 border-b border-slate-700">
                                <th scope="row" className="px-6 py-4 font-medium text-white whitespace-nowrap">NCA</th>
                                <td className="px-6 py-4">Ingen “blue-pencil”-klausul</td>
                                <td className="px-6 py-4">🟡 Ogiltig del skärs bort, resten gäller (svensk § 36)</td>
                            </tr>
                        </tbody>
                    </table>
                </div>
            </div>

            <div>
                <h3 className="text-xl font-semibold text-cyan-400 mb-4">1. UPPDATERAT SEKRETESSAVTAL (NDA) 2025</h3>
                <div className="relative">
                    <pre className="bg-slate-900 text-slate-300 p-4 rounded-md whitespace-pre-wrap font-mono text-sm overflow-x-auto">
                        <code>{NDA_TEXT}</code>
                    </pre>
                    <button onClick={() => handleCopy(NDA_TEXT, 'nda')} className="absolute top-2 right-2 px-3 py-1 text-xs font-semibold rounded-md bg-slate-600 hover:bg-slate-500 transition-colors flex items-center gap-1">
                        <span className="w-4 h-4"><ClipboardIcon /></span>
                        {copied === 'nda' ? 'Kopierad!' : 'Kopiera'}
                    </button>
                </div>
            </div>

            <div>
                <h3 className="text-xl font-semibold text-cyan-400 mb-4">2. UPPDATERAD KONKURRENSKLAUSUL (NCA) 2025</h3>
                 <div className="relative">
                    <pre className="bg-slate-900 text-slate-300 p-4 rounded-md whitespace-pre-wrap font-mono text-sm overflow-x-auto">
                        <code>{NCA_TEXT}</code>
                    </pre>
                    <button onClick={() => handleCopy(NCA_TEXT, 'nca')} className="absolute top-2 right-2 px-3 py-1 text-xs font-semibold rounded-md bg-slate-600 hover:bg-slate-500 transition-colors flex items-center gap-1">
                        <span className="w-4 h-4"><ClipboardIcon /></span>
                        {copied === 'nca' ? 'Kopierad!' : 'Kopiera'}
                    </button>
                </div>
            </div>

             <div>
                <h3 className="text-xl font-semibold text-cyan-400 mb-4">3. KONTROLLISTA INNAN SIGNATUR</h3>
                <ul className="list-disc pl-5 space-y-2 text-slate-300">
                    <li>[ ] Ange exakt verksamhetsbeskrivning – bred formulering → ogiltig.</li>
                    <li>[ ] Fyll i bruttolön + arbetsgivaravgift i procent – annars blir skattefrågan oklar.</li>
                    <li>[ ] Spara garden-leave-mail som bevis (datum för förbudsstart).</li>
                    <li>[ ] För NDA: lägg till eventuell bilaga med exempel på konfidentiell info.</li>
                    <li>[ ] Använd e-signering med BankID – spårbart och GDPR-säkert.</li>
                </ul>
            </div>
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

export default ContractsModal;
