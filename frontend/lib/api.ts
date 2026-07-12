// All requests go to Next.js API routes (/api/*) which proxy to the FastAPI backend.
// This avoids all CORS issues since browser only talks to its own origin.
const API_BASE_URL = '/api';

export const ExamService = {
  // 1. Upload syllabus documents to Document Service
  uploadSyllabus: async (file: File) => {
    const formData = new FormData();
    formData.append('file', file);

    const response = await fetch(`${API_BASE_URL}/upload-syllabus`, {
      method: 'POST',
      body: formData,
    });
    return response.json();
  },

  // 2. Trigger the LangGraph Multi-Agent Engine
  generatePaper: async (blueprintData: Record<string, any>) => {
    const response = await fetch(`${API_BASE_URL}/generate-paper`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(blueprintData),
    });
    return response.json();
  },

  // 3. Fetch Dashboard Analytics
  getAnalytics: async (paperId: string) => {
    const response = await fetch(`${API_BASE_URL}/analytics/${paperId}`);
    return response.json();
  },

  // 4. Poll for generation status
  getPaperStatus: async (paperId: string) => {
    const response = await fetch(`${API_BASE_URL}/paper-status/${paperId}`);
    return response.json();
  }
};
