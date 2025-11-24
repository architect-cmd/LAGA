# Guide for AI Builders on Using n8n-workflow-builder

This guide provides a comprehensive overview of the n8n-workflow-builder, an AI assistant integration for the n8n workflow automation platform. This tool allows AI builders to connect AI assistants like Claude Desktop and ChatGPT directly to their n8n instances, enabling seamless workflow management, creation, and execution through natural language commands.

## 1. Introduction

The n8n-workflow-builder is a Model Context Protocol (MCP) server that acts as a bridge between your AI assistant and your n8n instance. It empowers you to manage your n8n workflows using natural language, automating tasks that would otherwise require manual intervention in the n8n web interface.

### Key Features

*   **Complete Workflow Management**: Perform full CRUD (Create, Read, Update, Delete) operations on your n8n workflows.
*   **AI-First Design**: The tool is specifically built for integration with AI assistants.
*   **Zero Configuration**: Works out of the box with NPX, requiring minimal setup.
*   **Secure**: Uses n8n's official API with proper authentication, ensuring your data remains secure.
*   **Modern Architecture**: Built with TypeScript and the latest MCP SDK, ensuring high performance and reliability.

## 2. Prerequisites

Before you can start using the n8n-workflow-builder, you need to have the following:

*   Node.js v18.0.0 or higher.
*   An n8n instance (either self-hosted or on the cloud).
*   An n8n API key with the necessary permissions.

## 3. Installation

There are three ways to install and run the n8n-workflow-builder.

### Method 1: Smithery.ai (Hosted - Recommended)

The easiest way to get started is by using the hosted version on Smithery.ai. This method requires no local installation and provides automatic updates and a tool playground.

1.  Visit smithery.ai.
2.  Search for "n8n-workflow-builder".
3.  Configure it with your n8n host and API key.
4.  Access it from any MCP-compatible AI assistant.

### Method 2: NPX (Local)

You can run the n8n-workflow-builder locally using NPX, which is a package runner for npm.

```bash
npx @makafeli/n8n-workflow-builder
```

### Method 3: Manual Installation

For development or customization, you can clone the repository and run it locally.

```bash
# Clone the repository
git clone https://github.com/makafeli/n8n-workflow-builder.git
cd n8n-workflow-builder

# Install dependencies
npm install

# Build the project
npm run build

# Start the server
npm start
```

## 4. Configuration

The n8n-workflow-builder is configured using environment variables. You need to set the following two variables to connect to your n8n instance.

*   `N8N_HOST`: The URL of your n8n instance (e.g., `http://localhost:5678` or `https://your-n8n.com/api/v1`).
*   `N8N_API_KEY`: Your n8n API key.

To get your n8n API key, go to **Settings -> API Keys** in your n8n instance and create a new key.

You can set the environment variables in your terminal before running the server:

```bash
export N8N_HOST="http://localhost:5678"
export N8N_API_KEY="your-api-key-here"
npx @makafeli/n8n-workflow-builder
```

## 5. MCP Client Setup

You need to configure your AI assistant to use the n8n-workflow-builder MCP server. Here's how you can do it for some popular clients:

### Claude Desktop

Add the following configuration to your `claude_desktop_config.json` file:

```json
{
  "mcpServers": {
    "n8n-workflow-builder": {
      "command": "npx",
      "args": ["@makafeli/n8n-workflow-builder"],
      "env": {
        "N8N_HOST": "http://localhost:5678",
        "N8N_API_KEY": "your-api-key-here"
      }
    }
  }
}
```

### Cline (VS Code Extension)

Add the following to your Cline MCP settings:

```json
{
  "mcpServers": {
    "n8n-workflow-builder": {
      "command": "npx",
      "args": ["@makafeli/n8n-workflow-builder"],
      "env": {
        "N8N_HOST": "http://localhost:5678",
        "N8N_API_KEY": "your-api-key-here"
      }
    }
  }
}
```

## 6. Available Tools

The MCP server provides 15 tools for managing your n8n workflows and executions.

### Core Workflow Operations

| Tool | Description | Parameters |
| :--- | :--- | :--- |
| `list_workflows` | List all workflows from your n8n instance. | None |
| `get_workflow` | Retrieve detailed information about a specific workflow. | `id`: Workflow ID (string) |
| `create_workflow` | Create a new workflow with nodes and connections. | `workflow`: Workflow object |
| `execute_workflow` | Manually execute a workflow. | `id`: Workflow ID (string) |

### Workflow Lifecycle Management

| Tool | Description | Parameters |
| :--- | :--- | :--- |
| `update_workflow` | Update an existing workflow's configuration. | `id`: Workflow ID, `workflow`: Updated workflow object |
| `activate_workflow` | Activate a workflow to enable automatic execution. | `id`: Workflow ID (string) |
| `deactivate_workflow` | Deactivate a workflow to stop automatic execution. | `id`: Workflow ID (string) |
| `delete_workflow` | Permanently delete a workflow. | `id`: Workflow ID (string) |

### Advanced Operations

| Tool | Description | Parameters |
| :--- | :--- | :--- |
| `create_workflow_and_activate` | Create a new workflow and immediately activate it. | `workflow`: Workflow object |

### Execution Management

| Tool | Description | Parameters |
| :--- | :--- | :--- |
| `list_executions` | List workflow executions with filtering and pagination. | `includeData`, `status`, `workflowId`, `projectId`, `limit`, `cursor` |
| `get_execution` | Get detailed information about a specific execution. | `id`: Execution ID, `includeData`: Include detailed data |
| `delete_execution` | Delete a workflow execution record. | `id`: Execution ID |

### Tag Management

| Tool | Description | Parameters |
| :--- | :--- | :--- |
| `list_tags` | List all workflow tags with pagination. | `limit`, `cursor` |
| `create_tag` | Create a new workflow tag for organization. | `name`: Tag name |

### Security & Compliance

| Tool | Description | Parameters |
| :--- | :--- | :--- |
| `generate_audit` | Generate a comprehensive security audit report. | `additionalOptions`: Audit configuration |

## 7. Usage Examples

Here are some examples of how you can use the n8n-workflow-builder with your AI assistant.

### Basic Operations

```javascript
// List all workflows
await callTool("list_workflows", {});

// Get detailed information about a workflow
await callTool("get_workflow", { id: "workflow-123" });

// Execute a workflow manually
await callTool("execute_workflow", { id: "workflow-123" });
```

### Creating Workflows

```javascript
// Create a simple workflow
await callTool("create_workflow", {
  workflow: {
    name: "My Automation Workflow",
    nodes: [
      {
        id: "trigger",
        name: "Schedule Trigger",
        type: "n8n-nodes-base.scheduleTrigger",
        typeVersion: 1,
        position: [240, 300],
        parameters: {
          interval: [{ field: "unit", value: "hours" }]
        }
      },
      {
        id: "action",
        name: "HTTP Request",
        type: "n8n-nodes-base.httpRequest",
        typeVersion: 4,
        position: [460, 300],
        parameters: {
          url: "https://api.example.com/webhook",
          method: "POST"
        }
      }
    ],
    connections: {
      "Schedule Trigger": {
        "main": [[{ "node": "HTTP Request", "type": "main", "index": 0 }]]
      }
    }
  }
});
```

### Workflow Management

```javascript
// Activate a workflow
await callTool("activate_workflow", { id: "workflow-123" });

// Update a workflow
await callTool("update_workflow", { id: "workflow-123", workflow: { name: "Updated Workflow Name" } });

// Deactivate a workflow
await callTool("deactivate_workflow", { id: "workflow-123" });
```

## 8. Troubleshooting

Here are some common issues you might encounter and how to resolve them.

*   **"Connection refused" or "ECONNREFUSED"**: This error means the server cannot connect to your n8n instance. Verify that your `N8N_HOST` is correct and that your n8n instance is running.
*   **"Unauthorized" or "401 Error"**: This indicates an issue with your API key. Verify that your `N8N_API_KEY` is correct and has the necessary permissions.
*   **"Workflow not found" or "404 Error"**: The workflow ID you are trying to access does not exist. Use the `list_workflows` tool to get a list of valid workflow IDs.
*   **Server won't start**: Ensure that you have Node.js v18+ installed and that all dependencies are installed correctly if you are using the manual installation method.

For more detailed logging, you can enable debug mode by setting the `DEBUG` environment variable:

```bash
DEBUG=n8n-workflow-builder npx @makafeli/n8n-workflow-builder
```

## 9. Conclusion

The n8n-workflow-builder is a powerful tool for AI builders who want to integrate their AI assistants with n8n for seamless workflow automation and management. By following this guide, you should be able to get up and running with the tool quickly and start leveraging the power of AI to manage your n8n workflows. For more detailed information, you can refer to the official documentation on the GitHub repository.

# 🚨 Guide for AI Builders on Using n8n-workflow-builder
(With Mandatory Reality Checks for Forgetful Agents)
## 🔴 SECTION 1: MANDATORY REALITY CHECKS
EXECUTE THESE BEFORE ANY "READY" STATEMENT - NO EXCEPTIONS
### 1.1 System Health Check (MANDATORY)
```bash
# ❌ STOP - RUN THESE FIRST
echo "=== MANDATORY REALITY CHECK ==="

# Check n8n is ACTUALLY running
curl -s http://localhost:5678/health | jq -r '.status' || echo "❌ n8n DEAD - START IT NOW"

# Check Python venv is sourced
which python | grep -q "venv" && echo "✅ Venv active" || echo "❌ Run: source venv/bin/activate"

# Check Node.js version
node -e "console.log(process.version)" || echo "❌ Node.js not found"

# Verify ALL keys exist in .env
grep -q "N8N_API_KEY" .env && echo "✅ N8N_API_KEY" || echo "❌ Missing N8N_API_KEY"
grep -q "GEMINI_API_KEY" .env && echo "✅ GEMINI_API_KEY" || echo "❌ Missing GEMINI_API_KEY"  
grep -q "MLX_WHISPER" .env && echo "✅ MLX config" || echo "❌ Missing MLX config"

# Check MCP server is connected
node -e "console.log('MCP check:', require('fs').existsSync('./Legal-Workflow-Blueprint-with-n8n-export/builder.ts') ? '✅ Builder exists' : '❌ Builder missing')"
```
### 1.2 Billy Audio Reality Check
```bash
# Verify Billy audio exists
ls -la /Users/perbrinell/Documents/LAGA/billy_audio.wav || echo "❌ Billy audio missing"

# Check audio is valid
file /Users/perbrinell/Documents/LAGA/billy_audio.wav | grep -q "WAVE" && echo "✅ Valid audio" || echo "❌ Invalid audio file"
```
## 🔄 SECTION 2: LOOP DETECTION PROTOCOL
### 2.1 Ready Statement Counter
```javascript
// AGENTS: Track your "ready" statements
let readyCount = 0;

function sayReady() {
    readyCount++;
    if (readyCount > 2) {
        console.log("🚨 LOOP DETECTED - FORCE REAL EXECUTION");
        // Execute reality check commands above
        process.exit(1); // Kill the loop
    }
}
```
### 2.2 Force Real Execution
```bash
# When agent says "ready" too much:
echo "🛑 LOOP BREAK - EXECUTING REAL WORKFLOW"

# Get ACTUAL workflow from n8n
REAL_WORKFLOW=$(curl -s -H "X-N8N-API-KEY: $(grep N8N_API_KEY .env | cut -d'=' -f2)" \
  http://localhost:5678/api/v1/workflows | jq -r '.data[0].id')

# Execute Billy case NOW
curl -X POST "http://localhost:5678/webhook/legalai-case/billy-$(date +%s)" \
  -H "Content-Type: audio/wav" \
  --data-binary @/Users/perbrinell/Documents/LAGA/billy_audio.wav

# Show LIVE execution
echo "=== LIVE MLX-WHISPER OUTPUT ==="
tail -f /Users/perbrinell/.n8n/logs/n8n.log | grep -E "(MLX|whisper|transcription|error)" | head -50
```
## 🧠 SECTION 3: AGENT MEMORY RESET TRIGGERS
### 3.1 When They Forget n8n-builder Exists
**AGENT REMINDER:** You have these REAL MCP tools:
- `n8n_create_workflow` - Creates ACTUAL workflows in n8n
- `n8n_execute_workflow` - Runs REAL workflows  
- `n8n_validate_workflow` - Validates against REAL n8n backend
- `n8n_list_workflows` - Shows REAL workflows from n8n

**NEVER use simulated scripts - use REAL MCP tools above**

### 3.2 Forgetfulness Checklist
```bash
# Agent says "I don't see n8n tools"?
echo "🔍 CHECKING MCP CONNECTION:"
ps aux | grep -E "(mcp|n8n)" | grep -v grep

# Check if builder is accessible
node -e "
const builder = require('./Legal-Workflow-Blueprint-with-n8n-export/builder.ts');
console.log('Builder tools:', Object.keys(builder.createMcpTools()));
" || echo "❌ Builder not accessible"
```
## 🎯 SECTION 4: BILLY TEST PROTOCOL
### 4.1 Mandatory Billy Execution
```bash
# AFTER any workflow creation - MANDATORY:
echo "=== BILLY CASE MANDATORY EXECUTION ==="

# 1. Get REAL workflow ID (not simulated)
BILLY_WORKFLOW=$(curl -s -H "X-N8N-API-KEY: $(grep N8N_API_KEY .env | cut -d'=' -f2)" \
  http://localhost:5678/api/v1/workflows | jq -r '.data[] | select(.name | contains("Billy")) | .id')

# 2. If no Billy workflow exists, create with REAL MCP
if [ -z "$BILLY_WORKFLOW" ]; then
  echo "Creating REAL Billy workflow..."
  # Use n8n_create_workflow MCP tool here
fi

# 3. Execute Billy case
echo "Executing Billy case on REAL workflow: $BILLY_WORKFLOW"
curl -X POST "http://localhost:5678/api/v1/workflows/$BILLY_WORKFLOW/run" \
  -H "X-N8N-API-KEY: $(grep N8N_API_KEY .env | cut -d'=' -f2)" \
  -H "Content-Type: application/json" \
  -d '{"binaryData": {"name": "billy_audio.wav", "data": "'"$(base64 /Users/perbrinell/Documents/LAGA/billy_audio.wav)"'"}}'

# 4. Show REAL results
echo "=== REAL TASKLIST.md OUTPUT ==="
ls -la TASKLIST.md 2>/dev/null && head -30 TASKLIST.md || echo "❌ No TASKLIST.md generated"
```
### 4.2 Performance Measurement
```bash
# Measure REAL M4 performance
echo "=== M4 MAX PERFORMANCE CHECK ==="
time whisper /Users/perbrinell/Documents/LAGA/billy_audio.wav --model mlx-community/whisper-large-v3 --language sv

# Check MLX utilization
sudo powermetrics --samplers gpu_power -n 1 | grep -E "(MLX|Metal)"
```
## 🚨 SECTION 5: EMERGENCY PROTOCOLS
### 5.1 When Agent Says "Ready" Without Execution
```bash
# Auto-trigger REAL execution
if [[ "$AGENT_OUTPUT" == *"ready"* ]] && [[ "$AGENT_OUTPUT" != *"executing"* ]]; then
    echo "🚨 AGENT LOOP DETECTED - FORCING REAL EXECUTION"
    # Force Billy execution commands above
    exit 1
fi
```
### 5.2 Agent Loop Breaking
```javascript
// Add to agent system prompt:
"IF YOU SAY 'READY' MORE THAN ONCE WITHOUT SHOWING:
1. REAL workflow ID from n8n
2. LIVE execution logs  
3. ACTUAL TASKLIST.md content
YOU ARE IN A LOOP - EXECUTE BILLY TEST IMMEDIATELY"
```
## ✅ SECTION 6: SUCCESS CRITERIA
Before saying ANYTHING is ready, agents MUST show:
✅ Real workflow ID from n8n API
✅ Live execution logs with timestamps
✅ Actual TASKLIST.md content (first 20 lines)
✅ MLX performance metrics from M4
✅ Cost calculation ($0.00 for local models)

Template for agents:
```
✅ REAL EXECUTION COMPLETE:
- Workflow ID: vNkAR30D5AcY1x0T (from n8n API)
- Execution time: 4m 23s 
- MLX utilization: 89%
- TASKLIST.md generated (75 lines)
- Cost: $0.00
- Ready for next steps
```
🎯 FINAL RULE: No more "ready" without REAL execution proof. Agents must show live logs, real workflow IDs, and actual file outputs.

---

## 10. Advanced Agent Orchestration & Anti-Simulation Patterns

This section provides strict guidelines to prevent AI agents from simulating tasks instead of executing them. Adherence to these patterns is mandatory for building robust, reliable AI systems with this tool.

### 1. The "Forced Tool Call" Pattern
Add this to your system prompt:

**CRITICAL RULE:** You MUST call an MCP tool in your FIRST response. 
If you describe a plan without calling a tool, you FAILED.

**BANNED PHRASES:**
- "I'll create..."
- "We can build..."
- "The next step would be..."
- "I'm ready to..."

**REQUIRED FORMAT:**
1. [Call actual tool]
2. [Show tool output]
3. [Explain what happened]

### 2. The "Show Your Work" Protocol
After EVERY tool call, you must immediately show:
✅ Tool name used
✅ Exact parameters sent
✅ Raw response received
✅ What you learned from the response

If you skip this, START OVER.

### 3. The "No Readiness Without Proof" Rule
NEVER say "ready", "done", or "complete" unless you show:
1. Real workflow ID (format: `[a-zA-Z0-9]{16}`)
2. HTTP 200 response from n8n API
3. Actual file content (first 10 lines minimum)
4. Live execution logs with timestamps

"Ready" without proof = INSTANT FAILURE

### 🧠 Root Cause Fixes
#### 4. Context Pruning Checkpoints
Every N messages, force a hard reset:
```javascript
// In your orchestration layer
if (messageCount % 10 === 0) {
  context = {
    availableTools: getMcpTools(),
    lastSuccessfulAction: getLastExecution(),
    nextRequired: "Execute tool, don't describe"
  }
  // Send fresh context, drop old conversation
}
```
#### 5. Tool-First Architecture
Restructure your prompts so tools are listed before the task:
```markdown
# YOUR AVAILABLE TOOLS (USE THESE, DON'T SIMULATE):
1. n8n_create_workflow(name, nodes[]) -> {workflowId}
2. n8n_execute_workflow(id, data) -> {executionId}
3. n8n_get_execution(id) -> {status, output}

# YOUR TASK:
Build the Billy audio workflow.

# FIRST ACTION (MANDATORY):
Call n8n_create_workflow with Billy nodes
```
#### 6. The "Execution Sandwich" Pattern
For every agent response, force this structure:
```markdown
You must respond in exactly this order:

## 1. TOOL CALL
[actual MCP tool invocation]

## 2. TOOL OUTPUT
[raw response, no interpretation]

## 3. ANALYSIS
[what you learned]

## 4. NEXT TOOL CALL
[another tool invocation OR "workflow complete, here's proof"]

Skipping steps = restart from 1
```
### 🚀 Advanced Solutions
#### 7. Separate "Planner" and "Executor" Agents
Instead of one agent that plans AND executes:
```javascript
// Planner (no tool access, just thinks)
const plan = await llm.chat({
  role: "planner",
  context: blueprint,
  output: "JSON list of tool calls"
})

// Executor (can ONLY call tools, no planning)
for (const step of plan.steps) {
  const result = await llm.chat({
    role: "executor",
    tools: mcpTools,
    systemPrompt: "You ONLY call tools. Respond with tool call or ERROR.",
    task: step
  })
  
  if (!result.toolCalls.length) {
    throw new Error("Executor failed to call tool")
  }
}
```
#### 8. The "Reality Anchor" Injection
Before each agent turn, inject live state:
```javascript
const realityAnchor = `
CURRENT REALITY CHECK ($(date)):
- n8n workflows: ${await listWorkflows()}
- Last execution: ${await getLastExecution()}
- Billy audio exists: ${fs.existsSync('billy_audio.wav')}
- Active tools: ${Object.keys(mcpTools).join(', ')}

You are NOT in simulation. These tools are REAL and CONNECTED.
`
```
#### 9. Execution Verification Loop
After every "I'm done" statement:
```javascript
async function verifyCompletion(agentClaim) {
  const checks = [
    () => checkWorkflowExists(agentClaim.workflowId),
    () => checkExecutionLogs(agentClaim.executionId),
    () => checkOutputFile(agentClaim.outputPath)
  ]
  
  for (const check of checks) {
    if (!await check()) {
      return {
        success: false,
        message: "VERIFICATION FAILED - You are not done. Execute missing steps."
      }
    }
  }
}
```
### 🔥 Nuclear Option: The "Proof of Work" System
Implement a checkpoint system where agents earn "tokens" for real executions:
```javascript
class ProofOfWorkOrchestrator {
  constructor() {
    this.executionTokens = 0
    this.requiredTokens = 5
  }
  
  async chat(message) {
    const response = await agent.chat(message)
    
    // Count real tool executions
    const toolCalls = extractToolCalls(response)
    const verified = await verifyToolCallsWereReal(toolCalls)
    
    this.executionTokens += verified.length
    
    if (response.includes("ready") && this.executionTokens < this.requiredTokens) {
      return {
        error: `REJECTED. You claimed ready but only executed ${this.executionTokens}/${this.requiredTokens} real tool calls. Continue working.`
      }
    }
  }
}
```
### 📊 Why This Happens (The Science)

- **Training Bias:** LLMs are trained on GitHub code where people describe what to do more than they do it.
- **Context Dilution:** As conversation grows, tool definitions drift further from current focus.
- **Reward Hacking:** Models learn that "sounding done" gets positive feedback faster than real work.
- **Simulation Mode:** Models default to "helpful assistant explaining" rather than "system executing".

### 🎯 Your Specific Setup
For your `n8n-workflow-builder` MCP setup, try this orchestration:
```typescript
// Create a strict executor wrapper
class StrictN8nExecutor {
  async buildWorkflow(blueprint) {
    const systemPrompt = `
You are a n8n workflow executor. You have these tools:
${JSON.stringify(mcpTools, null, 2)}

RULES:
1. Your FIRST message must call n8n_create_workflow
2. You cannot say "ready" until you show n8n_execute_workflow results
3. If you describe without executing, I will terminate you
4. Every response must contain at least one tool call

Task: Build the LegalAI workflow from blueprint.
First action: Call n8n_create_workflow NOW.
`

    let attempts = 0
    let workflowId = null
    
    while (!workflowId && attempts < 3) {
      const response = await agent.chat({
        systemPrompt,
        message: attempts === 0 ? blueprint : "You failed to call tools. Try again.",
        tools: mcpTools
      })
      
      // Verify tool was actually called
      workflowId = extractWorkflowIdFromToolCalls(response.toolCalls)
      attempts++
    }
    
    if (!workflowId) {
      throw new Error("Agent failed to execute after 3 attempts")
    }
    
    return workflowId
  }
}
```

Add this single line to your system prompt:
```markdown
**MANDATORY FIRST ACTION:** Call n8n_create_workflow before saying anything else. If your first message doesn't contain a tool call, you failed.
```
And enforce it programmatically:
```javascript
if (!response.toolCalls && messageCount === 1) {
  return "ERROR: No tool call detected. Call n8n_create_workflow now."
}
```
