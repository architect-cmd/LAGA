
import React, { useState } from 'react';
import { NodeType } from '../types';

interface AddNodeModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAdd: (nodeData: { label: string; description: string; type: NodeType }) => void;
}

const AddNodeModal: React.FC<AddNodeModalProps> = ({ isOpen, onClose, onAdd }) => {
  const [label, setLabel] = useState('');
  const [description, setDescription] = useState('');
  const [type, setType] = useState<NodeType>(NodeType.Process);

  if (!isOpen) {
    return null;
  }

  const handleBackdropClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (e.target === e.currentTarget) {
      onClose();
    }
  };
  
  const handleAdd = () => {
    if (label.trim() && description.trim()) {
      onAdd({ label, description, type });
      // Reset form for next time
      setLabel('');
      setDescription('');
      setType(NodeType.Process);
    }
  };

  return (
    <div
      className="fixed inset-0 bg-black bg-opacity-70 flex justify-center items-center z-50 p-4"
      onClick={handleBackdropClick}
    >
      <div className="bg-slate-800 rounded-lg shadow-2xl w-full max-w-lg border border-slate-600 transform transition-all duration-300 scale-95 animate-fade-in flex flex-col">
        <div className="p-6 border-b border-slate-700">
          <h2 className="text-2xl font-bold text-cyan-400">Lägg till ny nod</h2>
        </div>
        <div className="p-6 space-y-4">
          <div>
            <label htmlFor="type" className="block text-sm font-medium text-slate-300 mb-2">
              Nodtyp
            </label>
            <select
              id="type"
              value={type}
              onChange={(e) => setType(e.target.value as NodeType)}
              className="w-full bg-slate-900 border border-slate-600 rounded-md px-3 py-2 text-white placeholder-slate-400 focus:ring-2 focus:ring-cyan-500 focus:border-cyan-500"
            >
              {Object.values(NodeType).map(nodeType => (
                <option key={nodeType} value={nodeType}>{nodeType}</option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="label-add" className="block text-sm font-medium text-slate-300 mb-2">
              Etikett (Label)
            </label>
            <input
              id="label-add"
              type="text"
              value={label}
              onChange={(e) => setLabel(e.target.value)}
              className="w-full bg-slate-900 border border-slate-600 rounded-md px-3 py-2 text-white placeholder-slate-400 focus:ring-2 focus:ring-cyan-500 focus:border-cyan-500"
              placeholder="e.g., Summarize Text"
            />
          </div>
          <div>
            <label htmlFor="description-add" className="block text-sm font-medium text-slate-300 mb-2">
              Beskrivning
            </label>
            <textarea
              id="description-add"
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full bg-slate-900 border border-slate-600 rounded-md px-3 py-2 text-white placeholder-slate-400 focus:ring-2 focus:ring-cyan-500 focus:border-cyan-500"
              placeholder="Describe the purpose of this node..."
            />
          </div>
        </div>
        <div className="px-6 py-4 bg-slate-800/50 border-t border-slate-700 flex justify-end space-x-4">
          <button
            onClick={onClose}
            className="px-4 py-2 rounded-md bg-slate-600 text-white font-semibold hover:bg-slate-500 transition-colors"
          >
            Avbryt
          </button>
          <button
            onClick={handleAdd}
            disabled={!label.trim() || !description.trim()}
            className="px-4 py-2 rounded-md bg-cyan-600 text-white font-semibold hover:bg-cyan-500 transition-colors disabled:bg-slate-500 disabled:cursor-not-allowed"
          >
            Lägg till nod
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

export default AddNodeModal;
