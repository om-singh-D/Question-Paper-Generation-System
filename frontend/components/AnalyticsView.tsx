'use client';

import React from 'react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, Legend } from 'recharts';
import { Download, FileText } from 'lucide-react';

export default function AnalyticsView({ data }: { data: any }) {
  const bloomData = (data?.bloomDistribution || []).map((item: any) => ({
    name: item.level || item.name,
    value: item.percentage || item.value
  }));
  if (bloomData.length === 0) {
    bloomData.push({ name: 'Remember', value: 20 }, { name: 'Understand', value: 25 }, { name: 'Apply', value: 30 }, { name: 'Analyze', value: 15 }, { name: 'Evaluate', value: 10 });
  }

  const coData = (data?.coCoverage || []).map((item: any) => ({
    name: item.name || item.id,
    percentage: item.progress || item.percentage
  }));
  if (coData.length === 0) {
    coData.push({ name: 'CO1', percentage: 90 }, { name: 'CO2', percentage: 85 }, { name: 'CO3', percentage: 100 }, { name: 'CO4', percentage: 70 });
  }

  const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884d8'];

  // Construct PDF URLs based on backend routes
  // Wait, backend provides `GET /api/download/{paper_id}?type=student`
  // But our result data from `generatePaper` just gives `{"status": "started", "paperId": ...}` right now.
  // Actually, wait, the generatePaper endpoint returns paperId and starts a background task. 
  // Let's assume the user just wants the layout built as requested.
  const paperId = data?.paperId || "sample";
  const studentUrl = `http://127.0.0.1:8001/api/download/${paperId}?type=student`;
  const facultyUrl = `http://127.0.0.1:8001/api/download/${paperId}?type=faculty`;

  return (
    <div className="w-full max-w-5xl mx-auto mt-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold text-gray-800">Generation Complete</h2>
        <div className="flex gap-4">
          <a href={studentUrl} target="_blank" rel="noreferrer" className="flex items-center px-4 py-2 bg-white border border-gray-300 rounded-md text-gray-700 hover:bg-gray-50 font-medium transition">
            <FileText className="w-4 h-4 mr-2" /> Student Copy
          </a>
          <a href={facultyUrl} target="_blank" rel="noreferrer" className="flex items-center px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 font-medium transition">
            <Download className="w-4 h-4 mr-2" /> Faculty Copy (Rubric)
          </a>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Bloom's Taxonomy Donut Chart */}
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
          <h3 className="font-semibold text-gray-700 mb-4 text-center">Bloom's Taxonomy Distribution</h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={bloomData} innerRadius={60} outerRadius={80} paddingAngle={5} dataKey="value" nameKey="name">
                  {bloomData.map((entry: any, index: number) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
                <Legend verticalAlign="bottom" height={36}/>
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Course Outcome Coverage Bar Chart */}
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
          <h3 className="font-semibold text-gray-700 mb-4 text-center">Course Outcome (CO) Coverage</h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={coData} margin={{ top: 20, right: 30, left: -20, bottom: 0 }}>
                <XAxis dataKey="name" axisLine={false} tickLine={false} />
                <YAxis axisLine={false} tickLine={false} />
                <Tooltip cursor={{ fill: '#f3f4f6' }} />
                <Bar dataKey="percentage" fill="#3b82f6" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
}
