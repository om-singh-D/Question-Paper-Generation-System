export const dashboardData = {
  metrics: {
    papersDrafted: 14,
    papersDraftedWeekly: 2,
    avgQualityScore: 92,
    questionsGenerated: 1204
  },
  recentProjects: [
    { id: 1, name: "Midterm Exam - Physics 101", status: "Drafting", lastModified: "2 hours ago" },
    { id: 2, name: "Final Assessment - Quantum Mech", status: "Review Ready", lastModified: "Yesterday" },
    { id: 3, name: "Quiz 3 - Thermodynamics", status: "Archived", lastModified: "Oct 12, 2024" }
  ],
  coCoverage: [
    { id: "CO1", name: "Kinematics", progress: 85 },
    { id: "CO2", name: "Dynamics", progress: 60 },
    { id: "CO3", name: "Energy", progress: 100 },
    { id: "CO4", name: "Momentum", progress: 45 }
  ],
  activityLog: [
    { id: 1, time: "10:42 AM", title: "Pipeline Init: Quantum Mech Final", description: "Starting question generation sequence based on Syllabus v2.4.", status: "info" },
    { id: 2, time: "10:45 AM", title: "Drafting complete: Section A (MCQ)", description: "20 items generated. Quality check passed (Score: 94).", status: "success" },
    { id: 3, time: "10:48 AM", title: "Warning: Knowledge gap detected", description: "Insufficient source material for CO4. Falling back to generalized database.", status: "warning" },
    { id: 4, time: "10:50 AM", title: "Processing Section B (Essay)...", description: "", status: "processing" }
  ]
};

export const fetchDashboardData = async () => {
  // Simulate network delay
  return new Promise((resolve) => {
    setTimeout(() => {
      resolve(dashboardData);
    }, 800);
  });
};

export const documentHubData = {
  activePipeline: [
    { id: 1, name: "PHYS101_Syllabus_F24.pdf", status: "Extracting Learning Objectives...", progress: 65, color: "text-blue-500", bg: "bg-blue-500" },
    { id: 2, name: "Course_Outcomes_Matrix.xlsx", status: "Validating structural schema...", progress: 82, color: "text-purple-500", bg: "bg-purple-500" },
    { id: 3, name: "Midterm_Archive_2020-2023.zip", status: "Completed", progress: 100, color: "text-green-500", bg: "bg-green-500" }
  ],
  sandboxEntities: [
    { id: "001", concept: "Calculate torque in non-equilibrium statics", source: "PHYS101_Syllabus_F24.pdf", taxonomy: "Apply" },
    { id: "002", concept: "Define the First Law of Thermodynamics", source: "PHYS101_Syllabus_F24.pdf", taxonomy: "Remember" },
    { id: "003", concept: "Evaluate entropy changes in irreversible processes", source: "Course_Outcomes_Matrix.xlsx", taxonomy: "Evaluate" }
  ]
};

export const fetchDocumentData = async () => {
  return new Promise((resolve) => {
    setTimeout(() => {
      resolve(documentHubData);
    }, 800);
  });
};
