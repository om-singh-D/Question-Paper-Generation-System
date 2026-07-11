"use client";

import { History, RefreshCw, Download, Settings, Lightbulb, AlertTriangle, CheckCircle, ChevronRight, FileText } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

export default function PaperPreviewPage() {
  return (
    <div className="flex flex-col h-[calc(100vh-4rem)] -m-6 max-w-[1440px] mx-auto w-full">
      {/* Editor Toolbar */}
      <div className="bg-background border-b h-14 px-6 flex items-center justify-between sticky top-0 z-20 flex-shrink-0">
        <div className="flex items-center gap-4">
          <h2 className="text-lg font-medium">Final_Exam_PHYS101_v3.pdf</h2>
          <Badge variant="secondary" className="font-mono text-xs">Draft</Badge>
        </div>
        <div className="flex items-center gap-3">
          <Button variant="ghost" size="sm" className="gap-2 text-muted-foreground hidden md:flex">
            <History className="h-4 w-4" /> Version History
          </Button>
          <Button variant="ghost" size="sm" className="gap-2 text-muted-foreground hidden md:flex">
            <RefreshCw className="h-4 w-4" /> Regenerate Section
          </Button>
          <div className="w-px h-6 bg-border mx-2 hidden md:block"></div>
          <Button variant="outline" size="sm" className="gap-2 border-primary text-primary hover:bg-primary/10">
            <Download className="h-4 w-4" /> Export PDF
          </Button>
        </div>
      </div>

      {/* Workspace Layout */}
      <div className="flex-1 flex overflow-hidden">
        {/* Document Canvas Area */}
        <div className="flex-1 bg-muted/30 overflow-y-auto relative p-4 md:p-8 flex justify-center">
          
          {/* Paper Sheet (A4 Proportion roughly) */}
          <div className="bg-white dark:bg-card w-full max-w-[800px] min-h-[1131px] border shadow-md p-8 md:p-[48px] my-4 relative text-foreground">
            {/* Document Header */}
            <div className="border-b-2 border-primary pb-4 mb-8 text-center">
              <h1 className="text-2xl font-bold uppercase tracking-wider mb-2">Department of Physics</h1>
              <p className="text-lg text-muted-foreground">Midterm Examination - Fall 2024</p>
              <p className="text-base text-muted-foreground mt-2">Course: PHYS 101 - Classical Mechanics</p>
            </div>

            {/* Instructions */}
            <div className="mb-8 text-[15px] text-muted-foreground italic border p-4 bg-muted/10">
              <p>Instructions: Attempt all questions. Show all working clearly. Programmable calculators are not permitted. Total time: 120 minutes.</p>
            </div>

            {/* Question 1 */}
            <div className="mb-10 relative group">
              {/* Accent bar indicating active/focus state */}
              <div className="absolute -left-[48px] top-0 bottom-0 w-[4px] bg-secondary opacity-0 group-hover:opacity-100 transition-opacity hidden md:block"></div>
              
              <div className="flex gap-4 text-base">
                <span className="font-bold">1.</span>
                <div className="flex-1">
                  <p className="mb-4">A projectile is launched from the edge of a cliff of height <span className="italic">h</span> with an initial velocity <span className="italic">v₀</span> at an angle <span className="italic">θ</span> above the horizontal. Air resistance is negligible.</p>
                  
                  <div className="pl-4 space-y-4">
                    <div className="flex gap-4">
                      <span>(a)</span>
                      <div className="flex-1">
                        <p>Derive an expression for the time <span className="italic">t</span> it takes for the projectile to reach the ground in terms of <span className="italic">h, v₀, θ</span>, and <span className="italic">g</span>. <span className="float-right text-muted-foreground text-sm">[5 marks]</span></p>
                      </div>
                    </div>
                    <div className="flex gap-4">
                      <span>(b)</span>
                      <div className="flex-1">
                        <p>If <span className="italic">h</span> = 50 m, <span className="italic">v₀</span> = 20 m/s, and <span className="italic">θ</span> = 30°, calculate the horizontal distance traveled by the projectile before striking the ground. <span className="float-right text-muted-foreground text-sm">[5 marks]</span></p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Question 2 */}
            <div className="mb-10 relative group">
              <div className="absolute -left-[48px] top-0 bottom-0 w-[4px] bg-secondary opacity-0 group-hover:opacity-100 transition-opacity hidden md:block"></div>
              <div className="flex gap-4 text-base">
                <span className="font-bold">2.</span>
                <div className="flex-1">
                  <p className="mb-4">Consider a solid cylinder of mass <span className="italic">M</span> and radius <span className="italic">R</span> rolling without slipping down an inclined plane of angle <span className="italic">α</span>.</p>
                  <div className="pl-4 space-y-4">
                    <div className="flex gap-4">
                      <span>(a)</span>
                      <div className="flex-1">
                        <p>Using energy methods, find the velocity of the center of mass of the cylinder after it has descended a vertical distance <span className="italic">H</span>. <span className="float-right text-muted-foreground text-sm">[8 marks]</span></p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Right Sidebar: Metadata & Review */}
        <div className="w-80 bg-background border-l flex-col hidden lg:flex">
          <Tabs defaultValue="review" className="w-full flex-1 flex flex-col">
            <TabsList className="w-full h-12 rounded-none border-b bg-transparent p-0 justify-start">
              <TabsTrigger value="review" className="flex-1 rounded-none data-[state=active]:border-b-2 data-[state=active]:border-primary data-[state=active]:shadow-none">Quality Review</TabsTrigger>
              <TabsTrigger value="co" className="flex-1 rounded-none data-[state=active]:border-b-2 data-[state=active]:border-primary data-[state=active]:shadow-none">CO Mapping</TabsTrigger>
            </TabsList>
            
            <div className="flex-1 overflow-y-auto">
              <TabsContent value="review" className="m-0 p-6 flex flex-col gap-6">
                {/* AI Insight Card */}
                <Card className="bg-muted/30">
                  <CardContent className="p-4">
                    <div className="flex items-start gap-3 mb-2">
                      <Lightbulb className="h-5 w-5 text-amber-500" />
                      <h3 className="text-sm font-bold">Difficulty Analysis</h3>
                    </div>
                    <p className="text-xs text-muted-foreground leading-relaxed">
                      The current exam composition skews slightly higher in difficulty compared to historical averages for PHYS 101. Question 2(a) requires multi-step synthesis.
                    </p>
                    <div className="mt-4 flex gap-2">
                      <Badge variant="secondary" className="text-[10px] uppercase tracking-wide">Cognitive Load: High</Badge>
                    </div>
                  </CardContent>
                </Card>

                {/* Item Review List */}
                <div>
                  <h4 className="text-sm font-bold text-muted-foreground uppercase tracking-wider mb-4 border-b pb-2">Item Feedback</h4>
                  <div className="space-y-4">
                    {/* Feedback Item 1 */}
                    <div className="border-l-2 border-destructive pl-3 cursor-pointer hover:bg-muted/50 transition-colors p-2 -ml-2 rounded-r-md">
                      <div className="flex justify-between items-center mb-1">
                        <span className="text-sm font-bold">Q1. Projectile Motion</span>
                        <AlertTriangle className="h-4 w-4 text-destructive" />
                      </div>
                      <p className="text-xs text-muted-foreground">The wording in part (a) is ambiguous regarding initial coordinate origin. Consider specifying "relative to the base of the cliff".</p>
                    </div>

                    {/* Feedback Item 2 */}
                    <div className="border-l-2 border-primary pl-3 cursor-pointer hover:bg-muted/50 transition-colors p-2 -ml-2 rounded-r-md">
                      <div className="flex justify-between items-center mb-1">
                        <span className="text-sm font-bold">Q2. Rolling Cylinder</span>
                        <CheckCircle className="h-4 w-4 text-muted-foreground" />
                      </div>
                      <p className="text-xs text-muted-foreground">Well aligned with Learning Objective 4.2. Clear and concise phrasing.</p>
                    </div>
                  </div>
                </div>
              </TabsContent>
              <TabsContent value="co" className="m-0 p-6">
                <p className="text-sm text-muted-foreground">Course Outcome mapping details will appear here.</p>
              </TabsContent>
            </div>
          </Tabs>

          {/* Sidebar Footer Action */}
          <div className="p-4 border-t bg-muted/20">
            <Button className="w-full">Approve Document</Button>
          </div>
        </div>
      </div>
    </div>
  );
}
