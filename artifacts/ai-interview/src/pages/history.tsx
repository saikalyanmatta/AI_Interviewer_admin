import { useLocation } from "wouter";
import { useGetInterviews } from "@workspace/api-client-react";
import { Layout } from "@/components/layout";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Loader2, History as HistoryIcon, ArrowRight, Trophy, Calendar, LayoutDashboard } from "lucide-react";

function formatDate(dateStr: string) {
  return new Date(dateStr).toLocaleDateString("en-US", {
    year: "numeric", month: "short", day: "numeric",
  });
}

function scoreBadgeVariant(pct: number) {
  if (pct >= 80) return "bg-green-500/10 text-green-400 border-green-500/20";
  if (pct >= 60) return "bg-primary/10 text-primary border-primary/20";
  if (pct >= 40) return "bg-yellow-500/10 text-yellow-400 border-yellow-500/20";
  return "bg-destructive/10 text-destructive border-destructive/20";
}

export default function History() {
  const [, setLocation] = useLocation();
  const { data: interviews, isLoading } = useGetInterviews();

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
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">Interview History</h1>
            <p className="text-muted-foreground mt-1">Your past interview sessions and scores</p>
          </div>
          <Button onClick={() => setLocation("/dashboard")}>
            <LayoutDashboard className="mr-2 h-4 w-4" />
            New Interview
          </Button>
        </div>

        {!interviews || interviews.length === 0 ? (
          <Card className="text-center py-16">
            <CardContent>
              <HistoryIcon className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
              <h3 className="text-lg font-semibold mb-2">No interviews yet</h3>
              <p className="text-muted-foreground mb-6">Upload your resume and start your first mock interview.</p>
              <Button onClick={() => setLocation("/dashboard")}>Get Started</Button>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-3">
            {interviews.map((interview, idx) => {
              const pct = interview.percentage ?? 0;
              return (
                <Card
                  key={interview.id}
                  className="hover:border-primary/30 transition-all cursor-pointer group"
                  onClick={() => setLocation(`/history/${interview.id}`)}
                >
                  <CardContent className="p-5 flex items-center justify-between gap-4">
                    <div className="flex items-center gap-4 flex-1 min-w-0">
                      <div className="flex-shrink-0 w-10 h-10 rounded-full bg-secondary flex items-center justify-center font-mono text-sm font-semibold text-muted-foreground">
                        #{interviews.length - idx}
                      </div>
                      <div className="min-w-0 flex-1">
                        <h3 className="font-semibold text-foreground truncate">{interview.role}</h3>
                        <div className="flex items-center gap-3 mt-1">
                          <span className="text-xs text-muted-foreground flex items-center gap-1">
                            <Calendar className="h-3 w-3" />
                            {formatDate(interview.interviewDate)}
                          </span>
                          <span className="text-xs text-muted-foreground">
                            {interview.answeredCount}/{interview.totalQuestions} answered
                          </span>
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center gap-4">
                      <div className={`px-3 py-1 rounded-full text-sm font-semibold border ${scoreBadgeVariant(pct)}`}>
                        {pct}%
                      </div>
                      <div className="text-xs text-muted-foreground text-right">
                        <span className="block font-semibold text-foreground">{interview.totalScore}</span>
                        <span className="block">/ {interview.maxScore} pts</span>
                      </div>
                      <ArrowRight className="h-4 w-4 text-muted-foreground group-hover:text-primary transition-colors" />
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        )}
      </div>
    </Layout>
  );
}
