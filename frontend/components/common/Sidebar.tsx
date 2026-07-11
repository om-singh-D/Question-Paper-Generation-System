"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { LayoutDashboard, Beaker, FileText, Eye, ChevronLeft, Menu } from "lucide-react";
import { cn } from "@/lib/utils";
import { useStore } from "@/store/useStore";
import { Button } from "@/components/ui/button";

const routes = [
  {
    label: "Dashboard",
    icon: LayoutDashboard,
    href: "/dashboard",
    color: "text-sky-500",
  },
  {
    label: "Generation Lab",
    icon: Beaker,
    href: "/generation",
    color: "text-violet-500",
  },
  {
    label: "Document Hub",
    icon: FileText,
    href: "/documents",
    color: "text-pink-700",
  },
  {
    label: "Paper Preview",
    icon: Eye,
    href: "/preview",
    color: "text-orange-700",
  },
];

export const Sidebar = () => {
  const pathname = usePathname();
  const { sidebarOpen, setSidebarOpen } = useStore();

  return (
    <div
      className={cn(
        "space-y-4 py-4 flex flex-col h-full bg-slate-900 text-white transition-all duration-300",
        sidebarOpen ? "w-72" : "w-20"
      )}
    >
      <div className="px-3 py-2 flex-1">
        <div className="flex items-center justify-between mb-14 pl-3">
          {sidebarOpen && (
            <Link href="/dashboard" className="flex items-center">
              <h1 className="text-2xl font-bold">EduAssess AI</h1>
            </Link>
          )}
          <Button
            variant="ghost"
            size="icon"
            onClick={() => setSidebarOpen(!sidebarOpen)}
            className="text-white hover:bg-white/10 mx-auto"
          >
            {sidebarOpen ? <ChevronLeft /> : <Menu />}
          </Button>
        </div>
        <div className="space-y-1">
          {routes.map((route) => (
            <Link
              key={route.href}
              href={route.href}
              className={cn(
                "text-sm group flex p-3 w-full justify-start font-medium cursor-pointer hover:text-white hover:bg-white/10 rounded-lg transition",
                pathname === route.href ? "text-white bg-white/10" : "text-zinc-400",
                !sidebarOpen && "justify-center"
              )}
            >
              <div className="flex items-center flex-1">
                <route.icon className={cn("h-5 w-5", route.color, sidebarOpen ? "mr-3" : "mr-0")} />
                {sidebarOpen && route.label}
              </div>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
};
