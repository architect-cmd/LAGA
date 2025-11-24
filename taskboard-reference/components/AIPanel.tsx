
import React, { useState, useRef, useEffect, useCallback } from 'react';
import { AITool, ChatMessage, Task } from '../types';
import { createChat, sendMessageToChat, convertTimeToMinutes, processFileWithGemini, analyzeTaskWithGemini } from '../services/geminiService';
import { GoogleGenAI, LiveSession, LiveServerMessage, Modality, Blob, Chat } from '@google/genai';


const PaperclipIcon = () => (<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="h-5 w-5"><path d="m21.44 11.05-9.19 9.19a6 6 0 0 1-8.49-8.49l8.57-8.57A4 4 0 1 1 18 8.84l-8.59 8.59a2 2 0 0 1-2.83-2.83l8.49-8.48"/></svg>);
const SendIcon = () => (<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="h-5 w-5"><path d="m22 2-7 20-4-9-9-4Z"/><path d="M22 2 11 13"/></svg>);
const MicIcon = ({ isListening }: { isListening: boolean }) => (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={`h-6 w-6 transition-colors ${isListening ? 'text-red-500' : 'text-gray-400'}`}>
        <path d="M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3Z" />
        <path d="M19 10v2a7 7 0 0 1-14 0v-2" />
        <line x1="12" x2="12" y1="19" y2="22" />
    </svg>
);
const BotIcon = () => ( <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="h-8 w-8 text-blue-400"><path d="M12 8V4H8" /><rect width="16" height="12" x="4" y="8" rx="2" /><path d="M2 14h2" /><path d="M20 14h2" /><path d="M15 13v2" /><path d="M9 13v2" /></svg>);
const UserIcon = () => ( <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="h-8 w-8 text-green-400"><path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2" /><circle cx="12" cy="7" r="4" /></svg>);
const CloseIcon = () => (<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="h-6 w-6"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>);

// Helper functions for audio processing (from Gemini docs)
function encode(bytes: Uint8Array) { let binary = ''; const len = bytes.byteLength; for (let i = 0; i < len; i++) { binary += String.fromCharCode(bytes[i]); } return btoa(binary); }
function decode(base64: string) { const binaryString = atob(base64); const len = binaryString.length; const bytes = new Uint8Array(len); for (let i = 0; i < len; i++) { bytes[i] = binaryString.charCodeAt(i); } return bytes; }
async function decodeAudioData(data: Uint8Array, ctx: AudioContext, sampleRate: number, numChannels: number): Promise<AudioBuffer> { const dataInt16 = new Int16Array(data.buffer); const frameCount = dataInt16.length / numChannels; const buffer = ctx.createBuffer(numChannels, frameCount, sampleRate); for (let channel = 0; channel < numChannels; channel++) { const channelData = buffer.getChannelData(channel); for (let i = 0; i < frameCount; i++) { channelData[i] = dataInt16[i * numChannels + channel] / 32768.0; } } return buffer;}
function createBlob(data: Float32Array): Blob { const l = data.length; const int16 = new Int16Array(l); for (let i = 0; i < l; i++) { int16[i] = data[i] * 32768; } return { data: encode(new Uint8Array(int16.buffer)), mimeType: 'audio/pcm;rate=16000' }; }

interface AIPanelProps {
    isOpen: boolean;
    onClose: () => void;
    activeTool: AITool;
    setActiveTool: (tool: AITool) => void;
    analysisContent: { task: string; result: string };
    setAnalysisContent: (content: { task: string; result: string }) => void;
    isLoading: boolean;
    // New Props for Task Details
    selectedTask?: { task: Task; phaseId: string } | null;
    onUpdateTaskTitle?: (phaseId: string, taskId: string, newText: string) => void;
    onUpdateTaskCompletion?: (phaseId: string, taskId: string, completed: boolean) => void;
    onAnalyzeTask?: (text: string, taskId?: string) => void;
    taskAnalysis?: string | null;
}

const AIPanel: React.FC<AIPanelProps> = ({ 
    isOpen, onClose, activeTool, setActiveTool, 
    analysisContent, setAnalysisContent, isLoading: isAnalysisLoading,
    selectedTask, onUpdateTaskTitle, onUpdateTaskCompletion, onAnalyzeTask, taskAnalysis
}) => {
    const [chatHistory, setChatHistory] = useState<ChatMessage[]>([]);
    const [chatInput, setChatInput] = useState('');
    const [isChatLoading, setIsChatLoading] = useState(false);
    const chatRef = useRef<Chat | null>(null);
    const chatBodyRef = useRef<HTMLDivElement>(null);
    const [useGrounding, setUseGrounding] = useState<'none' | 'search' | 'maps'>('none');
    const [location, setLocation] = useState<GeolocationPosition | null>(null);
    const [locationError, setLocationError] = useState<string | null>(null);
    const [timeInput, setTimeInput] = useState('4:13:44');
    const [timeResult, setTimeResult] = useState('');
    const [isTimeLoading, setIsTimeLoading] = useState(false);
    
    // Live Conversation State
    const [isLive, setIsLive] = useState(false);
    const [liveStatus, setLiveStatus] = useState('Idle');
    const [transcriptions, setTranscriptions] = useState<{user: string, model: string}[]>([]);
    const sessionPromiseRef = useRef<Promise<LiveSession> | null>(null);
    const streamRef = useRef<MediaStream | null>(null);
    const inputAudioContextRef = useRef<AudioContext | null>(null);
    const outputAudioContextRef = useRef<AudioContext | null>(null);
    const scriptProcessorRef = useRef<ScriptProcessorNode | null>(null);
    const sourcesRef = useRef<Set<AudioBufferSourceNode>>(new Set());
    const nextStartTimeRef = useRef(0);
    const currentInputTranscriptionRef = useRef('');
    const currentOutputTranscriptionRef = useRef('');

    // File Processing State
    const [file, setFile] = useState<File | null>(null);
    const [filePrompt, setFilePrompt] = useState('');
    const [isFileLoading, setIsFileLoading] = useState(false);
    const [fileResult, setFileResult] = useState('');
    const fileInputRef = useRef<HTMLInputElement>(null);
    
    // Task Details State
    const [editedTaskText, setEditedTaskText] = useState('');
    
    useEffect(() => {
        if (selectedTask) {
            setEditedTaskText(selectedTask.task.text);
        }
    }, [selectedTask]);

    const handleTaskTextSave = () => {
        if (selectedTask && onUpdateTaskTitle) {
            onUpdateTaskTitle(selectedTask.phaseId, selectedTask.task.id, editedTaskText);
        }
    };

    useEffect(() => {
        if (chatBodyRef.current) {
            chatBodyRef.current.scrollTop = chatBodyRef.current.scrollHeight;
        }
    }, [chatHistory]);

    useEffect(() => {
        chatRef.current = createChat();
        setChatHistory([{ role: 'model', parts: [{ text: "Hello! I'm LAGA AI. How can I assist you with your project today?" }] }]);
    }, []);

    useEffect(() => {
        if (useGrounding === 'maps' && !location && !locationError) {
            navigator.geolocation.getCurrentPosition(
                (position) => {
                    setLocation(position);
                    setLocationError(null);
                },
                (error) => {
                    console.error("Geolocation error:", error);
                    setLocationError("Could not get location. Please enable location services.");
                    setUseGrounding('none');
                }
            );
        }
    }, [useGrounding, location, locationError]);
    
    const handleSendMessage = async () => {
        if (!chatInput.trim() || !chatRef.current || isChatLoading) return;

        const userMessage: ChatMessage = { role: 'user', parts: [{ text: chatInput }] };
        setChatHistory(prev => [...prev, userMessage]);
        setChatInput('');
        setIsChatLoading(true);

        const { text, grounding } = await sendMessageToChat(chatRef.current, chatInput, useGrounding, location);
        
        const modelMessage: ChatMessage = { role: 'model', parts: [{ text }], grounding };
        setChatHistory(prev => [...prev, modelMessage]);
        setIsChatLoading(false);
    };

    const handleTimeConvert = async () => {
        if (!timeInput.trim()) return;
        setIsTimeLoading(true);
        const result = await convertTimeToMinutes(timeInput);
        setTimeResult(result);
        setIsTimeLoading(false);
    };

    const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files[0]) {
            setFile(e.target.files[0]);
            setFileResult('');
        }
    };
    
    const handleFileProcess = async () => {
        if (!file || !filePrompt) return;
        setIsFileLoading(true);
        setFileResult('');
        const result = await processFileWithGemini(file, filePrompt);
        setFileResult(result);
        setIsFileLoading(false);
    };
    
    const startLiveConversation = useCallback(async () => {
        if (isLive) return;
        setIsLive(true);
        setLiveStatus('Connecting...');
        setTranscriptions([]);
        
        try {
            const ai = new GoogleGenAI({ apiKey: process.env.API_KEY! });
            streamRef.current = await navigator.mediaDevices.getUserMedia({ audio: true });

            inputAudioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 16000 });
            outputAudioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 24000 });
            const outputNode = outputAudioContextRef.current.createGain();
            outputNode.connect(outputAudioContextRef.current.destination);

            let onMessageCallback = async (message: LiveServerMessage) => {
                const base64Audio = message.serverContent?.modelTurn?.parts[0]?.inlineData?.data;
                if (base64Audio && outputAudioContextRef.current) {
                    nextStartTimeRef.current = Math.max(nextStartTimeRef.current, outputAudioContextRef.current.currentTime);
                    const audioBuffer = await decodeAudioData(decode(base64Audio), outputAudioContextRef.current, 24000, 1);
                    const source = outputAudioContextRef.current.createBufferSource();
                    source.buffer = audioBuffer;
                    source.connect(outputNode);
                    source.addEventListener('ended', () => { sourcesRef.current.delete(source); });
                    source.start(nextStartTimeRef.current);
                    nextStartTimeRef.current += audioBuffer.duration;
                    sourcesRef.current.add(source);
                }

                if (message.serverContent?.inputTranscription) {
                    currentInputTranscriptionRef.current += message.serverContent.inputTranscription.text;
                }
                if (message.serverContent?.outputTranscription) {
                    currentOutputTranscriptionRef.current += message.serverContent.outputTranscription.text;
                }
                if (message.serverContent?.turnComplete) {
                    const fullInput = currentInputTranscriptionRef.current;
                    const fullOutput = currentOutputTranscriptionRef.current;
                    setTranscriptions(prev => [...prev, {user: fullInput, model: fullOutput}]);
                    currentInputTranscriptionRef.current = '';
                    currentOutputTranscriptionRef.current = '';
                }

                if (message.serverContent?.interrupted) {
                    for (const source of sourcesRef.current.values()) source.stop();
                    sourcesRef.current.clear();
                    nextStartTimeRef.current = 0;
                }
            };

            sessionPromiseRef.current = ai.live.connect({
                model: 'gemini-2.5-flash-native-audio-preview-09-2025',
                callbacks: {
                    onopen: () => {
                        setLiveStatus('Connected. Start speaking.');
                        if (!inputAudioContextRef.current || !streamRef.current) return;
                        const source = inputAudioContextRef.current.createMediaStreamSource(streamRef.current);
                        scriptProcessorRef.current = inputAudioContextRef.current.createScriptProcessor(4096, 1, 1);
                        scriptProcessorRef.current.onaudioprocess = (event) => {
                            const inputData = event.inputBuffer.getChannelData(0);
                            const pcmBlob = createBlob(inputData);
                            sessionPromiseRef.current?.then(session => session.sendRealtimeInput({ media: pcmBlob }));
                        };
                        source.connect(scriptProcessorRef.current);
                        scriptProcessorRef.current.connect(inputAudioContextRef.current.destination);
                    },
                    onmessage: onMessageCallback,
                    onerror: (e) => { console.error(e); setLiveStatus('Error!'); stopLiveConversation(); },
                    onclose: () => { setLiveStatus('Closed.'); stopLiveConversation(false); },
                },
                config: {
                    responseModalities: [Modality.AUDIO],
                    inputAudioTranscription: {},
                    outputAudioTranscription: {},
                }
            });
        } catch (error) {
            console.error("Failed to start live conversation:", error);
            setLiveStatus(`Error: ${(error as Error).message}`);
            setIsLive(false);
        }
    }, [isLive]);
    
    const stopLiveConversation = useCallback((shouldCloseSession = true) => {
        if (!isLive && !sessionPromiseRef.current) return;
        
        if (shouldCloseSession) {
             sessionPromiseRef.current?.then(session => session.close());
        }

        streamRef.current?.getTracks().forEach(track => track.stop());
        scriptProcessorRef.current?.disconnect();
        inputAudioContextRef.current?.close();
        outputAudioContextRef.current?.close();

        sessionPromiseRef.current = null;
        streamRef.current = null;
        scriptProcessorRef.current = null;
        inputAudioContextRef.current = null;
        outputAudioContextRef.current = null;
        
        sourcesRef.current.forEach(s => s.stop());
        sourcesRef.current.clear();
        nextStartTimeRef.current = 0;

        setIsLive(false);
        setLiveStatus('Idle');
    }, [isLive]);

    useEffect(() => {
        return () => {
            if (isLive) stopLiveConversation();
        }
    // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [isLive]);


    const renderContent = () => {
        switch (activeTool) {
            case AITool.Chat:
                return (
                    <div className="h-full flex flex-col">
                        <div ref={chatBodyRef} className="flex-1 overflow-y-auto p-4 space-y-4">
                            {chatHistory.map((msg, index) => (
                                <div key={index} className={`flex items-start gap-4 ${msg.role === 'user' ? 'justify-end' : ''}`}>
                                    {msg.role === 'model' && <BotIcon />}
                                    <div className={`max-w-md rounded-lg p-3 ${msg.role === 'user' ? 'bg-blue-600 text-white' : 'bg-gray-700'}`}>
                                        <p className="whitespace-pre-wrap">{msg.parts[0].text}</p>
                                        {msg.grounding && msg.grounding.length > 0 && (
                                            <div className="mt-2 border-t border-gray-600 pt-2">
                                                <h4 className="text-xs font-bold text-gray-400 mb-1">Sources:</h4>
                                                <ul className="space-y-1">
                                                    {msg.grounding.map((g, i) => (
                                                        <li key={i}><a href={g.uri} target="_blank" rel="noopener noreferrer" className="text-xs text-blue-400 hover:underline truncate block">{g.title}</a></li>
                                                    ))}
                                                </ul>
                                            </div>
                                        )}
                                    </div>
                                    {msg.role === 'user' && <UserIcon />}
                                </div>
                            ))}
                            {isChatLoading && (
                                <div className="flex items-start gap-4">
                                    <BotIcon />
                                    <div className="max-w-md rounded-lg p-3 bg-gray-700">
                                        <div className="flex items-center space-x-2">
                                            <div className="w-2 h-2 bg-blue-400 rounded-full animate-pulse"></div>
                                            <div className="w-2 h-2 bg-blue-400 rounded-full animate-pulse delay-75"></div>
                                            <div className="w-2 h-2 bg-blue-400 rounded-full animate-pulse delay-150"></div>
                                        </div>
                                    </div>
                                </div>
                            )}
                        </div>
                        <div className="p-4 border-t border-gray-700">
                            <div className="flex items-center space-x-2 mb-2">
                               <span className="text-sm text-gray-400">Grounding:</span>
                               <button onClick={() => setUseGrounding('none')} className={`px-2 py-1 text-xs rounded ${useGrounding === 'none' ? 'bg-blue-600' : 'bg-gray-600 hover:bg-gray-500'}`}>None</button>
                               <button onClick={() => setUseGrounding('search')} className={`px-2 py-1 text-xs rounded ${useGrounding === 'search' ? 'bg-blue-600' : 'bg-gray-600 hover:bg-gray-500'}`}>Search</button>
                               <button onClick={() => setUseGrounding('maps')} className={`px-2 py-1 text-xs rounded ${useGrounding === 'maps' ? 'bg-blue-600' : 'bg-gray-600 hover:bg-gray-500'}`}>Maps</button>
                            </div>
                            {locationError && <p className="text-xs text-red-400 mb-2">{locationError}</p>}
                            <div className="flex items-center space-x-2 bg-gray-900 rounded-lg p-1">
                                <button className="p-2 text-gray-400 hover:text-white" onClick={() => fileInputRef.current?.click()}>
                                    <PaperclipIcon />
                                </button>
                                <input type="file" ref={fileInputRef} onChange={handleFileUpload} className="hidden" />
                                <input
                                    type="text"
                                    value={chatInput}
                                    onChange={(e) => setChatInput(e.target.value)}
                                    onKeyPress={(e) => e.key === 'Enter' && handleSendMessage()}
                                    placeholder="Type your message..."
                                    className="flex-1 bg-transparent focus:outline-none p-2"
                                />
                                <button onClick={handleSendMessage} className="p-2 text-gray-400 hover:text-white bg-blue-600 rounded-md disabled:opacity-50" disabled={isChatLoading}>
                                    <SendIcon />
                                </button>
                            </div>
                             {file && <div className="text-xs text-gray-400 mt-2">Attached: {file.name}. Add a prompt and switch to the Analyze tab to process.</div>}
                        </div>
                    </div>
                );
            case AITool.Analyze:
                return (
                    <div className="p-6 space-y-4 overflow-y-auto h-full">
                        <div>
                            <h3 className="text-lg font-semibold text-blue-400 mb-2">Analyze Task</h3>
                            <div className="bg-gray-900 p-4 rounded-md border border-gray-700">
                                <p className="text-sm text-gray-400 mb-2">Task:</p>
                                <p className="font-mono text-gray-200">{analysisContent.task || "No task selected. Click a 🧠 or ⚡️ icon on a task."}</p>
                            </div>
                            <div className="mt-4">
                                <p className="text-sm text-gray-400 mb-2">Analysis:</p>
                                <div className="bg-gray-900 p-4 rounded-md border border-gray-700 min-h-[200px] whitespace-pre-wrap">
                                     {isAnalysisLoading ? <div className="text-gray-400">Analyzing...</div> : <p className="text-gray-300">{analysisContent.result}</p>}
                                </div>
                            </div>
                        </div>
                        <div className="border-t border-gray-700 pt-4">
                            <h3 className="text-lg font-semibold text-blue-400 mb-2">Analyze File</h3>
                            <div className="space-y-3">
                                <button className="w-full text-center p-2 border-2 border-dashed border-gray-600 rounded-lg hover:bg-gray-700" onClick={() => fileInputRef.current?.click()}>
                                    {file ? `Selected: ${file.name}` : "Select File (Image, Audio, Video)"}
                                </button>
                                <input type="file" ref={fileInputRef} onChange={handleFileUpload} className="hidden" />
                                <input type="text" value={filePrompt} onChange={(e) => setFilePrompt(e.target.value)} placeholder="Enter prompt for file..." className="w-full bg-gray-900 border border-gray-600 rounded-md p-2 focus:outline-none focus:ring-2 focus:ring-blue-500" />
                                <button onClick={handleFileProcess} disabled={!file || !filePrompt || isFileLoading} className="w-full bg-blue-600 text-white font-bold py-2 px-4 rounded-md hover:bg-blue-700 disabled:bg-gray-500">
                                    {isFileLoading ? "Processing..." : "Process File"}
                                </button>
                                {fileResult && (
                                     <div className="bg-gray-900 p-4 rounded-md border border-gray-700 min-h-[100px] whitespace-pre-wrap">
                                        <p className="text-gray-300">{fileResult}</p>
                                     </div>
                                )}
                            </div>
                        </div>
                    </div>
                );
            case AITool.TaskDetails:
                return (
                    <div className="p-6 space-y-6 overflow-y-auto h-full">
                        {!selectedTask ? (
                            <div className="flex flex-col items-center justify-center h-64 text-gray-400">
                                <p>Select a task from the graph to view details.</p>
                            </div>
                        ) : (
                            <>
                                <div>
                                    <div className="flex justify-between items-center mb-2">
                                        <h3 className="text-lg font-semibold text-blue-400">Task Details</h3>
                                        <div className="flex items-center space-x-2">
                                            <input 
                                                type="checkbox" 
                                                checked={selectedTask.task.completed} 
                                                onChange={(e) => onUpdateTaskCompletion?.(selectedTask.phaseId, selectedTask.task.id, e.target.checked)}
                                                className="w-5 h-5 rounded border-gray-500 text-blue-500 bg-gray-700 focus:ring-blue-600 cursor-pointer"
                                            />
                                            <span className="text-sm text-gray-400">{selectedTask.task.completed ? 'Completed' : 'Pending'}</span>
                                        </div>
                                    </div>
                                    <div className="space-y-2">
                                        <label className="text-sm text-gray-400 block">Description (Editable):</label>
                                        <textarea 
                                            value={editedTaskText}
                                            onChange={(e) => setEditedTaskText(e.target.value)}
                                            onBlur={handleTaskTextSave}
                                            className="w-full h-24 bg-gray-900 border border-gray-600 rounded-md p-3 text-gray-200 focus:outline-none focus:ring-2 focus:ring-blue-500"
                                        />
                                        <p className="text-xs text-gray-500 text-right">Changes saved automatically on blur.</p>
                                    </div>
                                </div>
                                
                                <div className="border-t border-gray-700 pt-6">
                                    <div className="flex justify-between items-center mb-4">
                                        <h3 className="text-lg font-semibold text-blue-400">AI Analysis</h3>
                                        <div className="flex space-x-2">
                                            <button 
                                                onClick={() => onAnalyzeTask?.(editedTaskText + ' quick', selectedTask.task.id)}
                                                className="px-3 py-1 bg-gray-700 hover:bg-gray-600 text-xs rounded border border-gray-600"
                                                disabled={isAnalysisLoading}
                                            >
                                                ⚡ Quick Plan
                                            </button>
                                            <button 
                                                onClick={() => onAnalyzeTask?.(editedTaskText, selectedTask.task.id)}
                                                className="px-3 py-1 bg-blue-600 hover:bg-blue-500 text-white text-xs rounded"
                                                disabled={isAnalysisLoading}
                                            >
                                                🧠 Deep Analysis
                                            </button>
                                        </div>
                                    </div>
                                    
                                    <div className="bg-gray-900 p-4 rounded-md border border-gray-700 min-h-[200px] whitespace-pre-wrap">
                                         {isAnalysisLoading ? (
                                             <div className="flex items-center justify-center h-full text-gray-400 animate-pulse">
                                                 Analyzing task...
                                             </div>
                                         ) : taskAnalysis ? (
                                             <p className="text-gray-300">{taskAnalysis}</p>
                                         ) : (
                                             <p className="text-gray-500 italic text-center py-8">
                                                 No analysis available for this task.<br/>
                                                 Click one of the buttons above to generate a plan.
                                             </p>
                                         )}
                                    </div>
                                </div>
                            </>
                        )}
                    </div>
                );
            case AITool.Live:
                 return (
                    <div className="p-6 h-full flex flex-col items-center justify-center space-y-4">
                        <h3 className="text-2xl font-bold text-blue-400">Live Conversation</h3>
                        <p className="text-gray-400 text-center">Speak with LAGA AI in real-time.</p>
                        <div className="flex items-center space-x-4">
                            <button onClick={isLive ? stopLiveConversation : startLiveConversation} className={`p-4 rounded-full transition-colors ${isLive ? 'bg-red-500 hover:bg-red-600' : 'bg-green-500 hover:bg-green-600'}`}>
                                <MicIcon isListening={isLive} />
                            </button>
                        </div>
                         <p className={`text-lg font-medium ${isLive ? 'text-green-400 animate-pulse' : 'text-gray-500'}`}>{liveStatus}</p>
                         <div className="w-full h-px bg-gray-700 my-4"></div>
                         <div className="w-full flex-1 overflow-y-auto bg-gray-900 p-4 rounded-lg border border-gray-700">
                            <h4 className="font-semibold text-gray-300 mb-2">Transcript</h4>
                            {transcriptions.length === 0 && <p className="text-gray-500 text-sm">Conversation will appear here...</p>}
                            <div className="space-y-4">
                                {transcriptions.map((t, i) => (
                                    <div key={i}>
                                        <p><strong className="text-green-400">You:</strong> <span className="text-gray-300">{t.user}</span></p>
                                        <p><strong className="text-blue-400">AI:</strong> <span className="text-gray-300">{t.model}</span></p>
                                    </div>
                                ))}
                            </div>
                         </div>
                    </div>
                );
            case AITool.TimeConverter:
                 return (
                    <div className="p-6 space-y-4">
                         <h3 className="text-lg font-semibold text-blue-400 mb-2">Time Duration Converter</h3>
                         <p className="text-sm text-gray-400">Convert time durations like '4:13:44' into total minutes using Gemini Pro.</p>
                        <input type="text" value={timeInput} onChange={(e) => setTimeInput(e.target.value)} placeholder="e.g., 4:13:44" className="w-full bg-gray-900 border border-gray-600 rounded-md p-2 focus:outline-none focus:ring-2 focus:ring-blue-500" />
                        <button onClick={handleTimeConvert} disabled={isTimeLoading} className="w-full bg-blue-600 text-white font-bold py-2 px-4 rounded-md hover:bg-blue-700 disabled:bg-gray-500">
                            {isTimeLoading ? "Converting..." : "Convert"}
                        </button>
                        {timeResult && (
                             <div className="bg-gray-900 p-4 rounded-md border border-gray-700 min-h-[100px] whitespace-pre-wrap">
                                <p className="text-gray-300">{timeResult}</p>
                             </div>
                        )}
                    </div>
                );
            default: return null;
        }
    }

    return (
        <div className={`fixed top-0 right-0 h-full w-full md:w-1/2 lg:w-1/3 bg-gray-800 shadow-2xl transform transition-transform duration-300 ease-in-out ${isOpen ? 'translate-x-0' : 'translate-x-full'} border-l-2 border-gray-700 flex flex-col`}>
            <div className="flex items-center justify-between p-4 border-b border-gray-700 bg-gray-800">
                <div className="flex space-x-1 overflow-x-auto no-scrollbar">
                    {Object.values(AITool).map(tool => (
                        <button
                            key={tool}
                            onClick={() => setActiveTool(tool)}
                            className={`px-3 py-1.5 text-sm font-medium rounded-md transition-colors whitespace-nowrap ${activeTool === tool ? 'bg-blue-600 text-white' : 'text-gray-300 hover:bg-gray-700'}`}
                        >
                            {tool}
                        </button>
                    ))}
                </div>
                <button onClick={onClose} className="p-2 rounded-full hover:bg-gray-700 ml-2">
                    <CloseIcon />
                </button>
            </div>
            <div className="flex-1 overflow-y-hidden">
                {renderContent()}
            </div>
        </div>
    );
};

export default AIPanel;