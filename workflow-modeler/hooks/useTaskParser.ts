
import React from 'react';
import { taskData } from '../data/taskData';
import { Phase, Task } from '../taskboardTypes';

// Function to recursively calculate completion for a task and its children
const calculateCompletion = (tasks: Task[]): { completed: number; total: number } => {
  let completedCount = 0;
  let totalCount = tasks.length;

  tasks.forEach(task => {
    if (task.children.length > 0) {
      const childCounts = calculateCompletion(task.children);
      completedCount += childCounts.completed;
      totalCount += childCounts.total - task.children.length; // Avoid double counting
      if (childCounts.completed === childCounts.total) {
        task.completed = true;
      }
    }
    if (task.completed) {
      completedCount++;
    }
  });

  return { completed: completedCount, total: totalCount };
};

// Function to recursively update a task's completion status
const updateTaskInTree = (tasks: Task[], taskId: string, completed: boolean): Task[] => {
    return tasks.map(task => {
        if (task.id === taskId) {
            // Also update all children
            const updateChildren = (children: Task[], newStatus: boolean): Task[] => {
                return children.map(child => ({
                    ...child,
                    completed: newStatus,
                    children: updateChildren(child.children, newStatus)
                }));
            };
            return { ...task, completed, children: updateChildren(task.children, completed) };
        }
        return { ...task, children: updateTaskInTree(task.children, taskId, completed) };
    });
};


export const useTaskParser = () => {
  const [phases, setPhases] = React.useState<Phase[]>([]);

  React.useEffect(() => {
    const parseData = () => {
      const lines = taskData.split('\n');
      const newPhases: Phase[] = [];
      let currentPhase: Phase | null = null;
      let parentStack: Task[] = [];

      lines.forEach((line, index) => {
        const h2Match = line.match(/^## (.*)/);
        if (h2Match) {
          if (currentPhase) {
            newPhases.push(currentPhase);
          }
          currentPhase = { id: `phase-${index}`, title: h2Match[1].trim(), tasks: [], progress: 0 };
          parentStack = [];
          return;
        }

        if (!currentPhase) return;

        let match;
        let text;
        let level = 0;
        let isTask = false;

        const h3Match = line.match(/^### (.*)/);
        if (h3Match) {
            text = h3Match[1].trim();
            level = -1; // Special level for category headers
            isTask = true;
        } else {
            const taskMatch = line.match(/^(\s*)- \[( |x)\] (.*)/);
            if (taskMatch) {
                const indent = taskMatch[1].length;
                level = Math.floor(indent / 2);
                text = taskMatch[3].trim();
                isTask = true;
            }
        }

        if (isTask && text) {
          const completed = line.includes('[x]');
          const task: Task = { id: `task-${index}`, text, completed, level, children: [] };

          while (parentStack.length > 0 && parentStack[parentStack.length - 1].level >= level) {
            parentStack.pop();
          }

          if (parentStack.length > 0) {
            parentStack[parentStack.length - 1].children.push(task);
          } else {
            currentPhase.tasks.push(task);
          }
          parentStack.push(task);
        }
      });

      if (currentPhase) {
        newPhases.push(currentPhase);
      }

      const updatedPhases = newPhases.map(phase => {
        if (phase.tasks.length === 0) return { ...phase, progress: 0 };
        const { completed, total } = calculateCompletion(phase.tasks);
        const progress = total > 0 ? Math.round((completed / total) * 100) : 0;
        return { ...phase, progress };
      });

      setPhases(updatedPhases);
    };

    parseData();
  }, []);

  const updateTaskCompletion = React.useCallback((phaseId: string, taskId: string, completed: boolean) => {
    setPhases(prevPhases =>
      prevPhases.map(phase => {
        if (phase.id === phaseId) {
          const newTasks = updateTaskInTree(phase.tasks, taskId, completed);
          const { completed: newCompleted, total } = calculateCompletion(newTasks);
          const progress = total > 0 ? Math.round((newCompleted / total) * 100) : 0;
          return { ...phase, tasks: newTasks, progress };
        }
        return phase;
      })
    );
  }, []);

  const updateTaskTitle = React.useCallback((phaseId: string, taskId: string, newText: string) => {
    setPhases(prevPhases =>
      prevPhases.map(phase => {
        if (phase.id === phaseId) {
            const updateTextInTree = (tasks: Task[]): Task[] => {
                return tasks.map(task => {
                    if (task.id === taskId) {
                        return { ...task, text: newText };
                    }
                    return { ...task, children: updateTextInTree(task.children) };
                });
            };
            return { ...phase, tasks: updateTextInTree(phase.tasks) };
        }
        return phase;
      })
    );
  }, []);

  return { phases, updateTaskCompletion, updateTaskTitle };
};
