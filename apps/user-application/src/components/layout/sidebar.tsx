import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Building2, Check, ChevronDown, Home, Image, LayoutGrid, List, Menu, Users } from "lucide-react";
import { useNavigate, useRouterState } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { authClient } from "@/lib/auth-client";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";

interface NavigationItem {
  name: string;
  icon: React.ComponentType<{ className?: string }>;
  href: string;
  badge?: string | number;
}

interface NavigationGroup {
  name: string;
  items: NavigationItem[];
}

interface SidebarProps {
  className?: string;
}

export function Sidebar({ className }: SidebarProps) {
  const navigate = useNavigate();
  const routerState = useRouterState();
  const currentPath = routerState.location.pathname;
  const [isCollapsed, setIsCollapsed] = useState(false);
  const { data: userSession } = authClient.useSession();
  const { data: activeOrganization } = authClient.useActiveOrganization()
  const { data: organizations, isPending: orgsLoading, error: orgsError } = authClient.useListOrganizations()
  const activeOrganizationId: string | undefined = activeOrganization?.id;
  const userInitial = useMemo(() => (userSession?.user?.name?.[0] || userSession?.user?.email?.[0] || "U").toUpperCase(), [userSession]);

  async function handleSwitchOrg(orgId: string) {
    try {
      const { error } = await (authClient as any).organization.setActive({ organizationId: orgId });
      if (error) {
        console.error("Failed to set active organization", error);
        return;
      }
      window.location.reload();
    } catch (e) {
      console.error("Failed to set active organization", e);
    }
  }

  const navigationItems: NavigationItem[] = [
    {
      name: "Dashboard",
      icon: Home,
      href: "/app",
    },
    {
      name: "Screens",
      icon: LayoutGrid,
      href: "/app/screens",
    },
    {
      name: "Images",
      icon: Image,
      href: "/app/images",
    },
    {
      name: "Playlists",
      icon: List,
      href: "/app/playlists",
    }
  ];

  const navigationGroups: NavigationGroup[] = [];

  if(userSession?.user.role === "admin") {
    navigationGroups.push({
      name: "Settings",
      items: [
        {
          name: "Users",
          icon: Users,
          href: "/app/users",
        },{
          name: "Organization",
          icon: Building2,
          href: "/app/organization",
        }
      ]
    });
  }

  return (
    <>
      {/* Desktop Sidebar */}
      <div
        className={cn(
          "hidden lg:flex lg:flex-col lg:border-r lg:border-border lg:bg-background",
          isCollapsed ? "lg:w-16" : "lg:w-64",
          "transition-all duration-300 ease-in-out",
          className
        )}
      >
        <div className="flex h-16 items-center justify-between px-6 border-b border-border">
          {!isCollapsed && (
            <h1 className="text-xl font-semibold tracking-tight text-foreground">
              Dashboard
            </h1>
          )}
          <Button
            variant="ghost"
            size="icon"
            onClick={() => setIsCollapsed(!isCollapsed)}
            className="h-8 w-8"
          >
            <Menu className="h-4 w-4" />
          </Button>
        </div>

        <ScrollArea className="flex-1 px-3 py-4">
          <nav className="space-y-3">
            {/* Regular Navigation Items */}
            <div className="space-y-1">
              {navigationItems.map((item) => {
                const isActive = item.href === "/app" 
                  ? currentPath === "/app"
                  : currentPath === item.href || currentPath.startsWith(item.href + "/");
                
                return (
                  <Button
                    key={item.name}
                    variant={isActive ? "default" : "ghost"}
                    className={cn(
                      "w-full justify-start gap-3 h-10",
                      isCollapsed && "px-2 justify-center",
                      isActive && "bg-primary text-primary-foreground shadow-sm",
                      !isActive && "text-muted-foreground hover:text-foreground hover:bg-accent"
                    )}
                    onClick={() => navigate({ to: item.href })}
                  >
                    <item.icon className="h-4 w-4 shrink-0" />
                    {!isCollapsed && (
                      <>
                        <span className="truncate">{item.name}</span>
                        {item.badge && (
                          <span className="ml-auto flex h-5 w-5 items-center justify-center rounded-full bg-primary text-xs font-medium text-primary-foreground">
                            {item.badge}
                          </span>
                        )}
                      </>
                    )}
                  </Button>
                );
              })}
            </div>

            {/* Grouped Navigation Items */}
            {navigationGroups.map((group) => (
              <div key={group.name} className="space-y-2">
                {!isCollapsed && (
                  <h3 className="px-3 text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                    {group.name}
                  </h3>
                )}
                <div className="space-y-1">
                  {group.items.map((item) => {
                    const isActive = currentPath === item.href || currentPath.startsWith(item.href + "/");
                    
                    return (
                      <Button
                        key={item.name}
                        variant={isActive ? "default" : "ghost"}
                        className={cn(
                          "w-full justify-start gap-3 h-10",
                          isCollapsed && "px-2 justify-center",
                          isActive && "bg-primary text-primary-foreground shadow-sm",
                          !isActive && "text-muted-foreground hover:text-foreground hover:bg-accent"
                        )}
                        onClick={() => navigate({ to: item.href })}
                      >
                        <item.icon className="h-4 w-4 shrink-0" />
                        {!isCollapsed && (
                          <>
                            <span className="truncate">{item.name}</span>
                            {item.badge && (
                              <span className="ml-auto flex h-5 w-5 items-center justify-center rounded-full bg-primary text-xs font-medium text-primary-foreground">
                                {item.badge}
                              </span>
                            )}
                          </>
                        )}
                      </Button>
                    );
                  })}
                </div>
              </div>
            ))}
          </nav>
        </ScrollArea>

        <div className="border-t border-border p-4">
          <Popover>
            <PopoverTrigger asChild>
              <button
                className={cn(
                  "w-full flex items-center gap-3 rounded-lg px-3 py-2 bg-muted/50 text-left",
                  isCollapsed && "justify-center"
                )}
              >
                <div className="flex h-8 w-8 items-center justify-center rounded-full bg-primary text-primary-foreground text-sm font-medium">
                  {userInitial}
                </div>
                {!isCollapsed && (
                  <div className="flex items-center justify-between gap-2 flex-1 min-w-0">
                    <div className="flex flex-col truncate">
                      <span className="text-sm font-medium text-foreground truncate">{userSession?.user?.name || userSession?.user?.email || "User"}</span>
                      <span className="text-xs text-muted-foreground truncate">{activeOrganization?.name || "No organization selected"}</span>
                    </div>
                    <ChevronDown className="h-4 w-4 text-muted-foreground shrink-0" />
                  </div>
                )}
              </button>
            </PopoverTrigger>
            <PopoverContent align="start" className="w-64 p-2">
              <div className="px-2 py-1.5 text-xs font-semibold text-muted-foreground uppercase tracking-wider">Organizations</div>
              {orgsLoading ? (
                <div className="px-2 py-2 text-sm text-muted-foreground">Loading…</div>
              ) : orgsError ? (
                <div className="px-2 py-2 text-sm text-destructive">{orgsError.message}</div>
              ) : (organizations?.length || 0) > 0 ? (
                <div className="flex flex-col">
                  {organizations?.map((org: any) => (
                    <button
                      key={org.id}
                      className={cn(
                        "flex items-center justify-between px-2 py-2 rounded-md text-sm hover:bg-accent",
                        org.id === activeOrganizationId && "bg-accent"
                      )}
                      onClick={() => handleSwitchOrg(org.id)}
                    >
                      <span className="truncate">{org.name}</span>
                      {org.id === activeOrganizationId && (<Check className="h-4 w-4 text-muted-foreground" />)}
                    </button>
                  ))}
                </div>
              ) : (
                <div className="px-2 py-2 text-sm text-muted-foreground">No organizations</div>
              )}
              <div className="pt-2 px-2">
                <Button className="w-full" variant="outline" onClick={() => navigate({ to: "/app/organization" })}>
                  Create organization
                </Button>
              </div>
            </PopoverContent>
          </Popover>
        </div>
      </div>

      {/* Mobile Sidebar Overlay */}
      <div className="lg:hidden">
        {/* Mobile implementation can be added here with a sheet/drawer */}
      </div>
    </>
  );
}