'use client';

import React, { useState, useRef } from 'react';
import { UploadCloud, FileText, CheckCircle, Loader2 } from 'lucide-react';
import { ExamService } from '@/lib/api'; 

export default function DocumentUploadZone() {
  const [isDragging, setIsDragging] = useState(false);
  const [file, setFile] = useState<File | null>(null);
  const [status, setStatus] = useState<'idle' | 'uploading' | 'success' | 'error'>('idle');
  const fileInputRef = useRef<HTMLInputElement>(null);

  // --- Drag Event Handlers ---
  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      const droppedFile = e.dataTransfer.files[0];
      setFile(droppedFile);
    }
  };

  // --- Click to Upload Fallback ---
  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      setFile(e.target.files[0]);
    }
  };

  // --- API Execution ---
  const handleUpload = async () => {
    if (!file) return;
    
    setStatus('uploading');
    try {
      await ExamService.uploadSyllabus(file);
      setStatus('success');
      
      // Reset after a few seconds so they can upload another
      setTimeout(() => {
        setFile(null);
        setStatus('idle');
      }, 3000);
    } catch (error) {
      console.error('Upload failed:', error);
      setStatus('error');
    }
  };

  return (
    <div className="w-full h-full bg-white rounded-xl border border-gray-100 flex flex-col justify-center shadow-sm">
      <div className="p-6">
        <h3 className="text-xl font-medium mb-4 text-center">Knowledge Base Ingestion</h3>
        
        {/* The Dropzone */}
        <div
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
          onClick={() => fileInputRef.current?.click()}
          className={`relative flex flex-col items-center justify-center w-full min-h-[240px] p-8 border-2 border-dashed rounded-lg cursor-pointer transition-all duration-200 ease-in-out
            ${isDragging ? 'border-blue-500 bg-blue-50' : 'border-gray-300 bg-gray-50 hover:bg-gray-100'}`}
        >
          <input 
            type="file" 
            ref={fileInputRef} 
            onChange={handleFileSelect} 
            accept=".pdf,.docx,.txt" 
            className="hidden" 
          />

          {file ? (
            <div className="flex flex-col items-center text-blue-600">
              <FileText className="w-12 h-12 mb-3" />
              <p className="font-medium text-center">{file.name}</p>
              <p className="text-sm text-gray-500 mt-1">Ready to parse</p>
            </div>
          ) : (
            <div className="flex flex-col items-center text-gray-500">
              <UploadCloud className={`w-12 h-12 mb-3 ${isDragging ? 'text-blue-500' : 'text-gray-400'}`} />
              <p className="mb-2 text-sm font-medium">
                <span className="text-blue-600">Click to upload</span> or drag and drop
              </p>
              <p className="text-xs">PDF Syllabus or Past Papers (Max 10MB)</p>
            </div>
          )}
        </div>

        {/* Action Button */}
        {file && (
          <div className="mt-6 flex justify-center">
            <button
              onClick={handleUpload}
              disabled={status === 'uploading' || status === 'success'}
              className="flex items-center px-6 py-3 bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              {status === 'idle' && 'Extract & Vectorize Knowledge'}
              {status === 'uploading' && (
                <><Loader2 className="w-5 h-5 mr-2 animate-spin" /> Processing via Docling...</>
              )}
              {status === 'success' && (
                <><CheckCircle className="w-5 h-5 mr-2" /> Embedded Successfully!</>
              )}
              {status === 'error' && 'Retry Extraction'}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
