"use client";

import { useQuery } from "@tanstack/react-query";
import { fetchDashboardData } from "@/lib/mockData";
import { TrendingUp, Edit, Eye, Terminal } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";

export default function DashboardPage() {
  const { data, isLoading } = useQuery({
    queryKey: ["dashboard"],
    queryFn: () => fetchDashboardData() as Promise<any>,
  });

  if (isLoading) {
    return <div className="flex items-center justify-center h-full">Loading Dashboard...</div>;
  }

  return (
    <div className="max-w-[1440px] mx-auto grid grid-cols-1 lg:grid-cols-12 gap-6">
      {/* Left Column (Main Metrics & Table) */}
      <div className="lg:col-span-8 flex flex-col gap-8">
        <h2 className="text-3xl font-semibold tracking-tight text-foreground">Overview</h2>

        {/* High-level metrics */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <Card className="relative overflow-hidden group hover:border-foreground/30 transition-colors">
            <div className="w-1 h-full bg-orange-600 absolute left-0 top-0"></div>
            <CardContent className="p-4 flex flex-col gap-2">
              <span className="text-sm font-medium text-muted-foreground uppercase tracking-wider">Papers Drafted</span>
              <span className="text-4xl font-semibold">{data.metrics.papersDrafted}</span>
              <span className="text-xs text-muted-foreground flex items-center gap-1">
                <TrendingUp className="h-4 w-4 text-orange-600" /> +{data.metrics.papersDraftedWeekly} this week
              </span>
            </CardContent>
          </Card>
          <Card className="group hover:border-foreground/30 transition-colors">
            <CardContent className="p-4 flex flex-col gap-2">
              <span className="text-sm font-medium text-muted-foreground uppercase tracking-wider">Avg. Quality Score</span>
              <span className="text-4xl font-semibold">{data.metrics.avgQualityScore}<span className="text-2xl">%</span></span>
              <span className="text-xs text-muted-foreground">Across all generated items</span>
            </CardContent>
          </Card>
          <Card className="group hover:border-foreground/30 transition-colors">
            <CardContent className="p-4 flex flex-col gap-2">
              <span className="text-sm font-medium text-muted-foreground uppercase tracking-wider">Questions Generated</span>
              <span className="text-4xl font-semibold">{data.metrics.questionsGenerated.toLocaleString()}</span>
              <span className="text-xs text-muted-foreground">Ready for review</span>
            </CardContent>
          </Card>
        </div>

        {/* Recent Projects Table */}
        <div className="flex flex-col gap-2 mt-4">
          <h3 className="text-xl font-medium border-b pb-2">Recent Projects</h3>
          <div className="bg-card rounded-md border overflow-hidden mt-2">
            <Table>
              <TableHeader>
                <TableRow className="bg-muted/50">
                  <TableHead className="font-medium">Project Name</TableHead>
                  <TableHead className="font-medium">Status</TableHead>
                  <TableHead className="font-medium">Last Modified</TableHead>
                  <TableHead className="font-medium text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {data.recentProjects.map((project: any) => (
                  <TableRow key={project.id} className="hover:bg-muted/50">
                    <TableCell className="font-medium text-foreground">{project.name}</TableCell>
                    <TableCell>
                      <Badge variant={project.status === 'Review Ready' ? 'default' : 'secondary'}>
                        {project.status}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-xs text-muted-foreground">{project.lastModified}</TableCell>
                    <TableCell className="text-right">
                      <button className="text-muted-foreground hover:text-foreground transition-colors p-2">
                        {project.status === 'Archived' ? <Eye className="h-4 w-4" /> : <Edit className="h-4 w-4" />}
                      </button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </div>

        {/* Course Outcome Coverage */}
        <div className="flex flex-col gap-2 mt-4">
          <h3 className="text-xl font-medium border-b pb-2">Course Outcome (CO) Coverage</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-4">
            {data.coCoverage.map((co: any) => (
              <div key={co.id} className="flex flex-col gap-1">
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">{co.id}: {co.name}</span>
                  <span className="font-medium">{co.progress}%</span>
                </div>
                <div className="w-full bg-muted h-1 rounded-full overflow-hidden">
                  <div 
                    className="bg-primary h-full rounded-full" 
                    style={{ width: `${co.progress}%` }}
                  ></div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Right Column (Agent Activity Log) */}
      <div className="lg:col-span-4 flex flex-col gap-8 lg:border-l lg:pl-6 mt-8 lg:mt-0">
        <div className="flex items-center justify-between border-b pb-2">
          <h3 className="text-xl font-medium flex items-center gap-2">
            <Terminal className="h-5 w-5" /> Agent Activity Log
          </h3>
          <span className="flex h-3 w-3 relative">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-orange-400 opacity-75"></span>
            <span className="relative inline-flex rounded-full h-3 w-3 bg-orange-600"></span>
          </span>
        </div>

        <div className="flex flex-col gap-4 font-mono text-sm overflow-y-auto max-h-[600px] pr-1">
          {data.activityLog.map((log: any, index: number) => (
            <div key={log.id} className="flex gap-3 relative pb-4">
              {index !== data.activityLog.length - 1 && (
                <div className="absolute left-[7px] top-[24px] bottom-0 w-[1px] bg-border"></div>
              )}
              
              <div className={`w-[15px] h-[15px] rounded-full border-2 border-background shrink-0 mt-[2px] z-10 flex items-center justify-center ${
                log.status === 'processing' ? 'bg-muted animate-pulse' : 
                log.status === 'warning' ? 'bg-red-100' : 'bg-muted'
              }`}>
                {log.status === 'success' && <div className="w-[5px] h-[5px] rounded-full bg-primary"></div>}
                {log.status === 'warning' && <div className="w-[5px] h-[5px] rounded-full bg-red-600"></div>}
              </div>

              <div className="flex flex-col">
                <span className="text-[10px] text-muted-foreground mb-1">{log.time}</span>
                <span className={`font-medium ${log.status === 'warning' ? 'text-red-600' : log.status === 'processing' ? 'text-muted-foreground' : 'text-foreground'}`}>
                  {log.title}
                </span>
                {log.description && (
                  <span className="text-[11px] text-muted-foreground mt-1">{log.description}</span>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
