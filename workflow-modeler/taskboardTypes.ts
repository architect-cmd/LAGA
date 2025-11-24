
export interface Task {
  id: string;
  text: string;
  completed: boolean;
  level: number;
  children: Task[];
  // Optional properties for graph layout
  x?: number;
  y?: number;
  width?: number;
  height?: number;
}

export interface Phase {
  id: string;
  title: string;
  tasks: Task[];
  progress: number;
}

export interface ChatMessage {
  role: 'user' | 'model';
  parts: { text: string }[];
  grounding?: { title: string; uri: string }[];
}

export enum AITool {
  Chat = 'Chat',
  Analyze = 'Analyze',
  Live = 'Live',
  TimeConverter = 'Time Converter',
  TaskDetails = 'Task Details'
}
