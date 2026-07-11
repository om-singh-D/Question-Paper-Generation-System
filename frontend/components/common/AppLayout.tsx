"use client";

import { Sidebar } from "@/components/common/Sidebar";
import { Header } from "@/components/common/Header";
import { useStore } from "@/store/useStore";
import { cn } from "@/lib/utils";

export const AppLayout = ({ children }: { children: React.ReactNode }) => {
  const { sidebarOpen } = useStore();

  return (
    <div className="flex h-screen overflow-hidden bg-background">
      <Sidebar />
      <main className="flex-1 flex flex-col overflow-hidden">
        <Header />
        <div className="flex-1 overflow-y-auto p-6 bg-slate-50 dark:bg-zinc-950">
          {children}
        </div>
      </main>
    </div>
  );
};
