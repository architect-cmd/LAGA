
import React, { useEffect, useState } from 'react';
import { NODE_DETAILS } from '../nodeDetails'; // Import the new details
import { WorkflowNode } from '../types';
import {
    CodeBracketIcon,
    ExclamationTriangleIcon,
    LightBulbIcon,
    PencilIcon,
    PresentationChartLineIcon,
    WrenchScrewdriverIcon
} from './icons';

interface EditNodeModalProps {
  node: WorkflowNode | null;
  onClose: () => void;
  onSave: (updatedNode: WorkflowNode) => void;
}

const TabButton: React.FC<{ active: boolean; onClick: () => void; children: React.ReactNode; icon: React.ReactNode }> = ({ active, onClick, children, icon }) => (
    <button
        onClick={onClick}
        className={`flex items-center gap-2 px-4 py-2 text-sm font-semibold transition-colors rounded-t-lg border-b-2
            ${active
                ? 'text-cyan-400 border-cyan-400'
                : 'text-slate-400 border-transparent hover:text-white hover:border-slate-500'}`}
    >
        {icon}
        {children}
    </button>
);

const DetailSection: React.FC<{ title: string; icon: React.ReactNode; children: React.ReactNode }> = ({ title, icon, children }) => (
    <div>
        <h4 className="text-lg font-semibold text-slate-200 mb-3 flex items-center gap-3">
            <span className="w-6 h-6 text-cyan-400">{icon}</span>
            {title}
        </h4>
        <div className="pl-9 text-slate-400 text-sm leading-relaxed space-y-2">
            {children}
        </div>
    </div>
);

const EditNodeModal: React.FC<EditNodeModalProps> = ({ node, onClose, onSave }) => {
  const [label, setLabel] = useState('');
  const [description, setDescription] = useState('');
  const [activeTab, setActiveTab] = useState<'overview' | 'implementation'>('overview');

  const nodeDetails = node ? NODE_DETAILS[node.id] : null;

  useEffect(() => {
    if (node) {
      setLabel(node.label);
      setDescription(node.description);
      // If implementation details exist, default to that tab, otherwise overview
      setActiveTab(NODE_DETAILS[node.id] ? 'implementation' : 'overview');
    }
  }, [node]);

  if (!node) {
    return null;
  }

  const handleSave = () => {
    onSave({ ...node, label, description });
  };

  const handleBackdropClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (e.target === e.currentTarget) {
      onClose();
    }
  };

  return (
    <div
        className="fixed inset-0 bg-black bg-opacity-70 flex justify-center items-center z-50 p-4"
        onClick={handleBackdropClick}
    >
      <div className="bg-slate-800 rounded-lg shadow-2xl w-full max-w-3xl border border-slate-600 transform transition-all duration-300 scale-95 animate-fade-in flex flex-col max-h-[90vh]">
        <div className="p-6 border-b border-slate-700 flex-shrink-0">
          <h2 className="text-2xl font-bold text-cyan-400">Nod: <span className="text-white">{node.label}</span></h2>
        </div>

        {nodeDetails && (
          <div className="border-b border-slate-700 px-4 flex-shrink-0">
              <div className="flex -mb-px">
                  <TabButton active={activeTab === 'implementation'} onClick={() => setActiveTab('implementation')} icon={<CodeBracketIcon />}>
                      Teknisk Implementation
                  </TabButton>
                  <TabButton active={activeTab === 'overview'} onClick={() => setActiveTab('overview')} icon={<PencilIcon />}>
                      Översikt
                  </TabButton>
              </div>
          </div>
        )}

        <div className="p-6 space-y-6 overflow-y-auto">
          {activeTab === 'overview' && (
            <>
              <div>
                <label htmlFor="label" className="block text-sm font-medium text-slate-300 mb-2">
                  Etikett (Label)
                </label>
                <input
                  id="label"
                  type="text"
                  value={label}
                  onChange={(e) => setLabel(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-600 rounded-md px-3 py-2 text-white placeholder-slate-400 focus:ring-2 focus:ring-cyan-500 focus:border-cyan-500"
                />
              </div>
              <div>
                <label htmlFor="description" className="block text-sm font-medium text-slate-300 mb-2">
                  Beskrivning
                </label>
                <textarea
                  id="description"
                  rows={4}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-600 rounded-md px-3 py-2 text-white placeholder-slate-400 focus:ring-2 focus:ring-cyan-500 focus:border-cyan-500"
                />
              </div>

              <div className="pt-4 border-t border-slate-700">
                <h4 className="text-sm font-semibold text-slate-200 mb-3 flex items-center gap-2">
                    <span className="w-4 h-4 text-cyan-400"><WrenchScrewdriverIcon /></span>
                    AI Model Configuration
                </h4>

                <div className="space-y-4">
                    <div>
                        <label className="block text-xs font-medium text-slate-400 mb-1">Provider</label>
                        <select
                            className="w-full bg-slate-900 border border-slate-600 rounded-md px-3 py-2 text-sm text-white focus:ring-2 focus:ring-cyan-500"
                            value={node?.modelConfig?.provider || 'google'}
                            onChange={(e) => {
                                const newProvider = e.target.value as 'google' | 'local';
                                onSave({
                                    ...node,
                                    label,
                                    description,
                                    modelConfig: {
                                        provider: newProvider,
                                        modelName: newProvider === 'google' ? 'gemini-flash-latest' : 'mlx-whisper',
                                        endpoint: newProvider === 'local' ? 'http://localhost:8000' : undefined
                                    }
                                });
                            }}
                        >
                            <option value="google">Google Gemini (Cloud)</option>
                            <option value="local">Local API (MLX/Custom)</option>
                        </select>
                    </div>

                    {node?.modelConfig?.provider === 'local' ? (
                        <>
                            <div>
                                <label className="block text-xs font-medium text-slate-400 mb-1">Endpoint URL</label>
                                <input
                                    type="text"
                                    className="w-full bg-slate-900 border border-slate-600 rounded-md px-3 py-2 text-sm text-white focus:ring-2 focus:ring-cyan-500"
                                    value={node.modelConfig.endpoint || 'http://localhost:8000'}
                                    onChange={(e) => onSave({
                                        ...node,
                                        label,
                                        description,
                                        modelConfig: { ...node.modelConfig!, endpoint: e.target.value }
                                    })}
                                />
                            </div>
                            <div>
                                <label className="block text-xs font-medium text-slate-400 mb-1">Model Name</label>
                                <input
                                    type="text"
                                    className="w-full bg-slate-900 border border-slate-600 rounded-md px-3 py-2 text-sm text-white focus:ring-2 focus:ring-cyan-500"
                                    value={node.modelConfig.modelName || 'mlx-whisper'}
                                    onChange={(e) => onSave({
                                        ...node,
                                        label,
                                        description,
                                        modelConfig: { ...node.modelConfig!, modelName: e.target.value }
                                    })}
                                />
                            </div>
                        </>
                    ) : (
                        <div>
                            <label className="block text-xs font-medium text-slate-400 mb-1">Model</label>
                            <select
                                className="w-full bg-slate-900 border border-slate-600 rounded-md px-3 py-2 text-sm text-white focus:ring-2 focus:ring-cyan-500"
                                value={node?.modelConfig?.modelName || 'gemini-flash-latest'}
                                onChange={(e) => onSave({
                                    ...node,
                                    label,
                                    description,
                                    modelConfig: { ...node.modelConfig!, provider: 'google', modelName: e.target.value }
                                })}
                            >
                                <option value="gemini-flash-latest">Gemini Flash (Latest)</option>
                                <option value="gemini-flash-lite-latest">Gemini Flash Lite</option>
                                <option value="gemini-3-pro-preview">Gemini 3.0 Pro (Preview)</option>
                            </select>
                        </div>
                    )}
                </div>
              </div>
            </>
          )}

          {activeTab === 'implementation' && nodeDetails && (
            <div className="space-y-8">
                <DetailSection title="Syfte & Mål" icon={<LightBulbIcon />}>
                    <p>{nodeDetails.purpose}</p>
                </DetailSection>

                <DetailSection title="Implementation" icon={<CodeBracketIcon />}>
                    {nodeDetails.implementation}
                </DetailSection>

                <DetailSection title="Rekommenderade Verktyg" icon={<WrenchScrewdriverIcon />}>
                    <div className="space-y-3">
                        {nodeDetails.tools.map(tool => (
                            <div key={tool.name} className="p-3 bg-slate-900/50 rounded-md border border-slate-700">
                                <h5 className="font-semibold text-slate-300">
                                    {tool.name}
                                    <span className={`ml-2 text-xs px-2 py-0.5 rounded-full ${tool.type === 'n8n Node' ? 'bg-green-800 text-green-300' : 'bg-sky-800 text-sky-300'}`}>{tool.type}</span>
                                </h5>
                                <p className="text-slate-400">{tool.description}</p>
                            </div>
                        ))}
                    </div>
                </DetailSection>

                <DetailSection title="Mätvärden (Metrics)" icon={<PresentationChartLineIcon />}>
                    <ul className="list-disc pl-5 space-y-1">
                        {nodeDetails.metrics.map(metric => <li key={metric}>{metric}</li>)}
                    </ul>
                </DetailSection>

                <DetailSection title="Potentiella Fallgropar" icon={<ExclamationTriangleIcon />}>
                     <ul className="list-disc pl-5 space-y-1">
                        {nodeDetails.pitfalls.map(pitfall => <li key={pitfall}>{pitfall}</li>)}
                    </ul>
                </DetailSection>
            </div>
          )}
        </div>

        <div className="px-6 py-4 bg-slate-800/50 border-t border-slate-700 flex justify-end space-x-4 flex-shrink-0">
          <button
            onClick={onClose}
            className="px-4 py-2 rounded-md bg-slate-600 text-white font-semibold hover:bg-slate-500 transition-colors"
          >
            Stäng
          </button>
          <button
            onClick={handleSave}
            className="px-4 py-2 rounded-md bg-cyan-600 text-white font-semibold hover:bg-cyan-500 transition-colors"
          >
            Spara ändringar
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

export default EditNodeModal;
