"use client";

import { useTheme } from "next-themes";
import { Button } from "@/components/ui/button";
import { Moon, Sun, Bell, User } from "lucide-react";
import { usePathname } from "next/navigation";

export const Header = () => {
  const { setTheme, theme } = useTheme();
  const pathname = usePathname();
  
  const getPageTitle = () => {
    const path = pathname.split('/')[1];
    if (!path) return "Overview";
    return path.charAt(0).toUpperCase() + path.slice(1).replace("-", " ");
  };

  return (
    <header className="h-16 border-b flex items-center justify-between px-6 bg-background">
      <div>
        <h2 className="text-lg font-semibold">{getPageTitle()}</h2>
      </div>
      <div className="flex items-center gap-4">
        <Button
          variant="ghost"
          size="icon"
          onClick={() => setTheme(theme === "light" ? "dark" : "light")}
        >
          <Sun className="h-5 w-5 rotate-0 scale-100 transition-all dark:-rotate-90 dark:scale-0" />
          <Moon className="absolute h-5 w-5 rotate-90 scale-0 transition-all dark:rotate-0 dark:scale-100" />
          <span className="sr-only">Toggle theme</span>
        </Button>
        <Button variant="ghost" size="icon">
          <Bell className="h-5 w-5 text-muted-foreground" />
        </Button>
        <Button variant="ghost" size="icon" className="rounded-full bg-primary/10">
          <User className="h-5 w-5 text-primary" />
        </Button>
      </div>
    </header>
  );
};
