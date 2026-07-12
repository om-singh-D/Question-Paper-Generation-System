"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Slider } from "@/components/ui/slider";
import { Switch } from "@/components/ui/switch";
import { Terminal, Settings2, Play, Network, Search, Brain, CheckSquare } from "lucide-react";
import { ExamService } from "@/lib/api";

export default function GenerationLabPage() {
  const router = useRouter();
  const [isGenerating, setIsGenerating] = useState(false);
  const [temp, setTemp] = useState([0.4]);
  const [consoleLog, setConsoleLog] = useState<{time: string, level: string, msg: string}[]>([
    {time: "10:42:01.034", level: "INFO", msg: "Orchestrator initialized. Session ID: 9a8b7c6d"},
    {time: "10:42:01.102", level: "INFO", msg: "Loading context constraints from Blueprint: Physics_101_Midterm.yaml"},
  ]);
  const [subject, setSubject] = useState("physics");
  const [taxonomy, setTaxonomy] = useState("bloom");

  const addLog = (level: string, msg: string) => {
    setConsoleLog(prev => [...prev, {time: new Date().toLocaleTimeString(), level, msg}]);
  };

  const intervalRef = React.useRef<NodeJS.Timeout | null>(null);

  React.useEffect(() => {
    // Cleanup interval on unmount to prevent orphaned polling loops
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, []);

  const handleGenerate = async () => {
    setIsGenerating(true);
    addLog("INFO", "Handing off to Generator node...");
    
    try {
      const result = await ExamService.generatePaper({
        courseCode: subject,
        totalMarks: 100,
        difficulty: temp[0] > 0.5 ? "Creative" : "Balanced",
        taxonomy: taxonomy
      });
      
      addLog("SUCCESS", result.message || "Multi-agent generation pipeline initiated.");
      addLog("INFO", `DEBUG RESULT: ${JSON.stringify(result)}`);

      // Poll status
      intervalRef.current = setInterval(async () => {
        if (!result || !result.paperId) {
          if (intervalRef.current) clearInterval(intervalRef.current);
          setIsGenerating(false);
          addLog("ERROR", "Invalid response from server: missing paperId.");
          return;
        }

        try {
          const statusData = await ExamService.getPaperStatus(result.paperId);
          addLog("INFO", `Status: ${statusData.status}`);
          
          if (statusData.status === "Complete") {
            if (intervalRef.current) clearInterval(intervalRef.current);
            setIsGenerating(false);
            addLog("SUCCESS", "Generation Complete! Redirecting...");
            setTimeout(() => {
              router.push("/preview");
            }, 1000);
          } else if (statusData.status === "Error" || statusData.status === "Unknown") {
            if (intervalRef.current) clearInterval(intervalRef.current);
            setIsGenerating(false);
            addLog("ERROR", `Pipeline halted. Server returned status: ${statusData.status}`);
          }
        } catch (e) {
          console.error(e);
          if (intervalRef.current) clearInterval(intervalRef.current);
          setIsGenerating(false);
          addLog("ERROR", "Failed to check status. Check network connection.");
        }
      }, 2000);

    } catch (error) {
      console.error(error);
      addLog("ERROR", "Pipeline failed to start.");
      setIsGenerating(false);
    }
  };

  return (
    <div className="max-w-[1440px] mx-auto grid grid-cols-1 lg:grid-cols-12 gap-6">
      <div className="col-span-12 flex justify-between items-center mb-2">
        <h2 className="text-3xl font-semibold tracking-tight">Generation Lab</h2>
        <Button onClick={handleGenerate} disabled={isGenerating} className="gap-2 bg-primary">
          <Play className="h-4 w-4" />
          {isGenerating ? "Running Pipeline..." : "Run Pipeline"}
        </Button>
      </div>

      {/* Left Column: Topology & Console (8 cols) */}
      <div className="col-span-12 lg:col-span-8 flex flex-col gap-6">
        {/* Agent Topology Diagram */}
        <Card className="overflow-hidden">
          <CardHeader className="bg-muted/30 border-b py-3 flex flex-row items-center justify-between">
            <CardTitle className="text-lg font-medium flex items-center gap-2">
              <Network className="h-5 w-5" /> Multi-Agent Topology
            </CardTitle>
            <span className="bg-muted px-2 py-1 rounded text-xs font-mono text-muted-foreground border">v3.2.1-stable</span>
          </CardHeader>
          <CardContent className="p-8 relative flex items-center justify-center min-h-[300px] bg-card">
            {/* Blueprint grid background */}
            <div className="absolute inset-0 opacity-[0.03]" style={{ backgroundImage: "radial-gradient(#000 1px, transparent 1px)", backgroundSize: "16px 16px" }}></div>
            
            {/* Architectural Diagram */}
            <div className="relative z-10 w-full max-w-2xl flex flex-col items-center gap-12">
              {/* Orchestrator */}
              <div className="border-2 border-primary bg-background px-6 py-3 rounded-md shadow-sm relative z-20 w-48 text-center">
                <div className="flex items-center justify-center gap-2 mb-1 text-primary">
                  <Network className="h-5 w-5" />
                  <span className="text-[11px] font-bold uppercase tracking-widest">Orchestrator</span>
                </div>
                <div className="font-mono text-[10px] text-muted-foreground">main_controller_01</div>
              </div>

              {/* Connector Lines (simplified with borders for now) */}
              <div className="absolute top-[60px] w-full h-[60px] z-10 flex justify-center">
                <svg height="100%" preserveAspectRatio="none" width="100%">
                  <path d="M 50% 0 L 50% 60" fill="none" stroke="currentColor" strokeWidth="1.5" className="text-border" />
                  <path d="M 50% 30 L 20% 30 L 20% 60" fill="none" stroke="currentColor" strokeWidth="1.5" className="text-border" />
                  <path d="M 50% 30 L 80% 30 L 80% 60" fill="none" stroke="currentColor" strokeWidth="1.5" className="text-border" />
                </svg>
              </div>

              {/* Sub-Agents */}
              <div className="flex justify-between w-full relative z-20">
                <div className="border border-border bg-background px-4 py-3 rounded-md w-32 md:w-40 text-center relative">
                  <div className="absolute -top-1.5 left-1/2 transform -translate-x-1/2 w-3 h-3 bg-background border rounded-full"></div>
                  <div className="flex flex-col items-center gap-1 text-foreground">
                    <Search className="h-5 w-5 text-muted-foreground" />
                    <span className="text-xs font-medium">Extractor</span>
                  </div>
                </div>

                <div className="border-2 border-primary bg-background px-4 py-3 rounded-md w-32 md:w-40 text-center relative shadow-[0_0_15px_rgba(0,0,0,0.1)] dark:shadow-[0_0_15px_rgba(255,255,255,0.1)]">
                  <div className="absolute -top-1.5 left-1/2 transform -translate-x-1/2 w-3 h-3 bg-primary rounded-full flex items-center justify-center">
                    {isGenerating && <div className="w-1.5 h-1.5 bg-background rounded-full animate-pulse"></div>}
                  </div>
                  <div className="flex flex-col items-center gap-1 text-primary">
                    <Brain className="h-5 w-5" />
                    <span className="text-xs font-bold">Generator {isGenerating && "(Active)"}</span>
                  </div>
                </div>

                <div className="border border-border bg-background px-4 py-3 rounded-md w-32 md:w-40 text-center relative opacity-70">
                  <div className="absolute -top-1.5 left-1/2 transform -translate-x-1/2 w-3 h-3 bg-background border rounded-full"></div>
                  <div className="flex flex-col items-center gap-1 text-muted-foreground">
                    <CheckSquare className="h-5 w-5" />
                    <span className="text-xs font-medium">Validator</span>
                  </div>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Live Agent Console */}
        <Card className="bg-slate-950 border-slate-800 text-slate-300 flex flex-col h-[350px]">
          <CardHeader className="py-3 border-b border-slate-800 bg-slate-950 flex flex-row items-center justify-between">
            <div className="flex items-center gap-2 text-slate-400">
              <Terminal className="h-4 w-4" />
              <CardTitle className="text-xs font-mono uppercase tracking-wider">Live Agent Console</CardTitle>
            </div>
            <div className="flex gap-1.5">
              <div className="w-2.5 h-2.5 rounded-full bg-slate-700"></div>
              <div className="w-2.5 h-2.5 rounded-full bg-slate-700"></div>
              <div className="w-2.5 h-2.5 rounded-full bg-slate-700"></div>
            </div>
          </CardHeader>
          <CardContent className="p-4 overflow-y-auto font-mono text-[13px] leading-relaxed flex flex-col gap-2">
            {consoleLog.map((log, index) => (
              <div key={index} className="flex gap-2">
                <span className="text-slate-500 shrink-0">[{log.time}]</span> 
                <span className={`shrink-0 ${log.level === 'ERROR' ? 'text-red-400' : log.level === 'SUCCESS' ? 'text-green-400' : 'text-sky-400'}`}>{log.level}</span>
                <span>{log.msg}</span>
              </div>
            ))}
            {isGenerating && (
              <div className="flex items-center gap-2">
                <span className="text-slate-500 shrink-0">[{new Date().toLocaleTimeString()}]</span>
                <span className="text-sky-400 shrink-0">INFO</span>
                <span>Agent processing</span>
                <span className="inline-flex gap-1">
                  <span className="w-1 h-1 bg-slate-300 rounded-full animate-bounce"></span>
                  <span className="w-1 h-1 bg-slate-300 rounded-full animate-bounce" style={{ animationDelay: '150ms' }}></span>
                  <span className="w-1 h-1 bg-slate-300 rounded-full animate-bounce" style={{ animationDelay: '300ms' }}></span>
                </span>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Right Column: Config & Metrics (4 cols) */}
      <div className="col-span-12 lg:col-span-4 flex flex-col gap-6">
        <Card>
          <CardHeader className="bg-muted/30 border-b py-4 flex flex-row justify-between items-center">
            <CardTitle className="text-lg font-medium">Blueprint Config</CardTitle>
            <Settings2 className="h-5 w-5 text-muted-foreground" />
          </CardHeader>
          <CardContent className="p-6 flex flex-col gap-6">
            
            <div className="flex flex-col gap-3">
              <Label className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Subject</Label>
              <Select defaultValue="physics">
                <SelectTrigger><SelectValue placeholder="Select Subject" /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="physics">Physics</SelectItem>
                  <SelectItem value="math">Mathematics</SelectItem>
                  <SelectItem value="cs">Computer Science</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="flex flex-col gap-3">
              <Label className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Target Taxonomy</Label>
              <Select defaultValue="bloom">
                <SelectTrigger><SelectValue placeholder="Select Taxonomy" /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="bloom">Bloom's Taxonomy (Revised)</SelectItem>
                  <SelectItem value="webb">Webb's Depth of Knowledge</SelectItem>
                  <SelectItem value="custom">Custom Matrix</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="flex flex-col gap-3 mt-2">
              <div className="flex justify-between items-end">
                <Label className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Creativity Variance (Temp)</Label>
                <span className="font-mono text-xs text-muted-foreground">{temp[0]}</span>
              </div>
              <Slider 
                value={temp} 
                onValueChange={setTemp} 
                max={1} 
                step={0.1} 
                className="my-2"
              />
              <div className="flex justify-between font-mono text-[10px] text-muted-foreground">
                <span>Deterministic (0.0)</span>
                <span>Creative (1.0)</span>
              </div>
            </div>

            <div className="border-t my-2"></div>

            <div className="flex flex-col gap-5">
              <div className="flex items-center justify-between">
                <div className="flex flex-col gap-1">
                  <Label className="text-sm font-bold">Strict Source Grounding</Label>
                  <span className="text-xs text-muted-foreground">Prevent out-of-context hallucinations.</span>
                </div>
                <Switch defaultChecked />
              </div>
              <div className="flex items-center justify-between">
                <div className="flex flex-col gap-1">
                  <Label className="text-sm font-bold">Auto-Validate Drafts</Label>
                  <span className="text-xs text-muted-foreground">Run validator agent immediately.</span>
                </div>
                <Switch />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
