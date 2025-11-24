#!/bin/bash

# ============================================================
# TWISTEDSTACKS LEGAL AI - N8N WORKFLOW TESTER
# ============================================================
# Version: 2.0
# Datum: 2025-11-09
# Syfte: Testa n8n workflow via API
# ============================================================

# Färger för output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Configuration
N8N_URL="http://localhost:5678"
N8N_API_KEY="eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiI1YzUyZDcwZC1kMDAzLTQ0NmQtYjAwNy04ZjNjOGZkNDdmMmUiLCJpc3MiOiJuOG4iLCJhdWQiOiJwdWJsaWMtYXBpIiwiaWF0IjoxNzYxNzcxNDExLCJleHAiOjE3Njk0OTAwMDB9.EbpTkfTeaB6FnBKqsrLyNi4OrrNxkKj5rdnSjtKlNR4"
WEBHOOK_URL="${N8N_URL}/webhook/legal-ai-gateway"

# Test cases
BILLY_CASE="/Users/perbrinell/Documents/LAGA/CASES/BILLY/billy_audio.wav"

echo -e "${BLUE}╔════════════════════════════════════════════╗${NC}"
echo -e "${BLUE}║  TWISTEDSTACKS LEGAL AI - N8N TESTER     ║${NC}"
echo -e "${BLUE}╚════════════════════════════════════════════╝${NC}\n"

# Function: Check if n8n is running
check_n8n() {
    echo -e "${YELLOW}🔍 Checking n8n server...${NC}"
    
    if curl -s "${N8N_URL}/healthz" > /dev/null 2>&1; then
        echo -e "${GREEN}✅ n8n is running on ${N8N_URL}${NC}\n"
        return 0
    else
        echo -e "${RED}❌ n8n is NOT running on ${N8N_URL}${NC}"
        echo -e "${YELLOW}💡 Start n8n with: n8n start${NC}\n"
        return 1
    fi
}

# Function: Import workflow
import_workflow() {
    echo -e "${YELLOW}📥 Importing workflow to n8n...${NC}"
    
    WORKFLOW_FILE="TWISTEDSTACKS_LEGAL_AI_N8N_COMPLETE.json"
    
    if [ ! -f "$WORKFLOW_FILE" ]; then
        echo -e "${RED}❌ Workflow file not found: ${WORKFLOW_FILE}${NC}\n"
        return 1
    fi
    
    RESPONSE=$(curl -s -X POST "${N8N_URL}/api/v1/workflows" \
        -H "X-N8N-API-KEY: ${N8N_API_KEY}" \
        -H "Content-Type: application/json" \
        -d @"${WORKFLOW_FILE}")
    
    if echo "$RESPONSE" | grep -q '"id"'; then
        WORKFLOW_ID=$(echo "$RESPONSE" | grep -o '"id":"[^"]*"' | head -1 | cut -d'"' -f4)
        echo -e "${GREEN}✅ Workflow imported successfully!${NC}"
        echo -e "${BLUE}📋 Workflow ID: ${WORKFLOW_ID}${NC}\n"
        return 0
    else
        echo -e "${RED}❌ Failed to import workflow${NC}"
        echo -e "${YELLOW}Response: ${RESPONSE}${NC}\n"
        return 1
    fi
}

# Function: Test workflow with Billy Case
test_billy_case() {
    echo -e "${YELLOW}🧪 Testing with Billy Case...${NC}"
    
    if [ ! -f "$BILLY_CASE" ]; then
        echo -e "${RED}❌ Billy Case audio file not found: ${BILLY_CASE}${NC}\n"
        return 1
    fi
    
    echo -e "${BLUE}📤 Sending request to webhook...${NC}"
    
    PAYLOAD=$(cat <<EOF
{
  "audio_path": "${BILLY_CASE}",
  "case_type": "custody_dispute",
  "client_name": "Billy Case Test",
  "processing_tier": "standard",
  "priority": "high",
  "language": "sv"
}
EOF
)
    
    echo -e "${BLUE}📋 Payload:${NC}"
    echo "$PAYLOAD" | jq '.' 2>/dev/null || echo "$PAYLOAD"
    echo ""
    
    START_TIME=$(date +%s)
    
    RESPONSE=$(curl -s -X POST "${WEBHOOK_URL}" \
        -H "Content-Type: application/json" \
        -d "$PAYLOAD")
    
    END_TIME=$(date +%s)
    DURATION=$((END_TIME - START_TIME))
    
    echo -e "${BLUE}⏱️  Response time: ${DURATION} seconds${NC}\n"
    
    if echo "$RESPONSE" | grep -q "case_id"; then
        echo -e "${GREEN}✅ Workflow executed successfully!${NC}\n"
        echo -e "${BLUE}📊 Response:${NC}"
        echo "$RESPONSE" | jq '.' 2>/dev/null || echo "$RESPONSE"
        echo ""
        return 0
    else
        echo -e "${RED}❌ Workflow execution failed${NC}"
        echo -e "${YELLOW}Response: ${RESPONSE}${NC}\n"
        return 1
    fi
}

# Function: Test fast-track processing
test_fast_track() {
    echo -e "${YELLOW}⚡ Testing Fast-Track Processing...${NC}"
    
    PAYLOAD=$(cat <<EOF
{
  "audio_path": "${BILLY_CASE}",
  "case_type": "simple_consultation",
  "client_name": "Fast Track Test",
  "processing_tier": "fast-track",
  "priority": "normal",
  "language": "sv"
}
EOF
)
    
    echo -e "${BLUE}📋 Payload:${NC}"
    echo "$PAYLOAD" | jq '.' 2>/dev/null || echo "$PAYLOAD"
    echo ""
    
    START_TIME=$(date +%s)
    
    RESPONSE=$(curl -s -X POST "${WEBHOOK_URL}" \
        -H "Content-Type: application/json" \
        -d "$PAYLOAD")
    
    END_TIME=$(date +%s)
    DURATION=$((END_TIME - START_TIME))
    
    echo -e "${BLUE}⏱️  Response time: ${DURATION} seconds${NC}\n"
    
    if echo "$RESPONSE" | grep -q "case_id"; then
        echo -e "${GREEN}✅ Fast-track executed successfully!${NC}\n"
        echo -e "${BLUE}📊 Response:${NC}"
        echo "$RESPONSE" | jq '.' 2>/dev/null || echo "$RESPONSE"
        echo ""
        return 0
    else
        echo -e "${RED}❌ Fast-track execution failed${NC}"
        echo -e "${YELLOW}Response: ${RESPONSE}${NC}\n"
        return 1
    fi
}

# Function: Check workflow execution status
check_execution() {
    echo -e "${YELLOW}📊 Checking recent executions...${NC}"
    
    EXECUTIONS=$(curl -s "${N8N_URL}/api/v1/executions" \
        -H "X-N8N-API-KEY: ${N8N_API_KEY}")
    
    if echo "$EXECUTIONS" | grep -q '"data"'; then
        echo -e "${GREEN}✅ Found recent executions${NC}\n"
        echo -e "${BLUE}📋 Recent executions:${NC}"
        echo "$EXECUTIONS" | jq '.data[] | {id: .id, status: .status, startedAt: .startedAt, stoppedAt: .stoppedAt}' 2>/dev/null || echo "$EXECUTIONS"
        echo ""
        return 0
    else
        echo -e "${YELLOW}⚠️  No executions found or API error${NC}\n"
        return 1
    fi
}

# Function: Show menu
show_menu() {
    echo -e "${BLUE}╔════════════════════════════════════════════╗${NC}"
    echo -e "${BLUE}║           TEST MENU                       ║${NC}"
    echo -e "${BLUE}╠════════════════════════════════════════════╣${NC}"
    echo -e "${BLUE}║  1. Check n8n Server                      ║${NC}"
    echo -e "${BLUE}║  2. Import Workflow                       ║${NC}"
    echo -e "${BLUE}║  3. Test Billy Case (Standard)            ║${NC}"
    echo -e "${BLUE}║  4. Test Fast-Track Processing            ║${NC}"
    echo -e "${BLUE}║  5. Check Recent Executions               ║${NC}"
    echo -e "${BLUE}║  6. Run All Tests                         ║${NC}"
    echo -e "${BLUE}║  0. Exit                                  ║${NC}"
    echo -e "${BLUE}╚════════════════════════════════════════════╝${NC}\n"
}

# Function: Run all tests
run_all_tests() {
    echo -e "${BLUE}╔════════════════════════════════════════════╗${NC}"
    echo -e "${BLUE}║        RUNNING ALL TESTS                  ║${NC}"
    echo -e "${BLUE}╚════════════════════════════════════════════╝${NC}\n"
    
    TESTS_PASSED=0
    TESTS_FAILED=0
    
    # Test 1: Check n8n
    if check_n8n; then
        ((TESTS_PASSED++))
    else
        ((TESTS_FAILED++))
        return 1
    fi
    
    # Test 2: Import workflow
    if import_workflow; then
        ((TESTS_PASSED++))
    else
        ((TESTS_FAILED++))
    fi
    
    # Test 3: Billy Case
    if test_billy_case; then
        ((TESTS_PASSED++))
    else
        ((TESTS_FAILED++))
    fi
    
    # Test 4: Fast-track
    if test_fast_track; then
        ((TESTS_PASSED++))
    else
        ((TESTS_FAILED++))
    fi
    
    # Test 5: Check executions
    if check_execution; then
        ((TESTS_PASSED++))
    else
        ((TESTS_FAILED++))
    fi
    
    echo -e "${BLUE}╔════════════════════════════════════════════╗${NC}"
    echo -e "${BLUE}║           TEST SUMMARY                    ║${NC}"
    echo -e "${BLUE}╠════════════════════════════════════════════╣${NC}"
    echo -e "${GREEN}║  Passed: ${TESTS_PASSED}                                  ║${NC}"
    echo -e "${RED}║  Failed: ${TESTS_FAILED}                                  ║${NC}"
    echo -e "${BLUE}╚════════════════════════════════════════════╝${NC}\n"
    
    if [ $TESTS_FAILED -eq 0 ]; then
        echo -e "${GREEN}🎉 All tests passed! Workflow is ready for production.${NC}\n"
        return 0
    else
        echo -e "${RED}⚠️  Some tests failed. Please check the logs above.${NC}\n"
        return 1
    fi
}

# Main script
main() {
    # Check if jq is installed
    if ! command -v jq &> /dev/null; then
        echo -e "${YELLOW}⚠️  jq is not installed. JSON output will not be formatted.${NC}"
        echo -e "${YELLOW}💡 Install with: brew install jq (macOS) or apt-get install jq (Linux)${NC}\n"
    fi
    
    # If no arguments, show interactive menu
    if [ $# -eq 0 ]; then
        while true; do
            show_menu
            read -p "Select option [0-6]: " choice
            echo ""
            
            case $choice in
                1) check_n8n ;;
                2) import_workflow ;;
                3) test_billy_case ;;
                4) test_fast_track ;;
                5) check_execution ;;
                6) run_all_tests ;;
                0) 
                    echo -e "${BLUE}👋 Goodbye!${NC}\n"
                    exit 0
                    ;;
                *)
                    echo -e "${RED}❌ Invalid option${NC}\n"
                    ;;
            esac
            
            read -p "Press Enter to continue..."
            clear
        done
    else
        # Command line mode
        case $1 in
            --check|-c)
                check_n8n
                ;;
            --import|-i)
                import_workflow
                ;;
            --test-billy|-b)
                test_billy_case
                ;;
            --test-fast|-f)
                test_fast_track
                ;;
            --executions|-e)
                check_execution
                ;;
            --all|-a)
                run_all_tests
                ;;
            --help|-h)
                echo "Usage: $0 [OPTION]"
                echo ""
                echo "Options:"
                echo "  -c, --check         Check if n8n server is running"
                echo "  -i, --import        Import workflow to n8n"
                echo "  -b, --test-billy    Test with Billy Case"
                echo "  -f, --test-fast     Test fast-track processing"
                echo "  -e, --executions    Check recent executions"
                echo "  -a, --all           Run all tests"
                echo "  -h, --help          Show this help message"
                echo ""
                echo "No options: Interactive menu"
                exit 0
                ;;
            *)
                echo -e "${RED}❌ Unknown option: $1${NC}"
                echo "Use --help for usage information"
                exit 1
                ;;
        esac
    fi
}

# Run main script
main "$@"