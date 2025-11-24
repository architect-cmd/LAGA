import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { deployWorkflow } from './builder';
import AddNodeModal from './components/AddNodeModal';
import AudioEditorModal from './components/AudioEditorModal';
import ContractsModal from './components/ContractsModal';
import CritiqueModal from './components/CritiqueModal';
import EditNodeModal from './components/EditNodeModal';
import FuturePlanModal from './components/FuturePlanModal';
import GeminiArchitectModal from './components/GeminiArchitectModal';
import { ArrowDownOnSquareIcon, ClipboardIcon, CommandLineIcon, DocumentTextIcon, ExclamationTriangleIcon, LightBulbIcon, MusicalNoteIcon, PlusCircleIcon, SparklesIcon } from './components/icons';
import NodeComponent from './components/NodeComponent';
import NpmExportModal from './components/NpmExportModal';
import TaskListModal from './components/TaskListModal';
import { INITIAL_EDGES, INITIAL_NODES, NODE_HEIGHT, NODE_WIDTH } from './constants';
import { useTaskParser } from './hooks/useTaskParser';
import { AITool } from './taskboardTypes';
import { NodeType, WorkflowEdge, WorkflowNode } from './types';

// Define an interface for the bounding box for type safety
interface BoundingBox {
    minX: number;
    minY: number;
    maxX: number;
    maxY: number;
    width: number;
    height: number;
}

const Edge: React.FC<{ edge: WorkflowEdge; nodes: WorkflowNode[]; boundingBox: BoundingBox }> = ({ edge, nodes, boundingBox }) => {
  const sourceNode = nodes.find(n => n.id === edge.source);
  const targetNode = nodes.find(n => n.id === edge.target);

  if (!sourceNode || !targetNode) return null;

  // The SVG container is offset. We need to make the coordinates for the path
  // relative to the SVG container's top-left corner.
  const svgOriginX = boundingBox.minX - 250;
  const svgOriginY = boundingBox.minY - 250;

  const sx = sourceNode.position.x + NODE_WIDTH / 2 - svgOriginX;
  const sy = sourceNode.position.y + NODE_HEIGHT - svgOriginY;
  const tx = targetNode.position.x + NODE_WIDTH / 2 - svgOriginX;
  const ty = targetNode.position.y - svgOriginY;

  const dx = tx - sx;
  const dy = ty - sy;

  const markerId = `arrow-${edge.source}-${edge.target}-${edge.label}`;
  const path = `M ${sx},${sy} L ${tx},${ty}`;

  const strokeColor = edge.type === 'fail' ? '#ef4444' : edge.type === 'success' ? '#22c55e' : '#64748b';

  return (
    <g>
      <defs>
        <marker id={markerId} viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
          <path d="M 0 0 L 10 5 L 0 10 z" fill={strokeColor} />
        </marker>
      </defs>
      <path d={path} stroke={strokeColor} strokeWidth="2" fill="none" markerEnd={`url(#${markerId})`} />
      {edge.label && (
        <text
          x={sx + dx / 2}
          y={sy + dy / 2 - 8}
          fill={strokeColor}
          fontSize="14"
          textAnchor="middle"
          className="font-semibold"
          paintOrder="stroke"
          stroke="#1e293b"
          strokeWidth="3px"
          strokeLinecap="butt"
          strokeLinejoin="miter"
        >
          {edge.label}
        </text>
      )}
    </g>
  );
};


const App: React.FC = () => {
  const [nodes, setNodes] = useState<WorkflowNode[]>(INITIAL_NODES);
  const [edges] = useState<WorkflowEdge[]>(INITIAL_EDGES);

  const [selectedNode, setSelectedNode] = useState<WorkflowNode | null>(null);
  const [isCritiqueModalOpen, setIsCritiqueModalOpen] = useState(false);
  const [isFuturePlanModalOpen, setIsFuturePlanModalOpen] = useState(false);
  const [isAddNodeModalOpen, setIsAddNodeModalOpen] = useState(false);
  const [isNpmExportModalOpen, setIsNpmExportModalOpen] = useState(false);
  const [isContractsModalOpen, setIsContractsModalOpen] = useState(false);
  const [isGeminiArchitectModalOpen, setIsGeminiArchitectModalOpen] = useState(false);
  const [isTaskListModalOpen, setIsTaskListModalOpen] = useState(false);
  const [isAudioEditorModalOpen, setIsAudioEditorModalOpen] = useState(false);

  // Taskboard state
  const [showTaskboard, setShowTaskboard] = useState(false);
  const { phases, updateTaskCompletion, updateTaskTitle } = useTaskParser();
  const [isAIPanelOpen, setIsAIPanelOpen] = useState(false);
  const [activeTool, setActiveTool] = useState<AITool>(AITool.Chat);
  const [analysisContent, setAnalysisContent] = useState({ task: '', result: '' });
  const [isLoading, setIsLoading] = useState(false);
  const [selectedTaskIds, setSelectedTaskIds] = useState<{phaseId: string, taskId: string} | null>(null);
  const [analyses, setAnalyses] = useState<Record<string, string>>({});

  const [transform, setTransform] = useState({ x: -400, y: 20, k: 0.6 });
  const isPanning = useRef(false);
  const wasDragged = useRef(false);
  const [draggingNodeId, setDraggingNodeId] = useState<string | null>(null);
  const lastMousePos = useRef({ x: 0, y: 0 });
  const dragStartPos = useRef({ x: 0, y: 0, nodeX: 0, nodeY: 0 });
  const containerRef = useRef<HTMLDivElement>(null);
  const pinchStartDistance = useRef(0);

  // State and refs for the new floating menu
  const [menuPosition, setMenuPosition] = useState({ x: 20, y: 20 });
  const isDraggingMenu = useRef(false);
  const menuDragOffset = useRef({ x: 0, y: 0 });
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (menuRef.current) {
      // Position menu to the top right on initial load
      const menuWidth = menuRef.current.offsetWidth;
      setMenuPosition({ x: window.innerWidth - menuWidth - 20, y: 20 });
    }
  }, []); // Empty dependency array means this runs once on mount.

  const handleNodeSelect = useCallback((nodeId: string) => {
    const node = nodes.find(n => n.id === nodeId);
    if (node) {
      setSelectedNode(node);
    }
  }, [nodes]);

  const handleNodeClick = useCallback((nodeId: string) => {
    if (!wasDragged.current) {
        handleNodeSelect(nodeId);
    }
  }, [handleNodeSelect]);

  const handleNodeSave = (updatedNode: WorkflowNode) => {
    setNodes(prevNodes => prevNodes.map(n => n.id === updatedNode.id ? updatedNode : n));
    setSelectedNode(null);
  };

  const handleAddNewNode = (newNodeData: { label: string; description: string; type: NodeType }) => {
    if (!containerRef.current) return;

    const rect = containerRef.current.getBoundingClientRect();
    const viewCenterX = rect.width / 2;
    const viewCenterY = rect.height / 2;

    const canvasX = (viewCenterX - transform.x) / transform.k;
    const canvasY = (viewCenterY - transform.y) / transform.k;

    const newNode: WorkflowNode = {
      id: `new-${Date.now()}`,
      position: { x: canvasX - NODE_WIDTH / 2, y: canvasY - NODE_HEIGHT / 2 },
      ...newNodeData,
    };

    setNodes(prevNodes => [...prevNodes, newNode]);
    setIsAddNodeModalOpen(false);
  };

  const handleExport = async () => {
    try {
      alert('Startar deploy till dev-miljön...');
      const { id, name, url } = await deployWorkflow(nodes, edges, 'dev');
      alert(`Deployad! 🟢\nNamn: ${name}\nURL: ${url}`);
    } catch (e: any) {
      alert(`Deploy misslyckades: 🔴\n${e.message}`);
    }
  };

  const handlePanStart = useCallback((clientX: number, clientY: number) => {
    isPanning.current = true;
    lastMousePos.current = { x: clientX, y: clientY };
  }, []);

  const handlePanMove = useCallback((clientX: number, clientY: number) => {
    if (!isPanning.current) return;
    const dx = clientX - lastMousePos.current.x;
    const dy = clientY - lastMousePos.current.y;
    setTransform(t => ({ ...t, x: t.x + dx, y: t.y + dy }));
    lastMousePos.current = { x: clientX, y: clientY };
  }, []);

  const handlePanEnd = useCallback(() => {
    isPanning.current = false;
  }, []);

  const handleMouseDown = (e: React.MouseEvent<HTMLDivElement>) => {
    handlePanStart(e.clientX, e.clientY);
  };

  const handleNodeMouseDown = (e: React.MouseEvent, nodeId: string) => {
    e.stopPropagation();
    const node = nodes.find(n => n.id === nodeId);
    if (!node) return;

    setDraggingNodeId(nodeId);
    isPanning.current = false;
    wasDragged.current = false;
    dragStartPos.current = {
      x: e.clientX,
      y: e.clientY,
      nodeX: node.position.x,
      nodeY: node.position.y,
    };
  };

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (draggingNodeId) {
      wasDragged.current = true;
      const dx = (e.clientX - dragStartPos.current.x) / transform.k;
      const dy = (e.clientY - dragStartPos.current.y) / transform.k;

      setNodes(prevNodes => prevNodes.map(n =>
        n.id === draggingNodeId
          ? { ...n, position: { x: dragStartPos.current.nodeX + dx, y: dragStartPos.current.nodeY + dy } }
          : n
      ));
    } else {
      handlePanMove(e.clientX, e.clientY);
    }
  };

  const handleMouseUp = () => {
    handlePanEnd();
    setDraggingNodeId(null);
    setTimeout(() => { wasDragged.current = false; }, 0);
  };

  const handleWheel = (e: React.WheelEvent<HTMLDivElement>) => {
    e.preventDefault();
    if (!containerRef.current) return;

    const scaleFactor = 1.1;
    const newScale = e.deltaY < 0 ? transform.k * scaleFactor : transform.k / scaleFactor;
    const clampedScale = Math.max(0.2, Math.min(1.5, newScale));

    const rect = containerRef.current.getBoundingClientRect();
    const mouseX = e.clientX - rect.left;
    const mouseY = e.clientY - rect.top;

    const canvasPointX = (mouseX - transform.x) / transform.k;
    const canvasPointY = (mouseY - transform.y) / transform.k;

    const newX = mouseX - canvasPointX * clampedScale;
    const newY = mouseY - canvasPointY * clampedScale;

    setTransform({ k: clampedScale, x: newX, y: newY });
  };

  const getDistance = (touches: React.TouchList): number => {
      const [touch1, touch2] = [touches[0], touches[1]];
      return Math.sqrt(
          Math.pow(touch2.clientX - touch1.clientX, 2) +
          Math.pow(touch2.clientY - touch1.clientY, 2)
      );
  };

  const handleTouchStart = (e: React.TouchEvent<HTMLDivElement>) => {
    e.preventDefault();
    if (e.touches.length === 1) {
      handlePanStart(e.touches[0].clientX, e.touches[0].clientY);
    } else if (e.touches.length === 2) {
      isPanning.current = false;
      pinchStartDistance.current = getDistance(e.touches);
    }
  };

  const handleTouchMove = (e: React.TouchEvent<HTMLDivElement>) => {
    e.preventDefault();
    if (e.touches.length === 1) {
        handlePanMove(e.touches[0].clientX, e.touches[0].clientY);
    } else if (e.touches.length === 2) {
        if (pinchStartDistance.current > 0) {
            const newDistance = getDistance(e.touches);
            const scaleRatio = newDistance / pinchStartDistance.current;

            setTransform(currentTransform => {
                const newScale = currentTransform.k * scaleRatio;
                const clampedScale = Math.max(0.2, Math.min(1.5, newScale));

                if (!containerRef.current) return currentTransform;

                const midpoint = {
                    x: (e.touches[0].clientX + e.touches[1].clientX) / 2,
                    y: (e.touches[0].clientY + e.touches[1].clientY) / 2
                };

                const rect = containerRef.current.getBoundingClientRect();
                const pointX = midpoint.x - rect.left;
                const pointY = midpoint.y - rect.top;

                const canvasPointX = (pointX - currentTransform.x) / currentTransform.k;
                const canvasPointY = (pointY - currentTransform.y) / currentTransform.k;

                const newX = pointX - canvasPointX * clampedScale;
                const newY = pointY - canvasPointY * clampedScale;

                return { k: clampedScale, x: newX, y: newY };
            });

            pinchStartDistance.current = newDistance;
        }
    }
  };

  const handleTouchEnd = (e: React.TouchEvent<HTMLDivElement>) => {
    handlePanEnd();
    pinchStartDistance.current = 0;
  };

  // Menu drag handlers
  const handleMenuDragMouseDown = useCallback((e: React.MouseEvent<HTMLDivElement>) => {
    if (e.button !== 0 || !menuRef.current) return;
    isDraggingMenu.current = true;
    const menuRect = menuRef.current.getBoundingClientRect();
    menuDragOffset.current = {
        x: e.clientX - menuRect.left,
        y: e.clientY - menuRect.top,
    };
  }, []);

  const handleMenuDragTouchStart = useCallback((e: React.TouchEvent<HTMLDivElement>) => {
    if (!menuRef.current || e.touches.length !== 1) return;
    isDraggingMenu.current = true;
    const touch = e.touches[0];
    const menuRect = menuRef.current.getBoundingClientRect();
    menuDragOffset.current = {
        x: touch.clientX - menuRect.left,
        y: touch.clientY - menuRect.top,
    };
  }, []);

  // Global move/end handlers
  const handleGlobalMouseMove = useCallback((e: MouseEvent) => {
    if (!isDraggingMenu.current) return;
    setMenuPosition({
        x: e.clientX - menuDragOffset.current.x,
        y: e.clientY - menuDragOffset.current.y,
    });
  }, []);

  const handleGlobalMouseUp = useCallback(() => {
    isDraggingMenu.current = false;
  }, []);

  const handleGlobalTouchMove = useCallback((e: TouchEvent) => {
    if (!isDraggingMenu.current || e.touches.length !== 1) return;
    const touch = e.touches[0];
    setMenuPosition({
        x: touch.clientX - menuDragOffset.current.x,
        y: touch.clientY - menuDragOffset.current.y,
    });
  }, []);

  const handleGlobalTouchEnd = useCallback(() => {
    isDraggingMenu.current = false;
  }, []);

  // Taskboard handlers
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
    setAnalysisContent({ task: taskText.replace(' quick',''), result: ''});

    if (taskId) {
      handleOpenAIPanel(AITool.TaskDetails);
    } else {
      handleOpenAIPanel(AITool.Analyze);
    }

    setIsLoading(true);
    const model = taskText.endsWith(' quick') ? 'gemini-flash-latest' : 'gemini-3-pro-preview';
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

  // Effect for global listeners
  useEffect(() => {
    document.addEventListener('mousemove', handleGlobalMouseMove);
    document.addEventListener('mouseup', handleGlobalMouseUp);
    document.addEventListener('touchmove', handleGlobalTouchMove);
    document.addEventListener('touchend', handleGlobalTouchEnd);
    return () => {
        document.removeEventListener('mousemove', handleGlobalMouseMove);
        document.removeEventListener('mouseup', handleGlobalMouseUp);
        document.removeEventListener('touchmove', handleGlobalTouchMove);
        document.removeEventListener('touchend', handleGlobalTouchEnd);
    };
  }, [handleGlobalMouseMove, handleGlobalMouseUp, handleGlobalTouchMove, handleGlobalTouchEnd]);


  const boundingBox: BoundingBox = useMemo(() => {
    if (nodes.length === 0) return { minX: 0, minY: 0, maxX: 0, maxY: 0, width: 0, height: 0 };
    const xs = nodes.map(n => n.position.x);
    const ys = nodes.map(n => n.position.y);
    const minX = Math.min(...xs);
    const minY = Math.min(...ys);
    const maxX = Math.max(...xs) + NODE_WIDTH;
    const maxY = Math.max(...ys) + NODE_HEIGHT;
    return { minX, minY, maxX, maxY, width: maxX - minX, height: maxY - minY };
  }, [nodes]);

  return (
    <div className="w-screen h-screen bg-slate-900 text-white overflow-hidden">
      <main
        className="w-full h-full relative cursor-grab active:cursor-grabbing touch-none"
        ref={containerRef}
        onMouseDown={!showTaskboard ? handleMouseDown : undefined}
        onMouseMove={!showTaskboard ? handleMouseMove : undefined}
        onMouseUp={!showTaskboard ? handleMouseUp : undefined}
        onMouseLeave={!showTaskboard ? handleMouseUp : undefined}
        onWheel={!showTaskboard ? handleWheel : undefined}
        onTouchStart={!showTaskboard ? handleTouchStart : undefined}
        onTouchMove={!showTaskboard ? handleTouchMove : undefined}
        onTouchEnd={!showTaskboard ? handleTouchEnd : undefined}
      >
        {!showTaskboard ? (
          <div
            className="absolute"
            style={{
              transform: `translate(${transform.x}px, ${transform.y}px) scale(${transform.k})`,
              transformOrigin: '0 0'
            }}
          >
              <svg
                className="absolute"
                width={boundingBox.width + 500}
                height={boundingBox.height + 500}
                style={{ top: boundingBox.minY - 250, left: boundingBox.minX - 250 }}
              >
                {edges.map(edge => <Edge key={`${edge.source}-${edge.target}-${edge.label}`} edge={edge} nodes={nodes} boundingBox={boundingBox} />)}
              </svg>

              {nodes.map(node => (
                  <NodeComponent
                    key={node.id}
                    node={node}
                    onClick={handleNodeClick}
                    onMouseDown={handleNodeMouseDown}
                  />
              ))}
          </div>
        ) : (
          <div className="w-full h-full p-4">
            <TaskGraph
              phases={phases}
              onUpdateTask={updateTaskCompletion}
              onAnalyzeTask={handleAnalyzeTask}
              onTaskClick={handleTaskClick}
            />
          </div>
        )}
      </main>

      <div
        ref={menuRef}
        className="absolute bg-slate-800/80 backdrop-blur-sm border border-slate-700 rounded-lg shadow-2xl z-30 text-white select-none"
        style={{
          left: `${menuPosition.x}px`,
          top: `${menuPosition.y}px`,
          minWidth: '300px',
          maxWidth: '90vw',
        }}
        onMouseDown={(e) => e.stopPropagation()}
        onTouchStart={(e) => e.stopPropagation()}
        onWheel={(e) => e.stopPropagation()}
      >
        <div
          className="p-2 flex justify-between items-center border-b border-slate-700 cursor-move"
          onMouseDown={handleMenuDragMouseDown}
          onTouchStart={handleMenuDragTouchStart}
        >
          <div className="flex items-center pointer-events-none">
            <h1 className="text-lg font-bold text-cyan-400">Juridisk AI-Agent Flödesarkitekt</h1>
          </div>
        </div>

        <div className="p-4 animate-fade-in-fast">
          <div className="flex flex-wrap justify-center gap-2">
              <button onClick={() => setIsAddNodeModalOpen(true)} className="flex items-center gap-2 px-3 py-2 text-sm font-semibold text-green-400 bg-green-900/50 border border-green-600 rounded-md hover:bg-green-800/50 transition-colors">
                  <span className="w-5 h-5"><PlusCircleIcon /></span>
                  Lägg till nod
              </button>
              <button onClick={() => setIsCritiqueModalOpen(true)} className="flex items-center gap-2 px-3 py-2 text-sm font-semibold text-amber-400 bg-amber-900/50 border border-amber-600 rounded-md hover:bg-amber-800/50 transition-colors">
                  <span className="w-5 h-5"><ExclamationTriangleIcon /></span>
                  Strategisk Plan
              </button>
              <button onClick={() => setIsFuturePlanModalOpen(true)} className="flex items-center gap-2 px-3 py-2 text-sm font-semibold text-sky-400 bg-sky-900/50 border border-sky-600 rounded-md hover:bg-sky-800/50 transition-colors">
                  <span className="w-5 h-5"><LightBulbIcon /></span>
                  Framtidsplan
              </button>
               <button onClick={() => setIsContractsModalOpen(true)} className="flex items-center gap-2 px-3 py-2 text-sm font-semibold text-teal-400 bg-teal-900/50 border border-teal-600 rounded-md hover:bg-teal-800/50 transition-colors">
                  <span className="w-5 h-5"><ClipboardIcon /></span>
                  Kontrakt
              </button>
              <button onClick={() => setIsGeminiArchitectModalOpen(true)} className="flex items-center gap-2 px-3 py-2 text-sm font-semibold text-fuchsia-400 bg-fuchsia-900/50 border border-fuchsia-600 rounded-md hover:bg-fuchsia-800/50 transition-colors">
                  <span className="w-5 h-5"><SparklesIcon /></span>
                  Gemini Architects
              </button>
              <button onClick={() => setIsNpmExportModalOpen(true)} className="flex items-center gap-2 px-3 py-2 text-sm font-semibold text-lime-400 bg-lime-900/50 border border-lime-600 rounded-md hover:bg-lime-800/50 transition-colors">
                  <span className="w-5 h-5"><CommandLineIcon /></span>
                  n8n Kommandon
              </button>
              <button onClick={() => setIsAudioEditorModalOpen(true)} className="flex items-center gap-2 px-3 py-2 text-sm font-semibold text-pink-400 bg-pink-900/50 border border-pink-600 rounded-md hover:bg-pink-800/50 transition-colors">
                  <span className="w-5 h-5"><MusicalNoteIcon /></span>
                  Ljudredigerare
              </button>
              <button onClick={() => setIsTaskListModalOpen(true)} className="flex items-center gap-2 px-3 py-2 text-sm font-semibold text-indigo-400 bg-indigo-900/50 border border-indigo-600 rounded-md hover:bg-indigo-800/50 transition-colors">
                  <span className="w-5 h-5"><DocumentTextIcon /></span>
                  Master Tasklist
              </button>
              <button onClick={() => setShowTaskboard(!showTaskboard)} className={`flex items-center gap-2 px-3 py-2 text-sm font-semibold ${showTaskboard ? 'text-blue-300 bg-blue-900/70 border-blue-500' : 'text-blue-400 bg-blue-900/50 border-blue-600'} border rounded-md hover:bg-blue-800/50 transition-colors`}>
                  <span className="w-5 h-5"><DocumentTextIcon /></span>
                  {showTaskboard ? 'Visa Workflow' : 'Visa Taskboard'}
              </button>
              <button onClick={handleExport} className="flex items-center gap-2 px-3 py-2 text-sm font-semibold text-slate-300 bg-slate-700 border border-slate-600 rounded-md hover:bg-slate-600 transition-colors">
                  <span className="w-5 h-5"><ArrowDownOnSquareIcon /></span>
                  Exportera
              </button>
          </div>
          <p className="mt-4 text-xs text-slate-400 text-center">
            Tips: Zooma med mushjulet/pinch. Panorera genom att dra på bakgrunden.
          </p>
        </div>
      </div>

      {selectedNode && (
        <EditNodeModal
          node={selectedNode}
          onClose={() => setSelectedNode(null)}
          onSave={handleNodeSave}
        />
      )}

      <AudioEditorModal isOpen={isAudioEditorModalOpen} onClose={() => setIsAudioEditorModalOpen(false)} />
      <CritiqueModal isOpen={isCritiqueModalOpen} onClose={() => setIsCritiqueModalOpen(false)} />
      <FuturePlanModal isOpen={isFuturePlanModalOpen} onClose={() => setIsFuturePlanModalOpen(false)} />
      <AddNodeModal isOpen={isAddNodeModalOpen} onClose={() => setIsAddNodeModalOpen(false)} onAdd={handleAddNewNode} />
      <NpmExportModal isOpen={isNpmExportModalOpen} onClose={() => setIsNpmExportModalOpen(false)} />
      <ContractsModal isOpen={isContractsModalOpen} onClose={() => setIsContractsModalOpen(false)} />
      <GeminiArchitectModal isOpen={isGeminiArchitectModalOpen} onClose={() => setIsGeminiArchitectModalOpen(false)} />
      <TaskListModal isOpen={isTaskListModalOpen} onClose={() => setIsTaskListModalOpen(false)} />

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

      <style>{`
        @keyframes fade-in-fast {
            from { opacity: 0; transform: scale(0.98); }
            to { opacity: 1; transform: scale(1); }
        }
        .animate-fade-in-fast {
            animation: fade-in-fast 0.2s ease-out forwards;
        }
      `}</style>
    </div>
  );
};

export default App;