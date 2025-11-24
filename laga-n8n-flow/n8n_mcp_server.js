#!/usr/bin/env node

/**
 * TwistedStacks Legal AI - n8n MCP Server
 * Enables Claude Desktop to control n8n workflows via MCP protocol
 */

const http = require('http');
const https = require('https');

// Configuration
const N8N_URL = process.env.N8N_URL || 'http://localhost:5678';
const N8N_API_KEY = process.env.N8N_API_KEY;
const WEBHOOK_URL = process.env.WEBHOOK_URL || `${N8N_URL}/webhook/legal-ai-gateway`;

// MCP Server Implementation
class N8NMCPServer {
  constructor() {
    this.tools = [
      {
        name: 'start_legal_workflow',
        description: 'Start TwistedStacks Legal AI workflow for processing audio files',
        inputSchema: {
          type: 'object',
          properties: {
            audio_path: {
              type: 'string',
              description: 'Path to the audio file to process'
            },
            case_type: {
              type: 'string',
              description: 'Type of legal case (custody_dispute, criminal, civil, etc.)',
              enum: ['custody_dispute', 'criminal', 'civil', 'consultation']
            },
            client_name: {
              type: 'string',
              description: 'Name of the client'
            },
            processing_tier: {
              type: 'string',
              description: 'Processing tier: fast-track (15min), standard (20min), or premium (60min)',
              enum: ['fast-track', 'standard', 'premium'],
              default: 'standard'
            },
            priority: {
              type: 'string',
              description: 'Priority level',
              enum: ['low', 'normal', 'high', 'urgent'],
              default: 'normal'
            }
          },
          required: ['audio_path', 'client_name']
        }
      },
      {
        name: 'check_workflow_status',
        description: 'Check the status of a running workflow execution',
        inputSchema: {
          type: 'object',
          properties: {
            execution_id: {
              type: 'string',
              description: 'The execution ID returned from start_legal_workflow'
            }
          },
          required: ['execution_id']
        }
      },
      {
        name: 'list_recent_executions',
        description: 'List recent workflow executions',
        inputSchema: {
          type: 'object',
          properties: {
            limit: {
              type: 'number',
              description: 'Number of executions to return',
              default: 10
            }
          }
        }
      },
      {
        name: 'get_execution_results',
        description: 'Get the complete results from a finished workflow execution',
        inputSchema: {
          type: 'object',
          properties: {
            execution_id: {
              type: 'string',
              description: 'The execution ID'
            }
          },
          required: ['execution_id']
        }
      }
    ];
  }

  async handleRequest(toolName, args) {
    switch (toolName) {
      case 'start_legal_workflow':
        return await this.startLegalWorkflow(args);
      case 'check_workflow_status':
        return await this.checkWorkflowStatus(args.execution_id);
      case 'list_recent_executions':
        return await this.listRecentExecutions(args.limit || 10);
      case 'get_execution_results':
        return await this.getExecutionResults(args.execution_id);
      default:
        throw new Error(`Unknown tool: ${toolName}`);
    }
  }

  async startLegalWorkflow(params) {
    const payload = {
      audio_path: params.audio_path,
      case_type: params.case_type || 'custody_dispute',
      client_name: params.client_name,
      processing_tier: params.processing_tier || 'standard',
      priority: params.priority || 'normal',
      language: 'sv',
      timestamp: new Date().toISOString()
    };

    try {
      const response = await this.makeRequest('POST', WEBHOOK_URL, payload);
      
      return {
        success: true,
        message: 'Legal workflow started successfully',
        case_id: response.case_id,
        execution_id: response.execution_id,
        estimated_time: this.getEstimatedTime(params.processing_tier),
        webhook_url: WEBHOOK_URL,
        payload: payload
      };
    } catch (error) {
      return {
        success: false,
        error: error.message,
        details: 'Failed to start workflow. Check n8n server status.'
      };
    }
  }

  async checkWorkflowStatus(executionId) {
    try {
      const url = `${N8N_URL}/api/v1/executions/${executionId}`;
      const response = await this.makeRequest('GET', url, null, true);
      
      return {
        success: true,
        execution_id: executionId,
        status: response.status,
        started_at: response.startedAt,
        stopped_at: response.stoppedAt,
        duration: response.stoppedAt 
          ? new Date(response.stoppedAt) - new Date(response.startedAt)
          : null,
        mode: response.mode
      };
    } catch (error) {
      return {
        success: false,
        error: error.message
      };
    }
  }

  async listRecentExecutions(limit = 10) {
    try {
      const url = `${N8N_URL}/api/v1/executions?limit=${limit}`;
      const response = await this.makeRequest('GET', url, null, true);
      
      const executions = response.data.map(exec => ({
        id: exec.id,
        status: exec.status,
        workflow_name: exec.workflowData?.name || 'Unknown',
        started_at: exec.startedAt,
        stopped_at: exec.stoppedAt,
        duration: exec.stoppedAt 
          ? Math.round((new Date(exec.stoppedAt) - new Date(exec.startedAt)) / 1000)
          : null
      }));

      return {
        success: true,
        count: executions.length,
        executions: executions
      };
    } catch (error) {
      return {
        success: false,
        error: error.message
      };
    }
  }

  async getExecutionResults(executionId) {
    try {
      const url = `${N8N_URL}/api/v1/executions/${executionId}`;
      const response = await this.makeRequest('GET', url, null, true);
      
      // Extract key results from the execution
      const results = {
        case_id: null,
        transcript: null,
        classification: null,
        entities: [],
        confidence: null,
        tasklist_path: null
      };

      // Parse through execution data to extract results
      if (response.data && response.data.resultData) {
        const nodes = response.data.resultData.runData;
        
        // Extract from final nodes
        for (const [nodeName, nodeData] of Object.entries(nodes)) {
          if (nodeData && nodeData[0] && nodeData[0].data) {
            const mainData = nodeData[0].data.main[0];
            if (mainData && mainData[0] && mainData[0].json) {
              const json = mainData[0].json;
              
              if (json.case_id) results.case_id = json.case_id;
              if (json.consensus_transcript) results.transcript = json.consensus_transcript;
              if (json.classification) results.classification = json.classification;
              if (json.entities) results.entities = json.entities;
              if (json.consensus_confidence) results.confidence = json.consensus_confidence;
              if (json.tasklist_path) results.tasklist_path = json.tasklist_path;
            }
          }
        }
      }

      return {
        success: true,
        execution_id: executionId,
        status: response.status,
        results: results,
        full_data_available: response.data ? true : false
      };
    } catch (error) {
      return {
        success: false,
        error: error.message
      };
    }
  }

  getEstimatedTime(tier) {
    const times = {
      'fast-track': '5-8 minutes',
      'standard': '10-20 minutes',
      'premium': '30-60 minutes'
    };
    return times[tier] || times.standard;
  }

  async makeRequest(method, url, data = null, useApiKey = false) {
    return new Promise((resolve, reject) => {
      const parsedUrl = new URL(url);
      const options = {
        hostname: parsedUrl.hostname,
        port: parsedUrl.port || (parsedUrl.protocol === 'https:' ? 443 : 80),
        path: parsedUrl.pathname + parsedUrl.search,
        method: method,
        headers: {
          'Content-Type': 'application/json'
        }
      };

      if (useApiKey && N8N_API_KEY) {
        options.headers['X-N8N-API-KEY'] = N8N_API_KEY;
      }

      const client = parsedUrl.protocol === 'https:' ? https : http;
      
      const req = client.request(options, (res) => {
        let body = '';
        
        res.on('data', (chunk) => {
          body += chunk;
        });
        
        res.on('end', () => {
          try {
            const response = JSON.parse(body);
            resolve(response);
          } catch (e) {
            resolve({ raw: body });
          }
        });
      });

      req.on('error', (error) => {
        reject(error);
      });

      if (data) {
        req.write(JSON.stringify(data));
      }

      req.end();
    });
  }

  // MCP Protocol Handler
  async handleMCPRequest(request) {
    const { method, params } = request;

    switch (method) {
      case 'tools/list':
        return { tools: this.tools };

      case 'tools/call':
        const { name, arguments: args } = params;
        const result = await this.handleRequest(name, args);
        return {
          content: [{
            type: 'text',
            text: JSON.stringify(result, null, 2)
          }]
        };

      default:
        throw new Error(`Unknown method: ${method}`);
    }
  }
}

// Start MCP Server
const server = new N8NMCPServer();

// Read from stdin and write to stdout (MCP protocol)
process.stdin.setEncoding('utf8');

let buffer = '';
process.stdin.on('data', async (chunk) => {
  buffer += chunk;
  
  // Process complete messages (separated by newlines)
  const lines = buffer.split('\n');
  buffer = lines.pop(); // Keep incomplete line in buffer

  for (const line of lines) {
    if (line.trim()) {
      try {
        const request = JSON.parse(line);
        const response = await server.handleMCPRequest(request);
        
        process.stdout.write(JSON.stringify({
          jsonrpc: '2.0',
          id: request.id,
          result: response
        }) + '\n');
      } catch (error) {
        process.stdout.write(JSON.stringify({
          jsonrpc: '2.0',
          id: request.id,
          error: {
            code: -32603,
            message: error.message
          }
        }) + '\n');
      }
    }
  }
});

process.stdin.on('end', () => {
  process.exit(0);
});

// Handle errors
process.on('uncaughtException', (error) => {
  console.error('Uncaught exception:', error);
  process.exit(1);
});

console.error('TwistedStacks n8n MCP Server started successfully');
