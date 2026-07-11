"use client";

import { useQuery } from "@tanstack/react-query";
import { fetchDocumentData } from "@/lib/mockData";
import { CloudUpload, ExternalLink, Database, ArrowRight, FileText, CheckCircle2, Edit } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import DocumentUploadZone from "@/components/DocumentUploadZone";

export default function DocumentHubPage() {
  const { data, isLoading } = useQuery({
    queryKey: ["documents"],
    queryFn: () => fetchDocumentData() as Promise<any>,
  });

  if (isLoading) {
    return <div className="flex items-center justify-center h-full">Loading Document Hub...</div>;
  }

  return (
    <div className="max-w-[1440px] mx-auto flex flex-col gap-8">
      <div className="flex flex-col gap-2">
        <h2 className="text-3xl font-semibold tracking-tight hidden md:block">Upload Pipeline</h2>
        <p className="text-muted-foreground max-w-3xl">Securely ingest course materials to build your semantic assessment base. Supported formats: PDF, DOCX, TXT.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column: Upload & Active Pipeline */}
        <div className="lg:col-span-7 flex flex-col gap-6">
          
          {/* Drop Zone */}
          <DocumentUploadZone />

          {/* Active Pipeline List */}
          <Card>
            <CardHeader className="py-4 border-b flex flex-row items-center justify-between">
              <CardTitle className="text-sm font-medium uppercase tracking-wider text-muted-foreground">Active Ingestion</CardTitle>
              <Badge variant="secondary">3 Files Processing</Badge>
            </CardHeader>
            <CardContent className="p-4 flex flex-col gap-4">
              {data.activePipeline.map((item: any, idx: number) => (
                <div key={item.id} className="relative pl-6 pb-2 border-l last:border-0 ml-2">
                  <div className={`absolute w-3 h-3 ${item.bg} rounded-full -left-[6.5px] top-2 border-2 border-background`}></div>
                  
                  <div className={`rounded-md p-3 flex justify-between items-start border ${item.progress === 100 ? 'bg-muted/30 opacity-70' : 'bg-muted/10'}`}>
                    <div className="flex gap-3">
                      {item.progress === 100 ? (
                        <CheckCircle2 className="h-5 w-5 text-muted-foreground mt-0.5" />
                      ) : (
                        <FileText className="h-5 w-5 text-muted-foreground mt-0.5" />
                      )}
                      <div>
                        <p className={`text-sm font-medium ${item.progress === 100 ? 'line-through text-muted-foreground' : 'text-foreground'}`}>{item.name}</p>
                        {item.progress < 100 && <p className="text-xs text-muted-foreground mt-0.5">{item.status}</p>}
                      </div>
                    </div>
                    {item.progress < 100 ? (
                      <span className={`text-sm font-medium ${item.color}`}>{item.progress}%</span>
                    ) : (
                      <CheckCircle2 className="h-5 w-5 text-green-500" />
                    )}
                  </div>
                  
                  {item.progress < 100 && (
                    <div className="h-1 w-full bg-muted mt-2 rounded-full overflow-hidden">
                      <div className={`h-full ${item.bg}`} style={{ width: `${item.progress}%` }}></div>
                    </div>
                  )}
                </div>
              ))}
            </CardContent>
          </Card>
        </div>

        {/* Right Column: Context/Metadata */}
        <div className="lg:col-span-5 flex flex-col gap-6">
          <Card className="flex flex-col h-full">
            <CardHeader className="py-4 border-b flex flex-row items-center justify-between">
              <CardTitle className="text-sm font-medium uppercase tracking-wider text-muted-foreground">Latest Ingestion Preview</CardTitle>
              <Button variant="ghost" size="icon" className="h-6 w-6"><ExternalLink className="h-4 w-4" /></Button>
            </CardHeader>
            <CardContent className="p-4 flex-1 flex flex-col">
              <div className="flex-1 bg-muted/30 border rounded-md p-6 relative overflow-hidden group">
                <div className="absolute inset-0 bg-gradient-to-b from-transparent to-background/80 pointer-events-none z-10"></div>
                <div className="font-serif text-[15px] leading-relaxed opacity-80">
                  <strong>Course Description:</strong><br/>
                  This course provides a rigorous introduction to classical mechanics and thermodynamics. Emphasis is placed on problem-solving techniques and the fundamental principles underlying physical phenomena. 
                  <br/><br/>
                  <strong>Learning Objectives (CO1-CO4):</strong>
                  <ul className="list-disc pl-5 mt-2 space-y-1">
                    <li>Apply Newton's laws to complex kinematic systems.</li>
                    <li>Analyze thermodynamic cycles and compute efficiency.</li>
                  </ul>
                </div>
                <div className="absolute bottom-4 left-0 w-full flex justify-center z-20 opacity-0 group-hover:opacity-100 transition-opacity">
                  <Badge className="shadow-md cursor-pointer">View Full Extracted Text</Badge>
                </div>
              </div>
              <div className="mt-4 flex gap-2 flex-wrap">
                <Badge variant="outline" className="bg-muted text-muted-foreground gap-1"><FileText className="h-3 w-3" /> Classical Mechanics</Badge>
                <Badge variant="outline" className="bg-muted text-muted-foreground gap-1"><FileText className="h-3 w-3" /> Core Logic</Badge>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Data Grid: Question Bank Sneak Peek */}
      <Card>
        <CardHeader className="bg-muted/30 border-b py-4 flex flex-row items-center justify-between">
          <div className="flex items-center gap-2">
            <Database className="h-5 w-5 text-muted-foreground" />
            <CardTitle className="text-sm font-medium uppercase tracking-wider">Generated Entities Sandbox</CardTitle>
          </div>
          <Button variant="link" className="h-auto p-0 text-primary gap-1">
            View All <ArrowRight className="h-4 w-4" />
          </Button>
        </CardHeader>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow className="bg-muted/50 hover:bg-muted/50">
                <TableHead className="w-16 text-center">ID</TableHead>
                <TableHead>Extracted Concept</TableHead>
                <TableHead>Source File</TableHead>
                <TableHead className="w-32">Taxonomy</TableHead>
                <TableHead className="w-24 text-center">Action</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {data.sandboxEntities.map((entity: any) => (
                <TableRow key={entity.id} className="hover:bg-muted/50">
                  <TableCell className="text-center text-muted-foreground text-xs">{entity.id}</TableCell>
                  <TableCell className="font-medium">{entity.concept}</TableCell>
                  <TableCell className="text-sm text-muted-foreground">{entity.source}</TableCell>
                  <TableCell>
                    <Badge variant="secondary">{entity.taxonomy}</Badge>
                  </TableCell>
                  <TableCell className="text-center">
                    <Button variant="ghost" size="icon" className="h-8 w-8 text-muted-foreground">
                      <Edit className="h-4 w-4" />
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

    </div>
  );
}
