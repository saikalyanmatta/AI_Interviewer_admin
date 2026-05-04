import { Switch, Route, Router as WouterRouter } from "wouter";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/not-found";

import Login from "@/pages/login";
import Register from "@/pages/register";
import Dashboard from "@/pages/dashboard";
import Interview from "@/pages/interview";
import Results from "@/pages/results";
import History from "@/pages/history";
import HistoryDetail from "@/pages/history-detail";
import SelfIntro from "@/pages/self-intro";
import Aptitude from "@/pages/aptitude";
import AptitudeTest from "@/pages/aptitude-test";
import AptitudeResult from "@/pages/aptitude-result";

import AdminDashboard from "@/pages/admin/dashboard";
import AdminUsers from "@/pages/admin/users";
import AdminInterviews from "@/pages/admin/interviews";

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: (failureCount, error: any) => {
        if (error?.status === 401 || error?.status === 403) return false;
        return failureCount < 2;
      },
      staleTime: 30000,
    },
  },
});

function Router() {
  return (
    <Switch>
      <Route path="/" component={Login} />
      <Route path="/register" component={Register} />
      <Route path="/dashboard" component={Dashboard} />
      <Route path="/interview" component={Interview} />
      <Route path="/results" component={Results} />
      <Route path="/history" component={History} />
      <Route path="/history/:id" component={HistoryDetail} />
      <Route path="/self-intro" component={SelfIntro} />
      <Route path="/aptitude" component={Aptitude} />
      <Route path="/aptitude/:slug" component={AptitudeTest} />
      <Route path="/aptitude/:slug/result" component={AptitudeResult} />
      
      <Route path="/admin" component={AdminDashboard} />
      <Route path="/admin/users" component={AdminUsers} />
      <Route path="/admin/interviews" component={AdminInterviews} />

      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, "")}>
          <Router />
        </WouterRouter>
        <Toaster />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
