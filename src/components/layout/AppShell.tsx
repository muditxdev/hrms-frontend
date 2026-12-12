"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  LayoutDashboard,
  Users,
  CalendarCheck,
  CalendarOff,
  Bot,
  Settings,
  LogOut,
  PanelLeftClose,
  PanelLeftOpen,
  Menu,
  Bell,
  Search,
  Building2,
  ChevronsUpDown,
} from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";
import {
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { Skeleton } from "@/components/ui/skeleton";
import { ThemeToggle } from "./ThemeToggle";

interface NavItem {
  label: string;
  href: string;
  icon: React.ComponentType<{ className?: string }>;
  adminOnly?: boolean;
}

const navItems: NavItem[] = [
  { label: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
  { label: "Employees", href: "/employees", icon: Users, adminOnly: true },
  { label: "Attendance", href: "/attendance", icon: CalendarCheck },
  { label: "Leave Management", href: "/leaves", icon: CalendarOff },
  { label: "AI HR Assistant", href: "/assistant", icon: Bot },
  { label: "Settings", href: "/settings", icon: Settings },
];

const routeTitles: Record<string, string> = {
  "/dashboard": "Dashboard",
  "/employees": "Employees",
  "/attendance": "Attendance",
  "/leaves": "Leave Management",
  "/assistant": "AI HR Assistant",
  "/settings": "Settings",
};

export function AppShell({ children }: { children: React.ReactNode }) {
  const { user, loading, isAdmin, logout } = useAuth();
  const pathname = usePathname();
  const router = useRouter();
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [commandOpen, setCommandOpen] = useState(false);
  const [logoutOpen, setLogoutOpen] = useState(false);

  useEffect(() => {
    if (!loading && !user) {
      router.replace("/login");
    }
  }, [loading, user, router]);

  useEffect(() => {
    const down = (e: KeyboardEvent) => {
      if (e.key === "k" && (e.metaKey || e.ctrlKey)) {
        e.preventDefault();
        setCommandOpen((open) => !open);
      }
    };
    document.addEventListener("keydown", down);
    return () => document.removeEventListener("keydown", down);
  }, []);

  const visibleNav = navItems.filter((item) => !item.adminOnly || isAdmin);

  const currentBase = "/" + (pathname.split("/")[1] || "dashboard");
  const currentTitle = routeTitles[currentBase] || "HRMS";

  const initials = user?.name
    ? user.name
        .split(" ")
        .map((n) => n[0])
        .join("")
        .slice(0, 2)
        .toUpperCase()
    : "PF";

  if (loading || !user) {
    return (
      <div className="flex min-h-screen bg-background">
        <div className="hidden md:flex w-60 flex-col border-r border-border p-4 gap-4">
          <Skeleton className="h-8 w-36" />
          <Separator />
          <div className="space-y-2">
            {Array.from({ length: 6 }).map((_, i) => (
              <Skeleton key={i} className="h-8 w-full" />
            ))}
          </div>
        </div>
        <div className="flex-1 flex flex-col">
          <div className="h-14 border-b border-border px-6 flex items-center justify-between">
            <Skeleton className="h-5 w-40" />
            <Skeleton className="h-8 w-28" />
          </div>
          <div className="p-6 space-y-6">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {Array.from({ length: 4 }).map((_, i) => (
                <Skeleton key={i} className="h-28 w-full" />
              ))}
            </div>
            <Skeleton className="h-72 w-full" />
          </div>
        </div>
      </div>
    );
  }

  const SidebarContent = ({ isMobile = false }: { isMobile?: boolean }) => {
    const isCollapsed = collapsed && !isMobile;

    return (
      <div className="flex h-full flex-col justify-between">
        <div>
          <div
            className={cn(
              "flex h-14 items-center border-b border-sidebar-border px-4",
              isCollapsed ? "justify-center px-2" : "justify-start"
            )}
          >
            <Link
              href="/dashboard"
              className="flex items-center gap-2.5 font-semibold tracking-tight text-sidebar-foreground cursor-pointer"
              onClick={() => isMobile && setMobileOpen(false)}
            >
              <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md bg-primary text-primary-foreground">
                <Building2 className="h-3.5 w-3.5" />
              </div>
              {!isCollapsed && <span className="text-sm font-semibold">HRMS</span>}
            </Link>
          </div>

          <div className="p-3">
            {!isCollapsed && (
              <p className="px-2.5 pb-1.5 text-[11px] font-medium uppercase tracking-wider text-muted-foreground/80">
                Workspace
              </p>
            )}
            <nav className="flex flex-col gap-0.5" aria-label="Primary Navigation">
              {visibleNav.map((item) => {
                const Icon = item.icon;
                const active = pathname === item.href || pathname.startsWith(item.href + "/");
                const linkEl = (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => isMobile && setMobileOpen(false)}
                    className={cn(
                      "flex items-center gap-2.5 rounded-md px-2.5 py-2 text-[13px] transition-colors cursor-pointer",
                      active
                        ? "bg-sidebar-accent text-sidebar-accent-foreground font-medium border border-border/70 shadow-2xs"
                        : "text-muted-foreground font-normal hover:bg-sidebar-accent/60 hover:text-sidebar-accent-foreground border border-transparent",
                      isCollapsed && "justify-center px-2"
                    )}
                  >
                    <Icon className={cn("h-4 w-4 shrink-0", active ? "text-foreground" : "text-muted-foreground")} />
                    {!isCollapsed && <span>{item.label}</span>}
                  </Link>
                );

                if (isCollapsed) {
                  return (
                    <Tooltip key={item.href}>
                      <TooltipTrigger render={linkEl} />
                      <TooltipContent side="right" sideOffset={8}>
                        {item.label}
                      </TooltipContent>
                    </Tooltip>
                  );
                }

                return linkEl;
              })}
            </nav>
          </div>
        </div>

        <div className="p-3 border-t border-sidebar-border">
          <DropdownMenu>
            {isCollapsed ? (
              <Tooltip>
                <TooltipTrigger
                  render={
                    <DropdownMenuTrigger
                      render={
                        <Button
                          variant="ghost"
                          size="icon"
                          className="w-full h-10"
                          aria-label="User profile"
                        >
                          <Avatar className="h-7 w-7 border border-border">
                            <AvatarFallback className="text-xs font-medium bg-muted text-foreground">
                              {initials}
                            </AvatarFallback>
                          </Avatar>
                        </Button>
                      }
                    />
                  }
                />
                <TooltipContent side="right" sideOffset={8}>
                  {user.name} ({user.role})
                </TooltipContent>
              </Tooltip>
            ) : (
              <DropdownMenuTrigger
                render={
                  <Button
                    variant="ghost"
                    className="w-full h-11 justify-between px-2 hover:bg-sidebar-accent"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <Avatar className="h-7 w-7 shrink-0 border border-border">
                        <AvatarFallback className="text-xs font-medium bg-muted text-foreground">
                          {initials}
                        </AvatarFallback>
                      </Avatar>
                      <div className="flex flex-col items-start text-left min-w-0">
                        <span className="text-xs font-medium leading-none truncate max-w-[125px]">
                          {user.name}
                        </span>
                        <span className="text-[11px] text-muted-foreground leading-tight mt-0.5">
                          {user.role}
                        </span>
                      </div>
                    </div>
                    <ChevronsUpDown className="h-3.5 w-3.5 shrink-0 text-muted-foreground" />
                  </Button>
                }
              />
            )}
            <DropdownMenuContent
              side={isCollapsed ? "right" : "top"}
              align={isCollapsed ? "end" : "start"}
              sideOffset={8}
              className="w-56"
            >
              <DropdownMenuGroup>
                <DropdownMenuLabel>
                  <div className="flex flex-col space-y-1">
                    <p className="text-sm font-medium leading-none">{user.name}</p>
                    <p className="text-xs text-muted-foreground truncate">{user.email}</p>
                  </div>
                </DropdownMenuLabel>
              </DropdownMenuGroup>
              <DropdownMenuSeparator />
              <DropdownMenuItem
                onClick={() => {
                  if (isMobile) setMobileOpen(false);
                  router.push("/settings");
                }}
              >
                <Settings className="mr-2 h-4 w-4" />
                <span>Account &amp; Settings</span>
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem onClick={() => setLogoutOpen(true)}>
                <LogOut className="mr-2 h-4 w-4" />
                <span>Logout</span>
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>
    );
  };

  return (
    <div className="flex min-h-screen bg-background text-foreground">
      {/* Desktop Sidebar */}
      <aside
        className={cn(
          "hidden md:flex flex-col border-r border-sidebar-border bg-sidebar transition-all duration-200 shrink-0",
          collapsed ? "w-[60px]" : "w-60"
        )}
      >
        <SidebarContent />
      </aside>

      {/* Main Content Area */}
      <div className="flex flex-1 flex-col min-w-0">
        {/* Top Header */}
        <header className="sticky top-0 z-30 flex h-14 items-center justify-between gap-4 border-b border-border bg-background/95 backdrop-blur px-4 md:px-6">
          <div className="flex items-center gap-3 min-w-0">
            {/* Mobile Sidebar Trigger */}
            <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
              <SheetTrigger
                render={
                  <Button variant="outline" size="icon" className="md:hidden h-9 w-9" aria-label="Open menu">
                    <Menu className="h-4 w-4" />
                  </Button>
                }
              />
              <SheetContent side="left" className="w-64 p-0 bg-sidebar">
                <SheetHeader className="sr-only">
                  <SheetTitle>HRMS Navigation</SheetTitle>
                </SheetHeader>
                <SidebarContent isMobile />
              </SheetContent>
            </Sheet>

            {/* Desktop Sidebar Toggle */}
            <Button
              variant="ghost"
              size="icon-sm"
              className="hidden md:inline-flex text-muted-foreground hover:text-foreground"
              onClick={() => setCollapsed(!collapsed)}
              aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
            >
              {collapsed ? <PanelLeftOpen className="h-4 w-4" /> : <PanelLeftClose className="h-4 w-4" />}
            </Button>

            <div className="min-w-0">
              <Breadcrumb className="hidden sm:block">
                <BreadcrumbList>
                  <BreadcrumbItem>
                    <BreadcrumbLink render={<Link href="/dashboard">HRMS</Link>} />
                  </BreadcrumbItem>
                  <BreadcrumbSeparator />
                  <BreadcrumbItem>
                    <BreadcrumbPage>{currentTitle}</BreadcrumbPage>
                  </BreadcrumbItem>
                </BreadcrumbList>
              </Breadcrumb>
              <h1 className="text-base sm:text-lg font-semibold tracking-tight truncate sm:hidden">
                {currentTitle}
              </h1>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {/* Quick Search */}
            <Button
              variant="outline"
              className="hidden sm:flex items-center gap-2 text-muted-foreground h-9 px-3 text-xs"
              onClick={() => setCommandOpen(true)}
            >
              <Search className="h-3.5 w-3.5" />
              <span>Quick jump...</span>
              <kbd className="pointer-events-none ml-2 inline-flex h-5 select-none items-center gap-1 rounded border bg-muted px-1.5 font-mono text-[10px] font-medium">
                Ctrl K
              </kbd>
            </Button>

            {/* Notifications */}
            <DropdownMenu>
              <DropdownMenuTrigger
                render={
                  <Button variant="outline" size="icon" className="h-9 w-9 relative" aria-label="Notifications">
                    <Bell className="h-4 w-4" />
                  </Button>
                }
              />
              <DropdownMenuContent align="end" className="w-72">
                <DropdownMenuGroup>
                  <DropdownMenuLabel className="flex items-center justify-between">
                    <span>Notifications</span>
                    <Badge variant="secondary" className="text-[10px]">
                      {user.role}
                    </Badge>
                  </DropdownMenuLabel>
                </DropdownMenuGroup>
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={() => router.push("/leaves")} className="flex flex-col items-start gap-1 py-2">
                  <span className="text-xs font-medium">Leave Management</span>
                  <span className="text-xs text-muted-foreground">
                    {isAdmin
                      ? "Review pending employee leave requests."
                      : "Check status of your submitted leave requests."}
                  </span>
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => router.push("/attendance")} className="flex flex-col items-start gap-1 py-2">
                  <span className="text-xs font-medium">Attendance Overview</span>
                  <span className="text-xs text-muted-foreground">
                    {isAdmin ? "Mark or review daily attendance records." : "View your monthly attendance summary."}
                  </span>
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>

            <ThemeToggle />
          </div>
        </header>

        {/* Page Body */}
        <main className="flex-1 p-4 md:p-6 lg:p-8 max-w-7xl w-full mx-auto">{children}</main>
      </div>

      {/* Command Palette */}
      <CommandDialog open={commandOpen} onOpenChange={setCommandOpen}>
        <CommandInput placeholder="Navigate to..." />
        <CommandList>
          <CommandEmpty>No results found.</CommandEmpty>
          <CommandGroup heading="Pages">
            {visibleNav.map((item) => {
              const Icon = item.icon;
              return (
                <CommandItem
                  key={item.href}
                  className="cursor-pointer"
                  onSelect={() => {
                    setCommandOpen(false);
                    router.push(item.href);
                  }}
                >
                  <Icon className="mr-2 h-4 w-4" />
                  <span>{item.label}</span>
                </CommandItem>
              );
            })}
          </CommandGroup>
        </CommandList>
      </CommandDialog>

      {/* Logout Confirmation */}
      <AlertDialog open={logoutOpen} onOpenChange={setLogoutOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Sign out of HRMS?</AlertDialogTitle>
            <AlertDialogDescription>
              You will be signed out of your current session and redirected to the login page.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => {
                setLogoutOpen(false);
                logout();
              }}
            >
              Sign out
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
