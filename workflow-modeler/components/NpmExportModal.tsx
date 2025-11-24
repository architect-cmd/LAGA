import React, { useState, useCallback } from 'react';
import { ClipboardIcon } from './icons';
import { 
    FULL_NPM_COMMAND_TEXT, 
    MODEL_SETUP, 
    ALL_MODEL_COMMANDS, 
    N8N_MCP_INSTALL_COMMAND, 
    N8N_MCP_CONFIG,
    N8N_MCP_SERVER_URL,
    N8N_MCP_ASSISTANTS,
    N8N_MCP_CLINE_CONFIG_INSTRUCTIONS,
    N8N_MCP_CLINE_CONFIG,
    REAL_EXECUTION_CONTENT
} from '../content'; // Importera från ny content-fil

interface NpmExportModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const NpmExportModal: React.FC<NpmExportModalProps> = ({ isOpen, onClose }) => {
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
      className="fixed inset-0 bg-black bg-opacity-70 flex justify-center items-start z-50 p-4 overflow-y-auto"
      onClick={handleBackdropClick}
    >
      <div className="bg-slate-800 rounded-lg shadow-2xl w-full max-w-2xl border border-slate-600 my-8 transform transition-all duration-300 scale-95 animate-fade-in flex flex-col">
        <div className="p-6 border-b border-slate-700">
          <h2 className="text-2xl font-bold text-cyan-400">Lokal Setup: Kommandon & Modeller</h2>
        </div>
        <div className="p-6 space-y-8 max-h-[75vh] overflow-y-auto">
            <div>
                <h3 className="text-xl font-semibold text-lime-400 mb-2">n8n Community-noder (Lokal Stack)</h3>
                <p className="text-sm text-slate-400 mb-4">
                    Detta är den slimmade listan med rekommenderade noder för en helt lokal körning på din Mac. Inget moln-beroende.
                </p>
                <div className="relative">
                    <pre className="bg-slate-900 text-slate-300 p-4 rounded-md whitespace-pre-wrap font-mono text-sm overflow-x-auto max-h-60">
                        <code>{FULL_NPM_COMMAND_TEXT}</code>
                    </pre>
                    <button 
                        onClick={() => handleCopy(FULL_NPM_COMMAND_TEXT, 'npm')} 
                        className="absolute top-2 right-2 px-3 py-1 text-xs font-semibold rounded-md bg-slate-600 hover:bg-slate-500 transition-colors flex items-center gap-1"
                    >
                        <span className="w-4 h-4"><ClipboardIcon /></span>
                        {copied === 'npm' ? 'Kopierad!' : 'Kopiera'}
                    </button>
                </div>
            </div>

            <div>
                <h3 className="text-xl font-semibold text-lime-400 mb-2">Lokala AI-Modeller</h3>
                <p className="text-sm text-slate-400 mb-4">
                    Dessa är de lokala AI-modellerna som refereras i flödet. Installera dem med respektive pakethanterare. Vissa modeller laddas ner automatiskt av sitt bibliotek vid första användningen.
                </p>
                <div className="space-y-4">
                    {MODEL_SETUP.map(model => (
                        <div key={model.title} className="bg-slate-900/50 p-4 rounded-lg border border-slate-700">
                            <h4 className="font-bold text-slate-200">{model.title}</h4>
                            <p className="text-sm text-slate-400 mb-2">{model.description}</p>
                            <pre className="bg-slate-900 text-slate-300 p-2 rounded-md whitespace-pre-wrap font-mono text-xs overflow-x-auto">
                                <code>{model.command}</code>
                            </pre>
                        </div>
                    ))}
                </div>
                 <button 
                    onClick={() => handleCopy(ALL_MODEL_COMMANDS, 'models')} 
                    className="mt-4 w-full px-3 py-2 text-sm font-semibold rounded-md bg-slate-600 hover:bg-slate-500 transition-colors flex items-center justify-center gap-2"
                >
                    <span className="w-4 h-4"><ClipboardIcon /></span>
                    {copied === 'models' ? 'Alla modell-kommandon kopierade!' : 'Kopiera alla kommandon'}
                </button>
            </div>

            <div>
                <h3 className="text-xl font-semibold text-lime-400 mb-2">n8n-mcp (Workflow Builder)</h3>
                <p className="text-sm text-slate-400 mb-4">
                    Ett MCP-verktyg från <a href="https://github.com/czlonkowski" target="_blank" rel="noopener noreferrer" className="text-cyan-400 hover:underline">czlonkowski</a>, rekommenderat för att programmatiskt bygga och hantera n8n-flöden.
                </p>
                <ul className="list-disc pl-5 space-y-1 text-sm text-slate-400 mb-4">
                    <li>Indexerar 525+ inbyggda noder med 99% täckning.</li>
                    <li>Validerar hela workflow-JSON innan deploy.</li>
                    <li>Gör diff-baserade uppdateringar (sparar 80-90% tokens).</li>
                    <li>Deployar direkt till din n8n-instans via ett enda MCP-anrop.</li>
                    <li>Har &lt; 12 ms svarstid (SQLite-drivet) och MIT-licens.</li>
                </ul>

                <h4 className="font-semibold text-slate-200 mb-2">Installera på 5 sekunder:</h4>
                 <div className="relative mb-4">
                    <pre className="bg-slate-900 text-slate-300 p-4 rounded-md whitespace-pre-wrap font-mono text-sm overflow-x-auto">
                        <code>{N8N_MCP_INSTALL_COMMAND}</code>
                    </pre>
                    <button 
                        onClick={() => handleCopy(N8N_MCP_INSTALL_COMMAND, 'mcp-install')} 
                        className="absolute top-2 right-2 px-3 py-1 text-xs font-semibold rounded-md bg-slate-600 hover:bg-slate-500 transition-colors flex items-center gap-1"
                    >
                        <span className="w-4 h-4"><ClipboardIcon /></span>
                        {copied === 'mcp-install' ? 'Kopierad!' : 'Kopiera'}
                    </button>
                </div>

                <h4 className="font-semibold text-slate-200 mb-2">Lägg till i Claude Desktop / Cursor / Windsurf:</h4>
                 <div className="relative">
                    <pre className="bg-slate-900 text-slate-300 p-4 rounded-md whitespace-pre-wrap font-mono text-sm overflow-x-auto">
                        <code>{N8N_MCP_CONFIG}</code>
                    </pre>
                    <button 
                        onClick={() => handleCopy(N8N_MCP_CONFIG, 'mcp-config')} 
                        className="absolute top-2 right-2 px-3 py-1 text-xs font-semibold rounded-md bg-slate-600 hover:bg-slate-500 transition-colors flex items-center gap-1"
                    >
                        <span className="w-4 h-4"><ClipboardIcon /></span>
                        {copied === 'mcp-config' ? 'Kopierad!' : 'Kopiera'}
                    </button>
                </div>
            </div>
            
            <div>
                <h3 className="text-xl font-semibold text-lime-400 mb-2">Connect your AI assistant</h3>
                <p className="text-sm text-slate-400 mb-2">
                    MCP Server URL: <a href={N8N_MCP_SERVER_URL} target="_blank" rel="noopener noreferrer" className="text-cyan-400 hover:underline">{N8N_MCP_SERVER_URL}</a>
                </p>
                <div className="flex flex-wrap gap-2 mb-4">
                    {N8N_MCP_ASSISTANTS.map(assistant => (
                        <span key={assistant} className="text-xs px-2 py-1 rounded-full bg-slate-700 text-slate-300 font-medium">
                            {assistant}
                        </span>
                    ))}
                </div>
                <h4 className="font-semibold text-slate-200 mb-2">Cline Configuration:</h4>
                <p className="text-sm text-slate-400 mb-2">{N8N_MCP_CLINE_CONFIG_INSTRUCTIONS}</p>
                <div className="relative">
                    <pre className="bg-slate-900 text-slate-300 p-4 rounded-md whitespace-pre-wrap font-mono text-sm overflow-x-auto">
                        <code>{N8N_MCP_CLINE_CONFIG}</code>
                    </pre>
                    <button 
                        onClick={() => handleCopy(N8N_MCP_CLINE_CONFIG, 'cline-config')} 
                        className="absolute top-2 right-2 px-3 py-1 text-xs font-semibold rounded-md bg-slate-600 hover:bg-slate-500 transition-colors flex items-center gap-1"
                    >
                        <span className="w-4 h-4"><ClipboardIcon /></span>
                        {copied === 'cline-config' ? 'Kopierad!' : 'Kopiera'}
                    </button>
                </div>
            </div>

            <div>
                <h3 className="text-xl font-semibold text-rose-400 mb-2">{REAL_EXECUTION_CONTENT.title}</h3>
                <p className="text-sm text-slate-400 mb-4">{REAL_EXECUTION_CONTENT.intro}</p>
                
                {REAL_EXECUTION_CONTENT.steps.map((step) => (
                    <div key={step.id} className="mb-4">
                    <h4 className="font-semibold text-slate-200 mb-2">{step.title}</h4>
                    <p className="text-sm text-slate-400 mb-2">{step.description}</p>
                    <div className="relative">
                        <pre className="bg-slate-900 text-slate-300 p-4 rounded-md whitespace-pre-wrap font-mono text-sm overflow-x-auto">
                        <code>{step.command}</code>
                        </pre>
                        <button 
                        onClick={() => handleCopy(step.command, `exec-${step.id}`)} 
                        className="absolute top-2 right-2 px-3 py-1 text-xs font-semibold rounded-md bg-slate-600 hover:bg-slate-500 transition-colors flex items-center gap-1"
                        >
                        <span className="w-4 h-4"><ClipboardIcon /></span>
                        {copied === `exec-${step.id}` ? 'Kopierad!' : 'Kopiera'}
                        </button>
                    </div>
                    </div>
                ))}

                <h4 className="font-semibold text-slate-200 mt-6 mb-2">{REAL_EXECUTION_CONTENT.statusChecks.title}</h4>
                {REAL_EXECUTION_CONTENT.statusChecks.checks.map((check) => (
                    <div key={check.id} className="mb-4">
                    <p className="text-sm text-slate-400 mb-2">{check.description}</p>
                    <div className="relative">
                        <pre className="bg-slate-900 text-slate-300 p-4 rounded-md whitespace-pre-wrap font-mono text-sm overflow-x-auto">
                        <code>{check.command}</code>
                        </pre>
                        <button 
                        onClick={() => handleCopy(check.command, `check-${check.id}`)} 
                        className="absolute top-2 right-2 px-3 py-1 text-xs font-semibold rounded-md bg-slate-600 hover:bg-slate-500 transition-colors flex items-center gap-1"
                        >
                        <span className="w-4 h-4"><ClipboardIcon /></span>
                        {copied === `check-${check.id}` ? 'Kopierad!' : 'Kopiera'}
                        </button>
                    </div>
                    </div>
                ))}

                <div className="mt-6 p-4 bg-slate-900/50 rounded-lg border border-rose-500/50">
                    <h4 className="font-bold text-rose-400 text-lg mb-2">{REAL_EXECUTION_CONTENT.callToAction.title}</h4>
                    <p className="text-sm text-slate-300 whitespace-pre-wrap">{REAL_EXECUTION_CONTENT.callToAction.description}</p>
                </div>
            </div>

        </div>
        <div className="px-6 py-4 bg-slate-800/50 border-t border-slate-700 flex justify-end">
          <button
            onClick={onClose}
            className="px-4 py-2 rounded-md bg-slate-600 text-white font-semibold hover:bg-slate-500 transition-colors"
          >
            Stäng
          </button>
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

export default NpmExportModal;