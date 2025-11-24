
import React, { useState, useCallback, useMemo } from 'react';
import { useTaskParser } from './hooks/useTaskParser';
import TaskGraph from './components/TaskGraph';
import AIPanel from './components/AIPanel';
import { AITool, Task, Phase } from './types';
import { analyzeTaskWithGemini } from './services/geminiService';


const Header = () => (
    <header className="bg-gray-800 border-b border-gray-700 p-4 sticky top-0 z-10">
        <div className="container mx-auto flex justify-between items-center">
            <h1 className="text-2xl font-bold text-white">
                <span className="text-blue-400">LAGA</span> AI Taskboard
            </h1>
            <p className="text-sm text-gray-400">Swedish Legal AI System Development</p>
        </div>
    </header>
);

const BotFloatingButton = ({ onClick }: { onClick: () => void }) => (
    <button
        onClick={onClick}
        className="fixed bottom-6 right-6 bg-blue-600 text-white p-4 rounded-full shadow-lg hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-gray-900 focus:ring-blue-500 transition-transform transform hover:scale-110"
        aria-label="Open AI Panel"
    >
        <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="h-8 w-8"><path d="M12 8V4H8" /><rect width="16" height="12" x="4" y="8" rx="2" /><path d="M2 14h2" /><path d="M20 14h2" /><path d="M15 13v2" /><path d="M9 13v2" /></svg>
    </button>
);


const App: React.FC = () => {
    const { phases, updateTaskCompletion, updateTaskTitle } = useTaskParser();
    const [isAIPanelOpen, setIsAIPanelOpen] = useState(false);
    const [activeTool, setActiveTool] = useState<AITool>(AITool.Chat);
    const [analysisContent, setAnalysisContent] = useState({ task: '', result: '' });
    const [isLoading, setIsLoading] = useState(false);
    
    // State for Task Details and Persistent Analysis
    const [selectedTaskIds, setSelectedTaskIds] = useState<{phaseId: string, taskId: string} | null>(null);
    const [analyses, setAnalyses] = useState<Record<string, string>>({});

    // Derive selected task object from ids and phases
    const selectedTask = useMemo(() => {
        if (!selectedTaskIds) return null;
        const phase = phases.find(p => p.id === selectedTaskIds.phaseId);
        if (!phase) return null;
        
        const findInTree = (tasks: Task[]): Task | undefined => {
            for (const task of tasks) {
                if (task.id === selectedTaskIds.taskId) return task;
                const found = findInTree(task.children);
                if (found) return found;
            }
            return undefined;
        };
        const task = findInTree(phase.tasks);
        return task ? { task, phaseId: phase.id } : null;
    }, [phases, selectedTaskIds]);

    const handleOpenAIPanel = useCallback((tool: AITool = AITool.Chat) => {
        setActiveTool(tool);
        setIsAIPanelOpen(true);
    }, []);

    const handleAnalyzeTask = useCallback(async (taskText: string, taskId?: string) => {
        // If triggered from graph icon without selecting, we might show in Analyze tab (legacy behavior)
        // OR we can force select the task and show in TaskDetails.
        // For now, if taskId is provided, we save to persistent storage and update legacy content too.
        
        setAnalysisContent({ task: taskText.replace(' quick',''), result: ''});
        
        // If we have an ID, prefer TaskDetails view
        if (taskId) {
            handleOpenAIPanel(AITool.TaskDetails);
             // Ensure we select the task if not already
             // We need to find phaseId. Since Node passes it, we can pass it here too, but for now let's assume if we analyze a task, we might want to see its details.
             // However, searching for phaseId purely from taskId is inefficient without map. 
             // Ideally handleAnalyzeTask receives phaseId too or we stick to legacy behavior for icons if logic is complex.
             // But let's rely on Node passing just ID for analysis key.
        } else {
            handleOpenAIPanel(AITool.Analyze);
        }
        
        setIsLoading(true);
        const model = taskText.endsWith(' quick') ? 'gemini-2.5-flash-lite' : 'gemini-2.5-pro';
        const cleanText = taskText.replace(' quick','');
        const result = await analyzeTaskWithGemini(cleanText, model);
        
        setAnalysisContent({ task: cleanText, result });
        if (taskId) {
            setAnalyses(prev => ({ ...prev, [taskId]: result }));
        }
        setIsLoading(false);
    }, [handleOpenAIPanel]);

    const handleTaskClick = useCallback((phaseId: string, taskId: string) => {
        setSelectedTaskIds({ phaseId, taskId });
        handleOpenAIPanel(AITool.TaskDetails);
    }, [handleOpenAIPanel]);
    
    return (
        <div className="min-h-screen bg-gray-900 text-gray-200 font-sans flex flex-col">
            <Header />
            <main className="flex-1 container mx-auto p-4 md:p-8 relative">
                <TaskGraph 
                    phases={phases}
                    onUpdateTask={updateTaskCompletion}
                    onAnalyzeTask={handleAnalyzeTask}
                    onTaskClick={handleTaskClick}
                />
            </main>
            <BotFloatingButton onClick={() => handleOpenAIPanel()} />
            <AIPanel
                isOpen={isAIPanelOpen}
                onClose={() => setIsAIPanelOpen(false)}
                activeTool={activeTool}
                setActiveTool={setActiveTool}
                analysisContent={analysisContent}
                setAnalysisContent={setAnalysisContent}
                isLoading={isLoading}
                selectedTask={selectedTask}
                onUpdateTaskTitle={updateTaskTitle}
                onUpdateTaskCompletion={updateTaskCompletion}
                onAnalyzeTask={handleAnalyzeTask}
                taskAnalysis={selectedTask ? analyses[selectedTask.task.id] : null}
            />
        </div>
    );
};

export default App;