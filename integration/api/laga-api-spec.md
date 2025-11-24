# LAGA API Specification

## Overview
RESTful API for integration between Agent.ii React UI and TwistedStacks LAGA Backend for Swedish Legal AI processing.

## Base Configuration
```
Base URL: http://localhost:8000/api/v1
WebSocket: ws://localhost:8000/ws
Content-Type: application/json
Authorization: Bearer <api_key>
```

## Endpoints

### 1. Submit Processing Request
```http
POST /process
```

**Request Body:**
```json
{
  "audioFile": {
    "name": "billy_case_interview.mp3",
    "duration": 3600,
    "size": 52428800,
    "format": "mp3",
    "localPath": "/path/to/local/file.mp3"
  },
  "options": {
    "speakerCount": 3,
    "language": "sv-SE",
    "includeContradictions": true,
    "includeEmotionAnalysis": true,
    "includeLegalEntities": true,
    "qualityLevel": "maximum"
  },
  "clientInfo": {
    "caseId": "CASE-2025-001",
    "clientId": "TWISTEDSTACKS-INTERNAL",
    "jurisdiction": "SE"
  }
}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "requestId": "req_123456789",
    "status": "queued",
    "estimatedDuration": 1800
  },
  "metadata": {
    "requestId": "req_123456789",
    "timestamp": "2025-01-09T10:00:00Z",
    "processingTime": 0.1
  }
}
```

### 2. Get Processing Status
```http
GET /process/{requestId}/status
```

**Response:**
```json
{
  "success": true,
  "data": {
    "id": "req_123456789",
    "status": "processing",
    "progress": 45,
    "currentStage": "legal_entity_extraction",
    "startedAt": "2025-01-09T10:00:00Z",
    "estimatedCompletion": "2025-01-09T10:30:00Z"
  }
}
```

### 3. Get Processing Results
```http
GET /process/{requestId}/results
```

**Response:**
```json
{
  "success": true,
  "data": {
    "transcription": {
      "segments": [
        {
          "id": "seg_001",
          "speaker": 1,
          "startTime": 0.0,
          "endTime": 15.3,
          "text": "Hej, jag heter Billy och jag behöver hjälp...",
          "confidence": 0.97,
          "isEditable": true
        }
      ],
      "speakers": [
        {
          "id": 1,
          "name": "Billy Case",
          "segments": 45,
          "totalSpeakingTime": 1800,
          "percentage": 75
        }
      ]
    },
    "legalEntities": [
      {
        "id": "ent_001",
        "type": "person",
        "text": "Billy Case",
        "startIndex": 0,
        "endIndex": 10,
        "confidence": 0.95,
        "metadata": {
          "personRole": "client"
        }
      }
    ],
    "contradictions": [
      {
        "id": "con_001",
        "severity": "high",
        "type": "factual",
        "description": "Contradictory statements about meeting time",
        "segments": [
          {
            "segmentId": "seg_012",
            "text": "Mötet var klockan 14:00",
            "timestamp": 720,
            "speaker": 1
          },
          {
            "segmentId": "seg_025",
            "text": "Vi träffades klockan 15:00",
            "timestamp": 1500,
            "speaker": 1
          }
        ],
        "explanation": "Speaker states two different times for the same meeting",
        "legalRelevance": "Timing discrepancies may affect case timeline"
      }
    ],
    "emotionAnalysis": {
      "segments": [
        {
          "segmentId": "seg_005",
          "emotions": {
            "stress": 0.8,
            "confidence": 0.9,
            "agitation": 0.3
          },
          "sentiment": "negative"
        }
      ],
      "overall": {
        "averageStress": 0.6,
        "stressMoments": [720, 1500, 2400],
        "confidenceLevel": 0.85
      }
    },
    "classification": {
      "category": "familjerätt",
      "subcategory": "vårdnadstvist",
      "confidence": 0.92,
      "relevantLaws": ["Föräldrabalken (SFS 1949:381)"],
      "caseType": "Vårdnadsärende",
      "urgency": "high"
    }
  }
}
```

### 4. Update Transcription Segment
```http
PUT /process/{requestId}/transcription/segments/{segmentId}
```

**Request Body:**
```json
{
  "text": "Korrigerad text för segmentet",
  "speakerId": 2
}
```

### 5. Update Speaker Information
```http
PUT /process/{requestId}/speakers/{speakerId}
```

**Request Body:**
```json
{
  "name": "Jurist Anna Svensson"
}
```

### 6. Export Results
```http
POST /process/{requestId}/export
```

**Request Body:**
```json
{
  "format": "pdf",
  "includeTranscription": true,
  "includeAnalysis": true,
  "includeTimeline": true,
  "includeContradictions": true,
  "template": "legal",
  "branding": {
    "firmName": "TwistedStacks Legal AI",
    "address": "Stockholm, Sverige"
  }
}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "downloadUrl": "/downloads/req_123456789.pdf",
    "expiresAt": "2025-01-10T10:00:00Z"
  }
}
```

## WebSocket Events

### Connect
```javascript
const ws = new WebSocket('ws://localhost:8000/ws');
ws.send(JSON.stringify({
  type: 'subscribe',
  requestId: 'req_123456789'
}));
```

### Status Update Event
```json
{
  "type": "status_update",
  "requestId": "req_123456789",
  "data": {
    "status": "processing",
    "currentStage": "contradiction_detection",
    "progress": 75
  },
  "timestamp": "2025-01-09T10:25:00Z"
}
```

### Progress Update Event
```json
{
  "type": "progress_update",
  "requestId": "req_123456789",
  "data": {
    "stage": "transcription",
    "progress": 45,
    "message": "Processing segment 23/50"
  },
  "timestamp": "2025-01-09T10:15:00Z"
}
```

### Error Event
```json
{
  "type": "error",
  "requestId": "req_123456789",
  "data": {
    "code": "AUDIO_FORMAT_ERROR",
    "message": "Unsupported audio format",
    "details": {
      "format": "wma",
      "supportedFormats": ["mp3", "wav", "m4a", "flac"]
    }
  },
  "timestamp": "2025-01-09T10:05:00Z"
}
```

### Completed Event
```json
{
  "type": "completed",
  "requestId": "req_123456789",
  "data": {
    "processingTime": 1800,
    "accuracy": 0.997,
    "resultsUrl": "/api/v1/process/req_123456789/results"
  },
  "timestamp": "2025-01-09T10:30:00Z"
}
```

## Error Codes

| Code | Description | HTTP Status |
|------|-------------|-------------|
| INVALID_REQUEST | Malformed request | 400 |
| INVALID_AUDIO | Audio file format not supported | 400 |
| FILE_TOO_LARGE | Audio file exceeds size limit | 413 |
| PROCESSING_ERROR | Internal processing error | 500 |
| TIMEOUT | Processing timeout | 408 |
| NOT_FOUND | Request not found | 404 |
| ACCESS_DENIED | Invalid API key or permissions | 401 |

## Rate Limiting
- **Requests per minute**: 60
- **Concurrent processes**: 5
- **File size limit**: 5GB per request
- **Processing timeout**: 24 hours

## Swedish Legal Specialization

### Supported Languages
- sv-SE (Swedish) - Primary
- en-US (English) - Secondary

### Legal Entity Types
- **Person**: jurist, klient, vittne, domare, annan
- **Organization**: domstol, advokatbyrå, myndighet, bolag, annan
- **Location**: domstol, kontor, adress, annan
- **Law Reference**: SFS references, legal precedents

### Classification Categories
- Familjerätt (Family Law)
- Straffrätt (Criminal Law)
- Arbetsrätt (Labor Law)
- Avtalsrätt (Contract Law)
- Förvaltningsrätt (Administrative Law)
- Immaterialrätt (Intellectual Property)

## Integration Examples

### React Component Integration
```typescript
// Example: Processing status component
const ProcessingStatus = ({ requestId }) => {
  const [status, setStatus] = useState(null);

  useEffect(() => {
    const ws = new WebSocket(`ws://localhost:8000/ws`);
    ws.onmessage = (event) => {
      const data = JSON.parse(event.data);
      if (data.requestId === requestId) {
        setStatus(data.data);
      }
    };
  }, [requestId]);

  return (
    <div>
      <Progress value={status?.progress} />
      <p>Current stage: {status?.currentStage}</p>
    </div>
  );
};
```

### Contradiction Timeline Component
```typescript
// Example: Contradiction timeline visualization
const ContradictionTimeline = ({ contradictions, segments }) => {
  return (
    <Timeline>
      {contradictions.map(contradiction => (
        <TimelineEvent
          key={contradiction.id}
          time={contradiction.segments[0].timestamp}
          severity={contradiction.severity}
          onClick={() => showContradictionDetails(contradiction)}
        >
          {contradiction.description}
        </TimelineEvent>
      ))}
    </Timeline>
  );
};
```

## Testing

### Local Development Setup
```bash
# Start LAGA backend
cd /Users/perbrinell/TwistedStacks/LEGAL_WORKFLOW
python laga_backend.py --port 8000

# Test API endpoint
curl -X POST http://localhost:8000/api/v1/process \
  -H "Content-Type: application/json" \
  -d @test_request.json
```

### Mock Data for Development
See `/examples/mock-data.json` for sample responses for UI development.

---

**Version:** 1.0.0
**Last Updated:** 2025-01-09
**Compatibility:** Agent.ii React UI + TwistedStacks LAGA Backend