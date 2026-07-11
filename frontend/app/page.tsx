'use client';

import React, { useState } from 'react';
import DocumentUploadZone from '@/components/DocumentUploadZone';
import BlueprintForm from '@/components/BlueprintForm';
import AnalyticsView from '@/components/AnalyticsView';
import { BookOpen } from 'lucide-react';

export default function DashboardLayout() {
  const [pipelineState, setPipelineState] = useState<'setup' | 'results'>('setup');
  const [generationData, setGenerationData] = useState<any>(null);

  const handleGenerationComplete = (data: any) => {
    setGenerationData(data);
    setPipelineState('results');
  };

  return (
    <div className="min-h-screen bg-gray-50 text-gray-900 pb-20">
      {/* Top Navigation Bar */}
      <nav className="bg-white border-b border-gray-200 px-6 py-4 flex items-center justify-between shadow-sm sticky top-0 z-10">
        <div className="flex items-center gap-2">
          <div className="bg-blue-600 p-2 rounded-lg">
            <BookOpen className="w-5 h-5 text-white" />
          </div>
          <h1 className="text-xl font-bold tracking-tight">AI Exam Orchestrator</h1>
        </div>
        
        {pipelineState === 'results' && (
          <button 
            onClick={() => setPipelineState('setup')}
            className="text-sm font-medium text-blue-600 hover:text-blue-800"
          >
            ← Create New Paper
          </button>
        )}
      </nav>

      {/* Main Content Area */}
      <main className="max-w-7xl mx-auto px-4 pt-10">
        {pipelineState === 'setup' ? (
          <div className="space-y-8 animate-in fade-in duration-500">
            <div className="text-center max-w-2xl mx-auto mb-8">
              <h2 className="text-3xl font-bold mb-2">Automate Assessment Generation</h2>
              <p className="text-gray-500">
                Upload your syllabus to extract structural knowledge, define your blueprint, and let LangGraph agents assemble a balanced, rigorous examination paper.
              </p>
            </div>
            
            {/* Step 1: Upload Documents */}
            <DocumentUploadZone />
            
            {/* Step 2: Define Blueprint */}
            <BlueprintForm onGenerationComplete={handleGenerationComplete} />
          </div>
        ) : (
          /* Step 3: View Results and Analytics */
          <AnalyticsView data={generationData} />
        )}
      </main>
    </div>
  );
}
