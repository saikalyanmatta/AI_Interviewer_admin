import { ReactNode } from "react";
import { Link, useLocation } from "wouter";
import { useGetMe, useLogout, getGetMeQueryKey } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { 
  LayoutDashboard, 
  History, 
  Mic2, 
  BrainCircuit, 
  LogOut,
  Users,
  Database
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";

export function Layout({ children }: { children: ReactNode }) {
  const [location, setLocation] = useLocation();
  const queryClient = useQueryClient();
  const { data: user, isLoading } = useGetMe();
  const logout = useLogout();

  const handleLogout = () => {
    logout.mutate(undefined, {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getGetMeQueryKey() });
        setLocation("/");
      }
    });
  };

  if (isLoading) {
    return (
      <div className="flex h-screen w-full bg-background items-center justify-center">
        <Skeleton className="h-12 w-12 rounded-full" />
      </div>
    );
  }

  // Redirect to login if not authenticated
  if (!user && location !== "/" && location !== "/register") {
    setLocation("/");
    return null;
  }

  const isAdmin = user?.role === "admin";

  const userNav = [
    { label: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
    { label: "Self Intro", href: "/self-intro", icon: Mic2 },
    { label: "Aptitude Tests", href: "/aptitude", icon: BrainCircuit },
    { label: "History", href: "/history", icon: History },
  ];

  const adminNav = [
    { label: "Overview", href: "/admin", icon: LayoutDashboard },
    { label: "Users", href: "/admin/users", icon: Users },
    { label: "Interviews", href: "/admin/interviews", icon: Database },
  ];

  const nav = isAdmin ? adminNav : userNav;

  return (
    <div className="flex min-h-[100dvh] w-full bg-background text-foreground dark">
      {/* Sidebar */}
      <aside className="w-64 border-r border-border bg-card flex flex-col fixed inset-y-0 left-0 z-50">
        <div className="h-16 flex items-center px-6 border-b border-border">
          <div className="flex items-center gap-2">
            <div className="h-8 w-8 rounded-md bg-primary flex items-center justify-center">
              <BrainCircuit className="h-5 w-5 text-primary-foreground" />
            </div>
            <span className="font-bold tracking-tight text-lg">Nexus AI</span>
          </div>
        </div>
        
        <div className="flex-1 py-6 px-4 space-y-1">
          <div className="px-2 mb-2 text-xs font-semibold text-muted-foreground uppercase tracking-wider">
            {isAdmin ? "Admin Panel" : "Interview Prep"}
          </div>
          {nav.map((item) => (
            <Link key={item.href} href={item.href} className={`flex items-center gap-3 px-3 py-2 rounded-md transition-colors ${location === item.href || location.startsWith(item.href + '/') && item.href !== '/dashboard' && item.href !== '/admin' ? 'bg-primary/10 text-primary font-medium' : 'text-muted-foreground hover:text-foreground hover:bg-secondary'}`}>
              <item.icon className="h-4 w-4" />
              {item.label}
            </Link>
          ))}
        </div>

        <div className="p-4 border-t border-border mt-auto">
          <div className="flex items-center justify-between px-2 mb-4">
            <div className="text-sm">
              <p className="font-medium text-foreground">{user?.username}</p>
              <p className="text-xs text-muted-foreground capitalize">{user?.role}</p>
            </div>
          </div>
          <Button variant="outline" className="w-full justify-start gap-2" onClick={handleLogout}>
            <LogOut className="h-4 w-4" />
            Log Out
          </Button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 pl-64 flex flex-col min-h-screen">
        <div className="flex-1 p-8 max-w-6xl mx-auto w-full">
          {children}
        </div>
      </main>
    </div>
  );
}
