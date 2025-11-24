import { GeminiAgentConfig, Type } from './types';

export const GEMINI_AGENT_CONFIGS: GeminiAgentConfig[] = [
    {
        id: 'J',
        name: "Eval-Agent (Slutgiltig Bedömning)",
        description: "Denna agent utför den slutgiltiga klassificeringen baserat på all insamlad data. Den använder ett strikt JSON-schema för att garantera en tillförlitlig och maskinläsbar output.",
        systemPrompt: "You are a senior legal analyst AI. Based *only* on the provided context summary, your task is to make a final, structured evaluation according to Swedish law. You must respond *only* with a valid JSON object that conforms to the provided schema. Do not add any explanatory text, comments, or markdown formatting before or after the JSON object.",
        responseSchema: {
            type: Type.OBJECT,
            properties: {
                crime_classification: { 
                    type: Type.STRING,
                    description: "The official legal classification of the suspected crime, e.g., 'Dataintrång'."
                },
                severity_score: { 
                    type: Type.INTEGER, 
                    description: "An estimated severity score on a scale from 1 (minor) to 9 (very severe)."
                },
                sfs_references: { 
                    type: Type.ARRAY, 
                    items: { 
                        type: Type.STRING,
                        description: "A specific SFS number, e.g., '1962:700 4 kap. 9 c §'."
                    },
                    description: "A list of relevant Swedish Code of Statutes (SFS) references."
                },
                summary_of_evidence: {
                    type: Type.STRING,
                    description: "A brief, neutral summary of the key evidence that supports the classification."
                }
            },
            required: ["crime_classification", "severity_score", "sfs_references", "summary_of_evidence"]
        },
        tools: ["JSON Output"]
    },
    {
        id: 'L',
        name: "Architect-Agent (Meta-Analys)",
        description: "Denna meta-agent analyserar hela exekveringsloggen (`TASKLIST.md`) för att hitta optimeringsmöjligheter i själva arbetsflödet. Den använder ett stort kontextfönster för att få en helhetsbild.",
        systemPrompt: "You are a world-class AI System Architect specializing in optimizing complex, multi-agent workflows. Your task is to analyze the following comprehensive execution log (`TASKLIST.md`). Your goal is to identify the top 3 most impactful opportunities for optimization across three categories: Performance (latency), Cost (compute/API calls), and Accuracy (robustness/error reduction). For each suggestion, you must provide a clear rationale and a concrete, actionable implementation step. Respond *only* with a valid JSON object conforming to the provided schema. Do not add any explanatory text.",
        responseSchema: {
            type: Type.OBJECT,
            properties: {
                optimization_suggestions: {
                    type: Type.ARRAY,
                    items: {
                        type: Type.OBJECT,
                        properties: {
                            category: {
                                type: Type.STRING,
                                description: "The category of optimization: 'Performance', 'Cost', or 'Accuracy'."
                            },
                            affected_node_id: {
                                type: Type.STRING,
                                description: "The ID of the workflow node that the suggestion primarily affects, e.g., 'D' or 'H'."
                            },
                            rationale: {
                                type: Type.STRING,
                                description: "A detailed explanation of why this optimization is necessary and what problem it solves."
                            },
                            actionable_step: {
                                type: Type.STRING,
                                description: "A concrete, specific step that a developer can take to implement the suggestion."
                            }
                        },
                        required: ["category", "affected_node_id", "rationale", "actionable_step"]
                    }
                }
            },
            required: ["optimization_suggestions"]
        },
        tools: ["JSON Output", "Large Context Window"]
    }
];
