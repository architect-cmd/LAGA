'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import type { LegalAnalysisResults } from '@/types/legal';
import {
  FileText,
  Users,
  Brain,
  Scale,
  Download,
  Eye,
  AlertTriangle,
  Clock,
  TrendingUp,
  Heart,
  MessageSquare,
  Search,
  Network,
  Activity
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { ContradictionThreads } from './contradiction-threads';
import { AudioTimeline } from './audio-timeline';
import { EditableTranscription } from './editable-transcription';

interface ResultsViewerProps {
  results: LegalAnalysisResults;
  audioUrl?: string;
}

export function ResultsViewer({ results, audioUrl }: ResultsViewerProps) {
  const [activeTab, setActiveTab] = useState('overview');

  return (
    <div className="w-full space-y-6">
      {/* Results Header */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-gradient-to-r from-green-500/10 to-blue-500/10 border border-green-500/30 rounded-xl p-6"
      >
        <div className="flex items-start justify-between">
          <div>
            <h3 className="text-xl font-bold text-green-300 mb-2">
              Juridisk Analys Slutförd
            </h3>
            <div className="flex items-center space-x-4 text-sm">
              <div className="flex items-center space-x-1">
                <Users className="w-4 h-4 text-blue-400" />
                <span className="text-slate-300">
                  {results.transcriptions.length} transkriptioner
                </span>
              </div>
              <div className="flex items-center space-x-1">
                <TrendingUp className="w-4 h-4 text-green-400" />
                <span className="text-slate-300">
                  {Math.round(results.confidence * 100)}% konfidensgrad
                </span>
              </div>
              <div className="flex items-center space-x-1">
                <Brain className="w-4 h-4 text-purple-400" />
                <span className="text-slate-300">
                  {results.entities.length} juridiska enheter
                </span>
              </div>
            </div>
          </div>
          
          <div className="flex items-center space-x-2">
            <Button size="sm" variant="outline" className="border-slate-600 text-slate-300">
              <Eye className="w-4 h-4 mr-1" />
              Förhandsgranska
            </Button>
            <Button size="sm" className="bg-green-600 hover:bg-green-700">
              <Download className="w-4 h-4 mr-1" />
              Ladda ner rapport
            </Button>
          </div>
        </div>
      </motion.div>

      {/* Results Tabs */}
      <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
        <TabsList className="grid w-full grid-cols-8 bg-slate-800/50 border border-slate-600">
          <TabsTrigger value="overview" className="data-[state=active]:bg-slate-700">
            Översikt
          </TabsTrigger>
          <TabsTrigger value="transcript" className="data-[state=active]:bg-slate-700">
            Utskrift
          </TabsTrigger>
          <TabsTrigger value="timeline" className="data-[state=active]:bg-slate-700">
            <Activity className="w-4 h-4 mr-1" />
            Tidslinje
          </TabsTrigger>
          <TabsTrigger value="contradictions" className="data-[state=active]:bg-slate-700">
            <Network className="w-4 h-4 mr-1" />
            Motsägelser
          </TabsTrigger>
          <TabsTrigger value="entities" className="data-[state=active]:bg-slate-700">
            Enheter
          </TabsTrigger>
          <TabsTrigger value="analysis" className="data-[state=active]:bg-slate-700">
            Analys
          </TabsTrigger>
          <TabsTrigger value="legal" className="data-[state=active]:bg-slate-700">
            Juridik
          </TabsTrigger>
          <TabsTrigger value="report" className="data-[state=active]:bg-slate-700">
            Rapport
          </TabsTrigger>
        </TabsList>

        <AnimatePresence mode="wait">
          <TabsContent value="overview" className="mt-6">
            <OverviewTab results={results} />
          </TabsContent>

          <TabsContent value="transcript" className="mt-6">
            <TranscriptTab results={results} />
          </TabsContent>

          <TabsContent value="timeline" className="mt-6">
            <TimelineTab results={results} audioUrl={audioUrl} />
          </TabsContent>

          <TabsContent value="contradictions" className="mt-6">
            <ContradictionsTab results={results} />
          </TabsContent>

          <TabsContent value="entities" className="mt-6">
            <EntitiesTab results={results} />
          </TabsContent>

          <TabsContent value="analysis" className="mt-6">
            <AnalysisTab results={results} />
          </TabsContent>

          <TabsContent value="legal" className="mt-6">
            <LegalTab results={results} />
          </TabsContent>

          <TabsContent value="report" className="mt-6">
            <ReportTab results={results} />
          </TabsContent>
        </AnimatePresence>
      </Tabs>
    </div>
  );
}

function OverviewTab({ results }: { results: LegalAnalysisResults }) {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="grid grid-cols-1 lg:grid-cols-2 gap-6"
    >
      {/* Classification */}
      <div className="bg-slate-800/50 border border-slate-700 rounded-xl p-6">
        <h4 className="text-lg font-semibold mb-4 flex items-center">
          <Scale className="w-5 h-5 mr-2 text-yellow-400" />
          Ärendeklassificering
        </h4>
        <div className="space-y-3">
          <div>
            <p className="text-sm text-slate-400">Kategori</p>
            <p className="text-lg font-medium text-yellow-300">
              {results.classification.category}
            </p>
            <p className="text-sm text-slate-300">
              {results.classification.subcategory}
            </p>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <p className="text-sm text-slate-400">Brådska</p>
              <p className={`text-sm font-medium ${
                results.classification.urgency === 'high' || results.classification.urgency === 'critical' 
                  ? 'text-red-400' 
                  : 'text-green-400'
              }`}>
                {results.classification.urgency}
              </p>
            </div>
            <div>
              <p className="text-sm text-slate-400">Komplexitet</p>
              <p className="text-sm font-medium text-blue-400">
                {results.classification.estimatedComplexity}
              </p>
            </div>
          </div>
          <div>
            <p className="text-sm text-slate-400">Konfidensgrad</p>
            <div className="flex items-center space-x-2 mt-1">
              <Progress value={results.classification.confidence * 100} className="flex-1" />
              <span className="text-sm text-slate-300">
                {Math.round(results.classification.confidence * 100)}%
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Key Findings */}
      <div className="bg-slate-800/50 border border-slate-700 rounded-xl p-6">
        <h4 className="text-lg font-semibold mb-4 flex items-center">
          <Brain className="w-5 h-5 mr-2 text-purple-400" />
          Viktiga fynd
        </h4>
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-sm text-slate-400">Transkriptionsalternativ</span>
            <span className="text-sm font-medium text-green-400">
              {results.transcriptions.length} källor
            </span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-sm text-slate-400">Juridiska enheter</span>
            <span className="text-sm font-medium text-blue-400">
              {results.entities.length} st
            </span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-sm text-slate-400">Identifierade talare</span>
            <span className="text-sm font-medium text-indigo-400">
              {results.speakers.length} st
            </span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-sm text-slate-400">Potentiella motsägelser</span>
            <span className={`text-sm font-medium ${
              results.contradictions.length > 0 ? 'text-red-400' : 'text-green-400'
            }`}>
              {results.contradictions.length} st
            </span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-sm text-slate-400">Relevanta lagar</span>
            <span className="text-sm font-medium text-orange-400">
              {results.relevantLaws.length} st
            </span>
          </div>
        </div>
      </div>

      {/* Emotional Timeline */}
      <div className="bg-slate-800/50 border border-slate-700 rounded-xl p-6">
        <h4 className="text-lg font-semibold mb-4 flex items-center">
          <Heart className="w-5 h-5 mr-2 text-pink-400" />
          Emotionell profil
        </h4>
        {results.emotions.length > 0 ? (
          <div className="space-y-3">
            {Object.entries(results.emotions[0].emotions)
              .sort(([,a], [,b]) => b - a)
              .slice(0, 4)
              .map(([emotion, value]) => (
                <div key={emotion} className="flex items-center justify-between">
                  <span className="text-sm text-slate-400 capitalize">
                    {translateEmotion(emotion)}
                  </span>
                  <div className="flex items-center space-x-2">
                    <Progress value={value * 100} className="w-20" />
                    <span className="text-sm text-slate-300">
                      {Math.round(value * 100)}%
                    </span>
                  </div>
                </div>
              ))}
          </div>
        ) : (
          <p className="text-sm text-slate-400">Ingen emotionell data tillgänglig</p>
        )}
      </div>

      {/* Quick Actions */}
      <div className="bg-slate-800/50 border border-slate-700 rounded-xl p-6">
        <h4 className="text-lg font-semibold mb-4 flex items-center">
          <MessageSquare className="w-5 h-5 mr-2 text-green-400" />
          Rekommenderade åtgärder
        </h4>
        <div className="space-y-2">
          {getQuickRecommendations(results).map((action, index) => (
            <div key={index} className="flex items-start space-x-2">
              <div className="w-2 h-2 bg-green-400 rounded-full mt-2"></div>
              <span className="text-sm text-slate-300">{action}</span>
            </div>
          ))}
        </div>
      </div>
    </motion.div>
  );
}

function TranscriptTab({ results }: { results: LegalAnalysisResults }) {
  // Combine all segments from all transcriptions
  const allSegments = results.transcriptions[0]?.segments || [];

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="space-y-6"
    >
      {/* Consensus Transcript */}
      <div className="bg-slate-800/50 border border-slate-700 rounded-xl p-6">
        <div className="flex items-center justify-between mb-4">
          <h4 className="text-lg font-semibold flex items-center">
            <FileText className="w-5 h-5 mr-2 text-blue-400" />
            Konsensus transkription
          </h4>
          <div className="text-sm text-slate-400">
            Konfidensgrad: {Math.round(results.confidence * 100)}%
          </div>
        </div>

        <div className="bg-slate-900/50 rounded-lg p-6 border border-slate-600">
          <p className="text-slate-200 leading-relaxed whitespace-pre-line">
            {results.consensusTranscript}
          </p>
        </div>

        <div className="mt-4 text-sm text-slate-400">
          <p>Baserat på {results.transcriptions.length} transkriptionsalternativ:</p>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-2 mt-2">
            {results.transcriptions.map((transcription, index) => (
              <div key={index} className="flex items-center space-x-2">
                <span className="capitalize">{transcription.source}</span>
                <span className="text-slate-500">
                  ({Math.round(transcription.confidence * 100)}%)
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Editable Transcription */}
      {allSegments.length > 0 && (
        <EditableTranscription
          segments={allSegments}
          speakers={results.speakers}
          onSegmentUpdate={(index, newText) => {
            console.log(`Segment ${index} updated:`, newText);
          }}
        />
      )}
    </motion.div>
  );
}

function TimelineTab({ results, audioUrl }: { results: LegalAnalysisResults; audioUrl?: string }) {
  if (!audioUrl) {
    return (
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="bg-slate-800/50 border border-slate-700 rounded-xl p-6"
      >
        <p className="text-slate-400 text-center">
          Ljudfil inte tillgänglig för tidslinjevisning
        </p>
      </motion.div>
    );
  }

  const allSegments = results.transcriptions[0]?.segments || [];

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
    >
      <AudioTimeline
        audioUrl={audioUrl}
        segments={allSegments}
        speakers={results.speakers}
        emotions={results.emotions}
        contradictions={results.contradictions}
        onSegmentClick={(segment) => {
          console.log('Segment clicked:', segment);
        }}
      />
    </motion.div>
  );
}

function ContradictionsTab({ results }: { results: LegalAnalysisResults }) {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
    >
      <ContradictionThreads
        contradictions={results.contradictions}
        onContradictionClick={(contradiction) => {
          console.log('Contradiction clicked:', contradiction);
        }}
      />
    </motion.div>
  );
}

function EntitiesTab({ results }: { results: LegalAnalysisResults }) {
  const entityGroups = results.entities.reduce((groups, entity) => {
    if (!groups[entity.category]) {
      groups[entity.category] = [];
    }
    groups[entity.category].push(entity);
    return groups;
  }, {} as Record<string, typeof results.entities>);

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="space-y-6"
    >
      {Object.entries(entityGroups).map(([category, entities]) => (
        <div key={category} className="bg-slate-800/50 border border-slate-700 rounded-xl p-6">
          <h4 className="text-lg font-semibold mb-4 capitalize">
            {translateEntityCategory(category)} ({entities.length})
          </h4>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
            {entities.map((entity, index) => (
              <div key={index} className="bg-slate-700/30 rounded-lg p-3">
                <p className="text-sm font-medium text-slate-200">{entity.text}</p>
                <p className="text-xs text-slate-400 mt-1">
                  Konfidensgrad: {Math.round(entity.confidence * 100)}%
                </p>
              </div>
            ))}
          </div>
        </div>
      ))}
    </motion.div>
  );
}

function AnalysisTab({ results }: { results: LegalAnalysisResults }) {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="grid grid-cols-1 lg:grid-cols-2 gap-6"
    >
      {/* Contradictions */}
      <div className="bg-slate-800/50 border border-slate-700 rounded-xl p-6">
        <h4 className="text-lg font-semibold mb-4 flex items-center">
          <AlertTriangle className="w-5 h-5 mr-2 text-yellow-400" />
          Motsägelser ({results.contradictions.length})
        </h4>
        {results.contradictions.length > 0 ? (
          <div className="space-y-4">
            {results.contradictions.map((contradiction, index) => (
              <div key={index} className="bg-yellow-500/10 border border-yellow-500/30 rounded-lg p-4">
                <div className="flex items-center justify-between mb-2">
                  <span className={`text-xs font-medium px-2 py-1 rounded ${
                    contradiction.severity === 'high' 
                      ? 'bg-red-500/20 text-red-300' 
                      : 'bg-yellow-500/20 text-yellow-300'
                  }`}>
                    {contradiction.severity}
                  </span>
                  <span className="text-xs text-slate-400">
                    {Math.round(contradiction.confidence * 100)}% konfidensgrad
                  </span>
                </div>
                <div className="space-y-2 text-sm">
                  <div>
                    <p className="text-slate-400">Påstående 1:</p>
                    <p className="text-slate-200">"{contradiction.statement1}"</p>
                  </div>
                  <div>
                    <p className="text-slate-400">Påstående 2:</p>
                    <p className="text-slate-200">"{contradiction.statement2}"</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-slate-400">Inga motsägelser identifierade</p>
        )}
      </div>

      {/* Stress Analysis */}
      <div className="bg-slate-800/50 border border-slate-700 rounded-xl p-6">
        <h4 className="text-lg font-semibold mb-4 flex items-center">
          <TrendingUp className="w-5 h-5 mr-2 text-red-400" />
          Stressanalys
        </h4>
        {results.vocalStress.length > 0 ? (
          <div className="space-y-3">
            {results.vocalStress.slice(0, 3).map((stress, index) => (
              <div key={index} className="flex items-center justify-between">
                <div className="flex items-center space-x-2">
                  <Clock className="w-4 h-4 text-slate-400" />
                  <span className="text-sm text-slate-300">
                    {formatTime(stress.timestamp)}
                  </span>
                </div>
                <div className="flex items-center space-x-2">
                  <Progress value={stress.stressLevel * 100} className="w-20" />
                  <span className="text-sm text-slate-300">
                    {Math.round(stress.stressLevel * 100)}%
                  </span>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-slate-400">Ingen stressdata tillgänglig</p>
        )}
      </div>
    </motion.div>
  );
}

function LegalTab({ results }: { results: LegalAnalysisResults }) {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="space-y-6"
    >
      {/* Relevant Laws */}
      <div className="bg-slate-800/50 border border-slate-700 rounded-xl p-6">
        <h4 className="text-lg font-semibold mb-4 flex items-center">
          <Scale className="w-5 h-5 mr-2 text-blue-400" />
          Relevanta Lagar ({results.relevantLaws.length})
        </h4>
        <div className="space-y-4">
          {results.relevantLaws.map((law, index) => (
            <div key={index} className="bg-slate-700/30 rounded-lg p-4">
              <h5 className="font-medium text-slate-200 mb-2">{law.title}</h5>
              <p className="text-sm text-slate-300 mb-2">{law.content}</p>
              <div className="flex items-center justify-between text-xs text-slate-400">
                <span>Relevans: {Math.round(law.relevance * 100)}%</span>
                <span>{law.source}</span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Case Law */}
      {results.caselaw.length > 0 && (
        <div className="bg-slate-800/50 border border-slate-700 rounded-xl p-6">
          <h4 className="text-lg font-semibold mb-4 flex items-center">
            <Search className="w-5 h-5 mr-2 text-green-400" />
            Relevant Rättspraxis ({results.caselaw.length})
          </h4>
          <div className="space-y-4">
            {results.caselaw.map((case_, index) => (
              <div key={index} className="bg-slate-700/30 rounded-lg p-4">
                <h5 className="font-medium text-slate-200 mb-2">{case_.title}</h5>
                <p className="text-sm text-slate-300 mb-2">{case_.summary}</p>
                <div className="flex items-center justify-between text-xs text-slate-400">
                  <span>{case_.court} - {case_.date}</span>
                  <span>Relevans: {Math.round(case_.relevance * 100)}%</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </motion.div>
  );
}

function ReportTab({ results }: { results: LegalAnalysisResults }) {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="bg-slate-800/50 border border-slate-700 rounded-xl p-6"
    >
      <div className="flex items-center justify-between mb-4">
        <h4 className="text-lg font-semibold flex items-center">
          <FileText className="w-5 h-5 mr-2 text-green-400" />
          Fullständig juridisk rapport
        </h4>
        <Button size="sm" className="bg-green-600 hover:bg-green-700">
          <Download className="w-4 h-4 mr-1" />
          Ladda ner PDF
        </Button>
      </div>
      
      <div className="bg-slate-900/50 rounded-lg p-6 border border-slate-600 max-h-96 overflow-y-auto">
        <pre className="text-sm text-slate-200 whitespace-pre-wrap">
          {results.report}
        </pre>
      </div>
    </motion.div>
  );
}

// Helper functions
function translateEmotion(emotion: string): string {
  const translations: Record<string, string> = {
    anger: 'ilska',
    fear: 'rädsla',
    joy: 'glädje',
    sadness: 'sorg',
    surprise: 'överraskning',
    disgust: 'avsky',
    neutral: 'neutral'
  };
  return translations[emotion] || emotion;
}

function translateEntityCategory(category: string): string {
  const translations: Record<string, string> = {
    person: 'personer',
    organization: 'organisationer',
    legal_term: 'juridiska termer',
    money: 'ekonomiska belopp',
    date: 'datum',
    location: 'platser',
    law: 'lagrum'
  };
  return translations[category] || category;
}

function formatTime(seconds: number): string {
  const minutes = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  return `${minutes}:${secs.toString().padStart(2, '0')}`;
}

function getQuickRecommendations(results: LegalAnalysisResults): string[] {
  const recommendations = [];
  
  if (results.classification.urgency === 'high' || results.classification.urgency === 'critical') {
    recommendations.push('Sök juridisk rådgivning omedelbart');
  }
  
  if (results.contradictions.length > 0) {
    recommendations.push('Granska och förklara identifierade motsägelser');
  }
  
  if (results.entities.some(e => e.category === 'money')) {
    recommendations.push('Dokumentera alla ekonomiska aspekter');
  }
  
  recommendations.push('Samla alla relevanta handlingar och bevis');
  
  return recommendations;
}