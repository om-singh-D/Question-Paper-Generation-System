'use client';

import React, { useState } from 'react';
import { Settings, Plus, Loader2 } from 'lucide-react';
import { ExamService } from '@/lib/api';

interface Section {
  name: string;
  questionCount: number;
  marksPerQuestion: number;
}

export default function BlueprintForm({ onGenerationComplete }: { onGenerationComplete: (data: any) => void }) {
  const [courseCode, setCourseCode] = useState('CS-401');
  const [sections, setSections] = useState<Section[]>([
    { name: 'Section A', questionCount: 3, marksPerQuestion: 2 },
    { name: 'Section B', questionCount: 2, marksPerQuestion: 10 }
  ]);
  const [isGenerating, setIsGenerating] = useState(false);

  const addSection = () => {
    setSections([...sections, { name: `Section ${String.fromCharCode(65 + sections.length)}`, questionCount: 1, marksPerQuestion: 10 }]);
  };

  const handleGenerate = async () => {
    setIsGenerating(true);
    try {
      const payload = {
        courseCode: courseCode,
        totalMarks: sections.reduce((acc, s) => acc + (s.questionCount * s.marksPerQuestion), 0),
        taxonomy: 'Understand', // Default fallback
        difficulty: 'Medium',   // Default fallback
        sections: sections
      };

      // Calls the FastAPI backend to trigger the LangGraph Engine
      const result = await ExamService.generatePaper(payload);
      
      const paperId = result.paperId;
      if (!paperId) {
         throw new Error("Failed to get paperId from backend");
      }

      // Poll the backend until the job completes
      let isDone = false;
      while (!isDone) {
        await new Promise(resolve => setTimeout(resolve, 2000));
        const statusData = await ExamService.getPaperStatus(paperId);
        
        if (statusData.status === 'Complete') {
          isDone = true;
          onGenerationComplete(statusData.result);
        } else if (statusData.status === 'Error') {
          isDone = true;
          alert("Error generating paper. Check backend logs.");
        }
      }
    } catch (error) {
      console.error("Generation failed:", error);
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <div className="w-full max-w-2xl mx-auto p-6 bg-white rounded-xl shadow-sm border border-gray-100 mt-6">
      <div className="flex items-center mb-6">
        <Settings className="w-6 h-6 text-blue-600 mr-2" />
        <h2 className="text-xl font-bold text-gray-800">Exam Blueprint</h2>
      </div>

      <div className="space-y-4 mb-6">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Course Code</label>
          <input 
            type="text" 
            value={courseCode}
            onChange={(e) => setCourseCode(e.target.value)}
            className="w-full p-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 outline-none"
          />
        </div>

        {sections.map((sec, idx) => (
          <div key={idx} className="flex gap-4 items-end bg-gray-50 p-4 rounded-md border border-gray-200">
            <div className="flex-1">
              <label className="block text-xs text-gray-500 mb-1">{sec.name} - Questions</label>
              <input 
                type="number" 
                value={sec.questionCount}
                onChange={(e) => {
                  const newSecs = [...sections];
                  newSecs[idx].questionCount = parseInt(e.target.value) || 0;
                  setSections(newSecs);
                }}
                className="w-full p-2 border border-gray-300 rounded-md"
              />
            </div>
            <div className="flex-1">
              <label className="block text-xs text-gray-500 mb-1">Marks Each</label>
              <input 
                type="number" 
                value={sec.marksPerQuestion}
                onChange={(e) => {
                  const newSecs = [...sections];
                  newSecs[idx].marksPerQuestion = parseInt(e.target.value) || 0;
                  setSections(newSecs);
                }}
                className="w-full p-2 border border-gray-300 rounded-md"
              />
            </div>
          </div>
        ))}

        <button onClick={addSection} className="text-sm text-blue-600 font-medium flex items-center mt-2 hover:underline">
          <Plus className="w-4 h-4 mr-1" /> Add Section
        </button>
      </div>

      <button 
        onClick={handleGenerate}
        disabled={isGenerating}
        className="w-full py-3 bg-gray-900 text-white rounded-md font-medium hover:bg-gray-800 transition flex justify-center items-center disabled:bg-gray-400"
      >
        {isGenerating ? (
          <><Loader2 className="w-5 h-5 mr-2 animate-spin" /> Agents Orchestrating...</>
        ) : 'Assemble Examination Paper'}
      </button>
    </div>
  );
}
