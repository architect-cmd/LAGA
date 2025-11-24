
import React, { useMemo, useState, useRef, useEffect } from 'react';
import { Phase, Task } from '../types';

// --- Constants for Layout ---
const PHASE_X_SPACING = 450;
const TASK_Y_SPACING = 60;
const NODE_WIDTH = 280;
const NODE_HEIGHT = 40;
const LEVEL_X_INDENT = 30;

// --- Helper Icons ---
const BrainIcon = () => (<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className="text-gray-400 group-hover:text-blue-400"><path d="M12 5a3 3 0 1 0-5.997.125 4 4 0 0 0-2.526 5.77 4 4 0 0 0 .556 6.588A4 4 0 0 0 8 22a4 4 0 0 0 5-2.5M9 14l.388 1.55A1 1 0 0 0 10.333 16H14a5 5 0 0 0 5-5V8a1 1 0 0 0-1-1h-2.5a1 1 0 0 1-1-1V3.5a1 1 0 0 0-1-1h-1a3 3 0 0 0-3 3M9 14V8a1 1 0 0 1 1-1h4.5a1 1 0 0 1 1 1v3M9 14h1.115" /></svg>);
const ZapIcon = () => (<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className="text-gray-400 group-hover:text-yellow-400"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2" /></svg>);


// --- Type definitions for layout calculation ---
interface NodeData extends Task { x: number; y: number; width: number; height: number; phaseId: string; }
interface EdgeData { id: string; sourceId: string; targetId: string; source: { x: number; y: number }; target: { x: number; y: number }; path: string; }
interface PhaseTitle { id: string; text: string; x: number; y: number; progress: number; }

// --- Node Component ---
const Node: React.FC<{ 
    data: NodeData; 
    onUpdateTask: Function; 
    onAnalyzeTask: Function; 
    onTaskClick: (phaseId: string, taskId: string) => void 
}> = React.memo(({ data, onUpdateTask, onAnalyzeTask, onTaskClick }) => {
    const isCategory = data.level === -1;
    const nodeClass = isCategory ? "fill-gray-700/80 stroke-blue-500" : data.completed ? "fill-gray-800/80 stroke-gray-600" : "fill-gray-800/80 stroke-gray-500";
    const textClass = isCategory ? "fill-blue-400 font-bold" : data.completed ? "fill-gray-500 line-through" : "fill-gray-300";

    return (
        <g 
            transform={`translate(${data.x}, ${data.y})`} 
            className="cursor-pointer group"
            onClick={(e) => {
                e.stopPropagation();
                onTaskClick(data.phaseId, data.id);
            }}
        >
            <rect
                width={data.width}
                height={data.height}
                rx="8"
                className={`transition-all stroke-2 ${nodeClass} group-hover:stroke-blue-400 backdrop-blur-sm`}
            />
            {!isCategory && (
                <foreignObject x="10" y="10" width="20" height="20" onClick={(e) => e.stopPropagation()}>
                    <input
                        type="checkbox"
                        checked={data.completed}
                        onChange={(e) => onUpdateTask(data.phaseId, data.id, e.target.checked)}
                        className="h-5 w-5 rounded border-gray-500 text-blue-500 bg-gray-700 focus:ring-blue-600 cursor-pointer"
                    />
                </foreignObject>
            )}
            <text x={isCategory ? 15 : 40} y={data.height / 2} dy=".3em" className={`text-sm select-none transition-colors ${textClass}`}>
                {data.text.length > 35 ? data.text.substring(0, 32) + '...' : data.text}
            </text>
            <title>{data.text}</title>
            {!isCategory && (
                 <g transform={`translate(${data.width - 50}, ${data.height / 2 - 10})`} className="opacity-0 group-hover:opacity-100 transition-opacity" onClick={(e) => e.stopPropagation()}>
                    <rect x="-4" y="-2" width="52" height="24" rx="5" className="fill-gray-700/50" />
                    <g onClick={(e) => { e.stopPropagation(); onAnalyzeTask(data.text, data.id); }} transform="translate(0, 0)" className="cursor-pointer">
                        <BrainIcon/>
                        <title>Analyze Task (Complex)</title>
                    </g>
                     <g onClick={(e) => { e.stopPropagation(); onAnalyzeTask(data.text + ' quick', data.id); }} transform="translate(24, 0)" className="cursor-pointer">
                        <ZapIcon/>
                        <title>Quick Plan (Fast)</title>
                    </g>
                </g>
            )}
        </g>
    );
});

// --- Main Graph Component ---
const TaskGraph: React.FC<{ 
    phases: Phase[]; 
    onUpdateTask: Function; 
    onAnalyzeTask: Function; 
    onTaskClick: (phaseId: string, taskId: string) => void;
}> = ({ phases, onUpdateTask, onAnalyzeTask, onTaskClick }) => {
    const [viewBox, setViewBox] = useState({ x: 0, y: 0, w: 1000, h: 800 });
    const isDragging = useRef(false);
    const startPoint = useRef({ x: 0, y: 0 });
    const svgRef = useRef<SVGSVGElement>(null);

    // --- Layout Calculation Logic ---
    const { nodes, edges, phaseTitles, contentHeight, contentWidth } = useMemo(() => {
        const calculatedNodes: NodeData[] = [];
        const calculatedEdges: EdgeData[] = [];
        const calculatedPhaseTitles: PhaseTitle[] = [];
        let currentY = 50;
        let maxContentWidth = 0;

        const traverse = (task: Task, xOffset: number, parent: NodeData | null, phaseId: string) => {
            const nodeX = xOffset + task.level * LEVEL_X_INDENT;
            const node: NodeData = {
                ...task,
                x: nodeX,
                y: currentY,
                width: NODE_WIDTH - (task.level * LEVEL_X_INDENT),
                height: NODE_HEIGHT,
                phaseId: phaseId,
            };
            calculatedNodes.push(node);
            maxContentWidth = Math.max(maxContentWidth, node.x + node.width);

            if (parent) {
                const source = { x: parent.x + 20, y: parent.y + parent.height };
                const target = { x: node.x + 20, y: node.y };
                const path = `M ${source.x} ${source.y} C ${source.x} ${source.y + 30}, ${target.x} ${target.y - 30}, ${target.x} ${target.y}`;
                calculatedEdges.push({ 
                    id: `${parent.id}-${node.id}`, 
                    sourceId: parent.id,
                    targetId: node.id,
                    source, 
                    target, 
                    path 
                });
            }

            currentY += TASK_Y_SPACING;

            task.children.forEach(child => traverse(child, xOffset, node, phaseId));
        };
        
        phases.forEach((phase, index) => {
            const phaseX = index * PHASE_X_SPACING + 50;
            calculatedPhaseTitles.push({id: phase.id, text: phase.title, x: phaseX, y: 50, progress: phase.progress });
            currentY = 100;
            phase.tasks.forEach(task => traverse(task, phaseX, null, phase.id));
        });

        return { nodes: calculatedNodes, edges: calculatedEdges, phaseTitles: calculatedPhaseTitles, contentHeight: currentY, contentWidth: maxContentWidth + 50 };
    }, [phases]);

    // --- Virtualization Logic ---
    const { visibleNodes, visibleEdges, visiblePhaseTitles } = useMemo(() => {
        const PADDING = 200; // Render elements slightly outside the viewport for smoother panning
        const view = {
            x: viewBox.x - PADDING,
            y: viewBox.y - PADDING,
            w: viewBox.w + PADDING * 2,
            h: viewBox.h + PADDING * 2,
        };

        const vNodes = nodes.filter(node => 
            node.x < view.x + view.w &&
            node.x + node.width > view.x &&
            node.y < view.y + view.h &&
            node.y + node.height > view.y
        );

        const visibleNodeIds = new Set(vNodes.map(n => n.id));

        const vEdges = edges.filter(edge => visibleNodeIds.has(edge.sourceId) || visibleNodeIds.has(edge.targetId));

        const vPhaseTitles = phaseTitles.filter(pt => pt.x < view.x + view.w && pt.x + NODE_WIDTH + 50 > view.x);

        return { visibleNodes: vNodes, visibleEdges: vEdges, visiblePhaseTitles: vPhaseTitles };
    }, [nodes, edges, phaseTitles, viewBox]);


    // --- Resize and Pan/Zoom Handlers ---
    useEffect(() => {
        if (svgRef.current) {
            const { width, height } = svgRef.current.getBoundingClientRect();
            setViewBox({ x: -50, y: 0, w: width, h: height });
        }
    }, [contentWidth, contentHeight]);
    
    const handleMouseDown = (e: React.MouseEvent) => {
        isDragging.current = true;
        startPoint.current = { x: e.clientX, y: e.clientY };
    };

    const handleMouseMove = (e: React.MouseEvent) => {
        if (!isDragging.current) return;
        const dx = e.clientX - startPoint.current.x;
        const dy = e.clientY - startPoint.current.y;
        setViewBox(prev => ({ ...prev, x: prev.x - dx, y: prev.y - dy }));
        startPoint.current = { x: e.clientX, y: e.clientY };
    };

    const handleMouseUp = () => {
        isDragging.current = false;
    };
    
    const handleWheel = (e: React.WheelEvent) => {
        e.preventDefault();
        const zoomFactor = 1.1;
        const newW = e.deltaY > 0 ? viewBox.w * zoomFactor : viewBox.w / zoomFactor;
        const newH = e.deltaY > 0 ? viewBox.h * zoomFactor : viewBox.h / zoomFactor;
        
        // Zoom towards mouse pointer
        if (svgRef.current) {
            const { left, top } = svgRef.current.getBoundingClientRect();
            const mouseX = e.clientX - left;
            const mouseY = e.clientY - top;
            const ratioX = mouseX / viewBox.w;
            const ratioY = mouseY / viewBox.h;
            
            const newX = viewBox.x + (viewBox.w - newW) * ratioX;
            const newY = viewBox.y + (viewBox.h - newH) * ratioY;
            
            setViewBox({ x: newX, y: newY, w: newW, h: newH });
        }
    };


    return (
        <div className="w-full h-full bg-gray-900 rounded-lg border border-gray-700/50 overflow-hidden">
             <svg
                ref={svgRef}
                width="100%"
                height="100%"
                viewBox={`${viewBox.x} ${viewBox.y} ${viewBox.w} ${viewBox.h}`}
                onMouseDown={handleMouseDown}
                onMouseMove={handleMouseMove}
                onMouseUp={handleMouseUp}
                onMouseLeave={handleMouseUp}
                onWheel={handleWheel}
                className="cursor-grab active:cursor-grabbing"
            >
                <defs>
                    <filter id="shadow" x="-50%" y="-50%" width="200%" height="200%">
                        <feDropShadow dx="0" dy="2" stdDeviation="3" floodColor="#000000" floodOpacity="0.3" />
                    </filter>
                </defs>
                <g>
                    {visiblePhaseTitles.map(pt => (
                        <g key={pt.id} transform={`translate(${pt.x}, ${pt.y})`}>
                            <rect x="-10" y="-30" width={NODE_WIDTH + 20} height="70" rx="10" className="fill-gray-800/50" />
                            <text className="text-xl font-bold fill-blue-400" dy=".3em">{pt.text}</text>
                            <rect y="30" width={NODE_WIDTH} height="8" rx="4" className="fill-gray-700" />
                            <rect y="30" width={NODE_WIDTH * (pt.progress / 100)} height="8" rx="4" className="fill-blue-600 transition-all duration-500" />
                            <text x={NODE_WIDTH + 10} y="34" className="text-xs fill-gray-400">{pt.progress}%</text>
                        </g>
                    ))}
                </g>
                <g>
                    {visibleEdges.map(edge => (
                        <path key={edge.id} d={edge.path} strokeWidth="2" className="stroke-gray-600/80 fill-none" />
                    ))}
                </g>
                <g style={{ filter: 'url(#shadow)' }}>
                    {visibleNodes.map(node => (
                        <Node 
                            key={node.id} 
                            data={node} 
                            onUpdateTask={onUpdateTask} 
                            onAnalyzeTask={onAnalyzeTask}
                            onTaskClick={onTaskClick}
                        />
                    ))}
                </g>
            </svg>
        </div>
    );
};

export default TaskGraph;