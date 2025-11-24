import { NodeType, WorkflowEdge, WorkflowNode } from './types';

// --- Fiktiv Biblioteksimplementation (baserat på förslag) ---
// I en verklig miljö, installera med `npm i -D @makafeli/n8n-workflow-builder`
// och importera sedan relevanta delar.

type INode = any;
interface IConnection { [key: string]: { [key: string]: { node: string; type: string; }[] } };

class N8nWorkflowBuilder {
    private config: any;

    constructor(config: any) {
        this.config = config;
    }

    // FIX: Added 'meta' and 'tags' to the type definition to match the object being passed.
    createWorkflow(workflowData: { name: string; nodes: INode[]; connections: IConnection; settings: any; meta: any; tags: any[] }) {
        console.log(`Creating workflow: ${workflowData.name}`);
        return workflowData;
    }

    async deploy(workflow: any, target: 'dev' | 'prod'): Promise<{id: string, name: string, url: string}> {
        const instanceConfig = this.config.instances[target];
        if (!instanceConfig) {
            throw new Error(`Deployment target '${target}' not configured.`);
        }

        console.log(`Deploying '${workflow.name}' to ${instanceConfig.url}`);

        if (!instanceConfig.apiKey || instanceConfig.apiKey.includes('missing')) {
          throw new Error(`API key for '${target}' instance is missing or invalid.`);
        }

        // Simulerar ett nätverksanrop till n8n API
        return new Promise(resolve => {
            setTimeout(() => {
                const workflowId = `wf_${Date.now()}`;
                resolve({
                    id: workflowId,
                    name: workflow.name,
                    url: `${instanceConfig.url}/workflow/${workflowId}`
                });
            }, 500); // Simulerar nätverkslatens
        });
    }
}

// --- Applikationsspecifik konfiguration och logik ---

const builderConfig = {
  instances: {
    dev:  { url: 'http://localhost:5678', apiKey: process.env.N8N_API_KEY ?? 'n8n-dev-api-key-missing' },
    prod: { url: 'https://n8n.your-company.com', apiKey: process.env.N8N_PROD_API_KEY ?? 'n8n-prod-api-key-missing' },
  },
};

const builder = new N8nWorkflowBuilder(builderConfig);

const NODE_TYPE_MAP: { [key: string]: { type: string, typeVersion: number, parameters: any } } = {
    'A': { type: 'Webhook', typeVersion: 2, parameters: { httpMethod: 'POST', path: '={{ $execution.id }}', responseMode: 'onReceived', binaryData: true, options: {} } },
    'B': { type: 'n8n-nodes-ffmpeg.Ffmpeg', typeVersion: 1.2, parameters: { binaryData: true, options: "-vn -acodec pcm_s16le -ar 16000 -ac 1 -af 'loudnorm,afftdn'", outputFileName: "output.wav", additionalOptions: { loglevel: 'error' } } },
    'C': { type: 'IF', typeVersion: 2, parameters: { conditions: { type: 'AND', conditions: [{ _type: 'boolean', value: '={{ $json.snr > 15 }}' }] } } },
    'D': { type: 'ExecuteCommand', typeVersion: 2, parameters: { command: "whisper {{ $binary.data.fileName }} --model large-v3 --language sv --word_timestamps True --output_format json -o /data/transcription.json" } },
    'E': { type: 'IF', typeVersion: 2, parameters: { conditions: { type: 'AND', conditions: [{ _type: 'boolean', value: '={{ $json.avg_logprob > -0.5 }}' }] } } },
    'NER': { type: 'ExecuteCommand', typeVersion: 2, parameters: { command: "python /data/ner_spacy.py --input_file={{ $node['Konsensus-Agent'].json.fileName }}" } },
    'D1': { type: 'ExecuteCommand', typeVersion: 2, parameters: { command: "python /data/diarize.py --input={{ $binary.data.fileName }} --transcript=/data/transcription.json" } },
    'CD1': { type: 'ExecuteCommand', typeVersion: 2, parameters: { command: "python /data/contradiction_detection.py --input={{ $node['Speaker Diarization'].json.fileName }}" } },
    'VLD1': { type: 'ExecuteCommand', typeVersion: 2, parameters: { command: "python /data/vocal_lie_detection.py --input={{ $binary.data.fileName }}" } },
    'ETA1': { type: 'ExecuteCommand', typeVersion: 2, parameters: { command: "python /data/emotion_analysis.py --input={{ $binary.data.fileName }}" } },
    'F': { type: 'n8n-nodes-chromadb.ChromaDb', typeVersion: 1.1, parameters: { operation: 'query', collection: 'swedish_laws', queryTexts: '={{ $json.question }}', additionalOptions: { include: ['documents', 'distances'] } } },
    'G': { type: 'GoogleGemini', typeVersion: 2, parameters: { model: 'gemini-flash-latest', prompt: '={{ $json.question }}', mode: 'generateContent', tools: [{ googleSearch: {} }] } },
    'H': { type: 'GoogleGemini', typeVersion: 2, parameters: { model: 'gemini-3-pro-preview', prompt: '={{ $json.full_context }}', mode: 'generateContent', additionalOptions: { temperature: 0.5 } } },
    'I': { type: 'IF', typeVersion: 2, parameters: { conditions: { type: 'AND', conditions: [{ _type: 'number', value1: '={{ $json.confidence_score }}', operation: 'largerEqual', value2: 0.85 }] } } },
    'J': { type: 'GoogleGemini', typeVersion: 2, parameters: { model: 'gemini-flash-latest', prompt: '={{ $json.synthesis }}', mode: 'generateContent', outputOptions: { responseMimeType: 'application/json', responseSchema: '={{...}}' } } },
    'K': { type: 'Code', typeVersion: 2, parameters: { mode: 'runOnceForAllItems', js: "const data = { transcript: $node['Speaker Diarization'].json, ... };\nreturn { markdown: '...' };" } },
    'L': { type: 'GoogleGemini', typeVersion: 2, parameters: { model: 'gemini-3-pro-preview', prompt: '={{ $node["TASKLIST.md"].json.markdown }}', mode: 'generateContent' } },
    'M': { type: 'n8n-nodes-jira-software-cloud.JiraSoftwareCloud', typeVersion: 1.3, parameters: { resource: 'issue', operation: 'create', project: 'TECH', issueType: 'Task', summary: 'Review AI Optimization Suggestions', description: '={{ $node["Architect-Agent (1-2M ctx)"].json.suggestions }}', additionalFields: { priority: 'High' } } },
    'N': { type: 'IF', typeVersion: 2, parameters: { conditions: { type: 'AND', conditions: [{ _type: 'string', value1: '={{ $json.body.decision }}', operation: 'notEqual', value2: 'changes_needed' }] } } },
    'O': { type: 'Email', typeVersion: 3.1, parameters: { to: 'jurist@example.com', subject: 'Case ready for review: {{ $execution.id }}', text: 'Please review at: ...', options: { html: true } } },
    'P': { type: 'IF', typeVersion: 2, parameters: { conditions: { type: 'AND', conditions: [{ _type: 'AND', conditions: [{ _type: 'string', value1: '={{ $json.body.decision }}', operation: 'equal', value2: 'approved' }] }] } } },
    'Q': { type: 'GoogleGemini', typeVersion: 2, parameters: { model: 'gemini-3-pro-preview', prompt: 'Generate a React component with this data: {{ $node["Eval-Agent"].json }}', mode: 'generateContent', additionalOptions: { temperature: 0.2 } } },
    'R': { type: 'ExecuteCommand', typeVersion: 2, parameters: { command: "cd /data/frontend_app && git pull && npm install && npm run build" } },
    'S': { type: 'n8n-nodes-aws-s3.AwsS3', typeVersion: 1.5, parameters: { resource: 'file', operation: 'upload', bucketName: 'my-saas-bucket', sourcePath: '/data/frontend_app/dist/', additionalFields: { acl: 'public-read' } } }
};

/**
 * Konverterar appens interna noder och kanter till ett format som n8n förstår.
 */
function createN8nWorkflowPayload(nodes: WorkflowNode[], edges: WorkflowEdge[]) {
    const n8nNodes: INode[] = nodes.map(node => {
        const config = NODE_TYPE_MAP[node.id] || {
            type: 'StickyNote',
            typeVersion: 1,
            parameters: { text: `Label: ${node.label}\n\nDescription: ${node.description}` }
        };
        return {
            parameters: config.parameters,
            id: node.id,
            name: node.label,
            type: config.type,
            typeVersion: config.typeVersion,
            position: [node.position.x, node.position.y],
            credentials: {},
        };
    });

    // Använder den renare mappningslogiken för kopplingar
    const n8nConnections: IConnection = {};
    edges.forEach(edge => {
        if (!n8nConnections[edge.source]) {
            n8nConnections[edge.source] = {};
        }

        const sourceNode = nodes.find(n => n.id === edge.source);
        // I n8n, för IF-noder, är output_0 'true' (success) och output_1 är 'false' (fail)
        const outputIndex = edge.type === 'fail' ? 1 : 0;
        const outputName = sourceNode?.type === NodeType.Decision ? `output_${outputIndex}` : 'main';

        if (!n8nConnections[edge.source][outputName]) {
            n8nConnections[edge.source][outputName] = [];
        }

        n8nConnections[edge.source][outputName].push({
            node: edge.target,
            type: 'main'
        });
    });

    return { nodes: n8nNodes, connections: n8nConnections };
}

/**
 * Huvudfunktion för att bygga och deploya arbetsflödet.
 */
export async function deployWorkflow(
  nodes: WorkflowNode[],
  edges: WorkflowEdge[],
  target: 'dev' | 'prod' = 'dev'
) {
  const { nodes: n8nNodes, connections } = createN8nWorkflowPayload(nodes, edges);

  const workflow = builder.createWorkflow({
    name: `LegalAI-${new Date().toISOString()}`,
    nodes: n8nNodes,
    connections,
    settings: { timezone: 'Europe/Stockholm', executionOrder: 'v1' },
    meta: {
      templateCreds: [],
      instanceId: `local_${Date.now()}`
    },
    tags: []
  });

  // Deploya till den specificerade n8n-instansen
  const deployed = await builder.deploy(workflow, target);
  return deployed;
}

/**
 * Dummy function for status check as requested in the execution commands.
 */
export function createMcpTools() {
    return {
        status: "OK",
        info: "MCP tool generation logic is present.",
        availableNodeTypes: Object.keys(NODE_TYPE_MAP),
    };
}