"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Compass,
  LayoutDashboard,
  NotebookText,
  Settings2,
  Store,
  ClipboardList,
} from "lucide-react";

import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
  SidebarInset,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarProvider,
  SidebarTrigger,
} from "@/components/ui/sidebar";
import { APP_NAME, DEMO_BANNER } from "@/lib/ui/digipals-data";

type AppShellProps = {
  children: React.ReactNode;
};

const navigationItems = [
  {
    href: "/",
    label: "ダッシュボード",
    icon: LayoutDashboard,
    active: (pathname: string) => pathname === "/",
  },
  {
    href: "/plans",
    label: "計画一覧",
    icon: ClipboardList,
    active: (pathname: string) => pathname.startsWith("/plans"),
  },
  {
    href: "/venues",
    label: "店候補",
    icon: Store,
    active: (pathname: string) => pathname.startsWith("/venues"),
  },
  {
    href: "/memories",
    label: "会食メモ",
    icon: NotebookText,
    active: (pathname: string) => pathname.startsWith("/memories"),
  },
  {
    href: "/settings",
    label: "設定",
    icon: Settings2,
    active: (pathname: string) => pathname.startsWith("/settings"),
  },
] as const;

function getCurrentSection(pathname: string) {
  return navigationItems.find((item) => item.active(pathname))?.label ?? APP_NAME;
}

export function AppShell({ children }: AppShellProps) {
  const pathname = usePathname();
  const currentSection = getCurrentSection(pathname);

  return (
    <SidebarProvider>
      <Sidebar collapsible="icon" variant="floating">
        <SidebarHeader className="px-3 pt-3">
          <Link
            href="/"
            className="flex items-center gap-3 rounded-2xl border border-sidebar-border/70 bg-sidebar-accent/70 px-3 py-3 text-sidebar-foreground transition-colors hover:bg-sidebar-accent"
          >
            <div className="flex size-10 items-center justify-center rounded-2xl bg-sidebar-primary text-sidebar-primary-foreground">
              <Compass className="size-5" />
            </div>
            <span className="font-semibold tracking-tight">{APP_NAME}</span>
          </Link>
        </SidebarHeader>
        <SidebarContent className="px-2 py-2">
          <SidebarMenu>
            {navigationItems.map((item) => (
              <SidebarMenuItem key={item.href}>
                <SidebarMenuButton asChild isActive={item.active(pathname)} size="lg">
                  <Link href={item.href}>
                    <item.icon className="size-4" />
                    <span>{item.label}</span>
                  </Link>
                </SidebarMenuButton>
              </SidebarMenuItem>
            ))}
          </SidebarMenu>
        </SidebarContent>
        <SidebarFooter className="px-3 pb-3">
          <div className="flex items-center justify-between rounded-2xl border border-sidebar-border/70 bg-sidebar-accent/70 px-3 py-3">
            <div className="flex items-center gap-3">
              <Avatar>
                <AvatarFallback>佐藤</AvatarFallback>
              </Avatar>
              <span className="text-sm font-medium text-sidebar-foreground">
                佐藤 美咲
              </span>
            </div>
            <Button asChild size="icon-sm" variant="ghost">
              <Link href="/settings" aria-label="設定">
                <Settings2 className="size-4" />
              </Link>
            </Button>
          </div>
        </SidebarFooter>
      </Sidebar>
      <SidebarInset className="min-h-svh bg-transparent">
        <header className="sticky top-0 z-20 border-b border-border/60 bg-background/75 backdrop-blur-xl">
          <div className="mx-auto flex max-w-7xl items-center gap-3 px-4 py-3 sm:px-6 lg:px-8">
            <SidebarTrigger />
            <div className="min-w-0">
              <p className="text-sm font-medium text-muted-foreground">
                {currentSection}
              </p>
            </div>
          </div>
        </header>
        <div className="flex-1">
          <div className="mx-auto flex max-w-7xl flex-col gap-6 px-4 py-5 sm:px-6 lg:px-8">
            <div className="rounded-2xl border border-primary/20 bg-primary/5 px-4 py-3 text-center text-sm font-medium text-foreground shadow-sm">
              {DEMO_BANNER}
            </div>
            {children}
          </div>
        </div>
      </SidebarInset>
    </SidebarProvider>
  );
}
