import React, { useState } from 'react';
import { FutureCategory, FutureIdea } from '../types';
import { INITIAL_FUTURE_PLAN } from '../content'; // Importera från ny content-fil

interface FuturePlanModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const AddIdeaForm: React.FC<{ onAddIdea: (title: string, description: string) => void }> = ({ onAddIdea }) => {
    const [title, setTitle] = useState('');
    const [description, setDescription] = useState('');

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (title.trim() && description.trim()) {
            onAddIdea(title.trim(), description.trim());
            setTitle('');
            setDescription('');
        }
    };

    return (
        <form onSubmit={handleSubmit} className="mt-4 p-4 bg-slate-900/50 rounded-lg border border-slate-700 space-y-3">
            <h5 className="font-semibold text-slate-300">Lägg till ny idé</h5>
            <div>
                <input
                    type="text"
                    placeholder="Titel"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    className="w-full bg-slate-900 border border-slate-600 rounded-md px-3 py-2 text-sm text-white placeholder-slate-500 focus:ring-1 focus:ring-cyan-500"
                    required
                />
            </div>
            <div>
                <textarea
                    placeholder="Beskrivning"
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    className="w-full bg-slate-900 border border-slate-600 rounded-md px-3 py-2 text-sm text-white placeholder-slate-500 focus:ring-1 focus:ring-cyan-500"
                    rows={3}
                    required
                />
            </div>
            <button
                type="submit"
                className="w-full px-4 py-2 rounded-md bg-sky-600 text-white font-semibold text-sm hover:bg-sky-500 transition-colors disabled:bg-slate-600 disabled:cursor-not-allowed"
                disabled={!title.trim() || !description.trim()}
            >
                Lägg till
            </button>
        </form>
    );
};

const FuturePlanModal: React.FC<FuturePlanModalProps> = ({ isOpen, onClose }) => {
    const [plan, setPlan] = useState<FutureCategory[]>(INITIAL_FUTURE_PLAN);

    const handleAddIdea = (categoryIndex: number, title: string, description: string) => {
        const newIdea: FutureIdea = {
            id: Date.now(),
            title,
            description,
            status: 'Idé',
        };

        const updatedPlan = [...plan];
        updatedPlan[categoryIndex].ideas.push(newIdea);
        setPlan(updatedPlan);
    };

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
          <h2 className="text-2xl font-bold text-sky-400">Future Implementation Plan</h2>
          <button onClick={onClose} className="text-slate-400 hover:text-white">
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
          </button>
        </div>
        
        <div className="p-6 max-h-[75vh] overflow-y-auto space-y-8">
            {plan.map((category, index) => (
                <div key={category.title}>
                    <h3 className="text-xl font-semibold text-cyan-400 mb-4 flex items-center gap-3">
                        <span className="w-7 h-7 text-cyan-400">{category.icon}</span>
                        {category.title}
                    </h3>
                    <div className="space-y-4 pl-10 border-l-2 border-slate-700">
                        {category.ideas.map(idea => (
                            <div key={idea.id} className="p-4 bg-slate-900/50 rounded-md">
                                <h4 className="font-semibold text-slate-200">{idea.title}</h4>
                                <p className="text-slate-400 text-sm mt-1">{idea.description}</p>
                            </div>
                        ))}
                        <AddIdeaForm onAddIdea={(title, description) => handleAddIdea(index, title, description)} />
                    </div>
                </div>
            ))}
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

export default FuturePlanModal;
