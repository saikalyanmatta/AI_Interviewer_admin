import { useLocation } from "wouter";
import { useGetAdminStats, useGetMe } from "@workspace/api-client-react";
import { Layout } from "@/components/layout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Loader2, Users, BarChart2, TrendingUp, Calendar, ArrowRight } from "lucide-react";

function formatDate(dateStr: string) {
  return new Date(dateStr).toLocaleDateString("en-US", {
    month: "short", day: "numeric", year: "numeric",
  });
}

function scoreBadgeClass(pct: number) {
  if (pct >= 80) return "bg-green-500/10 text-green-400 border-green-500/20 border";
  if (pct >= 60) return "bg-primary/10 text-primary border-primary/20 border";
  if (pct >= 40) return "bg-yellow-500/10 text-yellow-400 border-yellow-500/20 border";
  return "bg-destructive/10 text-destructive border-destructive/20 border";
}

export default function AdminDashboard() {
  const [, setLocation] = useLocation();
  const { data: user } = useGetMe();
  const { data: stats, isLoading } = useGetAdminStats();

  if (user && user.role !== "admin") {
    setLocation("/dashboard");
    return null;
  }

  if (isLoading) {
    return (
      <Layout>
        <div className="flex h-[50vh] items-center justify-center">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Admin Overview</h1>
          <p className="text-muted-foreground mt-1">Platform statistics and recent activity.</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <Card>
            <CardContent className="pt-6 pb-6">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center">
                  <Users className="h-6 w-6 text-primary" />
                </div>
                <div>
                  <p className="text-3xl font-bold">{stats?.totalUsers ?? 0}</p>
                  <p className="text-sm text-muted-foreground">Total Users</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="pt-6 pb-6">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center">
                  <BarChart2 className="h-6 w-6 text-primary" />
                </div>
                <div>
                  <p className="text-3xl font-bold">{stats?.totalInterviews ?? 0}</p>
                  <p className="text-sm text-muted-foreground">Total Interviews</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="pt-6 pb-6">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center">
                  <TrendingUp className="h-6 w-6 text-primary" />
                </div>
                <div>
                  <p className="text-3xl font-bold">{stats?.avgScore ?? 0}%</p>
                  <p className="text-sm text-muted-foreground">Avg Score</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        <Card>
          <CardHeader className="pb-4 flex flex-row items-center justify-between">
            <CardTitle>Recent Interviews</CardTitle>
            <button
              onClick={() => setLocation("/admin/interviews")}
              className="text-sm text-primary hover:underline flex items-center gap-1"
            >
              View all <ArrowRight className="h-3 w-3" />
            </button>
          </CardHeader>
          <CardContent>
            {!stats?.recentInterviews || stats.recentInterviews.length === 0 ? (
              <p className="text-muted-foreground text-sm text-center py-8">No interviews yet.</p>
            ) : (
              <div className="divide-y divide-border">
                {stats.recentInterviews.map((iv: any) => (
                  <div key={iv.id} className="py-3 flex items-center justify-between gap-4">
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="w-8 h-8 rounded-full bg-secondary flex items-center justify-center text-xs font-mono font-bold text-muted-foreground flex-shrink-0">
                        {iv.username?.[0]?.toUpperCase()}
                      </div>
                      <div className="min-w-0">
                        <p className="text-sm font-medium truncate">{iv.username}</p>
                        <p className="text-xs text-muted-foreground truncate">{iv.role}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-3 flex-shrink-0">
                      <span className="text-xs text-muted-foreground flex items-center gap-1">
                        <Calendar className="h-3 w-3" />
                        {formatDate(iv.interviewDate)}
                      </span>
                      <span className={`text-xs font-semibold px-2 py-0.5 rounded-full ${scoreBadgeClass(iv.percentage)}`}>
                        {iv.percentage}%
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </Layout>
  );
}
