import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";
import { AppSidebar } from "@/components/restaurant/AppSidebar";
import { ThemeToggle } from "@/components/shared/ThemeToggle";
import { useAuth } from "@/hooks/useAuth";
import Landing from "@/pages/Landing";
import Home from "@/pages/Home";
import CustomerMenu from "@/pages/CustomerMenu";
import Orders from "@/pages/dashboard/Orders";
import Menu from "@/pages/dashboard/Menu";
import Tables from "@/pages/dashboard/Tables";
import Analytics from "@/pages/dashboard/Analytics";
import Settings from "@/pages/dashboard/Settings";
import AdminDashboard from "@/pages/admin/Dashboard";
import NotFound from "@/pages/not-found";

function DashboardLayout({ children }: { children: React.ReactNode }) {
  const style = {
    "--sidebar-width": "16rem",
    "--sidebar-width-icon": "3rem",
  };

  return (
    <SidebarProvider style={style as React.CSSProperties}>
      <div className="flex h-screen w-full">
        <AppSidebar />
        <div className="flex flex-col flex-1">
          <header className="flex items-center justify-between h-16 px-4 border-b border-border sticky top-0 z-40 bg-background/95 backdrop-blur">
            <SidebarTrigger data-testid="button-sidebar-toggle" />
            <ThemeToggle />
          </header>
          <main className="flex-1 overflow-auto">
            {children}
          </main>
        </div>
      </div>
    </SidebarProvider>
  );
}

function Router() {
  const { isAuthenticated, isLoading } = useAuth();

  return (
    <Switch>
      {isLoading || !isAuthenticated ? (
        <>
          <Route path="/" component={Landing} />
          <Route path="/menu/:restaurantId/:tableId" component={CustomerMenu} />
        </>
      ) : (
        <>
          <Route path="/" component={Home} />
          
          {/* Restaurant Dashboard Routes */}
          <Route path="/dashboard">
            <DashboardLayout>
              <Orders />
            </DashboardLayout>
          </Route>
          <Route path="/dashboard/menu">
            <DashboardLayout>
              <Menu />
            </DashboardLayout>
          </Route>
          <Route path="/dashboard/tables">
            <DashboardLayout>
              <Tables />
            </DashboardLayout>
          </Route>
          <Route path="/dashboard/analytics">
            <DashboardLayout>
              <Analytics />
            </DashboardLayout>
          </Route>
          <Route path="/dashboard/settings">
            <DashboardLayout>
              <Settings />
            </DashboardLayout>
          </Route>

          {/* Admin Routes */}
          <Route path="/admin" component={AdminDashboard} />
        </>
      )}
      
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <Toaster />
        <Router />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
