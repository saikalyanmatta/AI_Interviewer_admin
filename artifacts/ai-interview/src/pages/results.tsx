import { useLocation } from "wouter";
import { useGetInterviews, getGetInterviewsQueryKey } from "@workspace/api-client-react";
import { Layout } from "@/components/layout";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Loader2, Trophy, RotateCcw, History, CheckCircle2, XCircle, TrendingUp } from "lucide-react";

export default function Results() {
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

  const latest = interviews?.[0];

  if (!latest) {
    return (
      <Layout>
        <div className="flex flex-col items-center justify-center h-[50vh] space-y-4">
          <Trophy className="h-16 w-16 text-muted-foreground" />
          <h2 className="text-xl font-semibold">No Results Yet</h2>
          <p className="text-muted-foreground">Complete an interview to see your results here.</p>
          <Button onClick={() => setLocation("/dashboard")}>Go to Dashboard</Button>
        </div>
      </Layout>
    );
  }

  const pct = latest.percentage ?? 0;
  const grade = pct >= 80 ? "Excellent" : pct >= 60 ? "Good" : pct >= 40 ? "Average" : "Needs Improvement";
  const gradeColor = pct >= 80 ? "text-green-400" : pct >= 60 ? "text-primary" : pct >= 40 ? "text-yellow-400" : "text-destructive";

  return (
    <Layout>
      <div className="max-w-3xl mx-auto space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
        <div className="text-center space-y-2">
          <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-primary/10 mb-4">
            <Trophy className="h-10 w-10 text-primary" />
          </div>
          <h1 className="text-3xl font-bold tracking-tight">Interview Complete</h1>
          <p className="text-muted-foreground">Here's how you performed on your <strong className="text-foreground">{latest.role}</strong> interview</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Card className="text-center">
            <CardContent className="pt-6 pb-6">
              <p className="text-4xl font-bold text-primary">{latest.totalScore}</p>
              <p className="text-sm text-muted-foreground mt-1">out of {latest.maxScore} points</p>
            </CardContent>
          </Card>
          <Card className="text-center">
            <CardContent className="pt-6 pb-6">
              <p className={`text-4xl font-bold ${gradeColor}`}>{pct}%</p>
              <p className="text-sm text-muted-foreground mt-1">Overall Score</p>
            </CardContent>
          </Card>
          <Card className="text-center">
            <CardContent className="pt-6 pb-6">
              <p className="text-2xl font-bold text-foreground">{grade}</p>
              <p className="text-sm text-muted-foreground mt-1">Performance Grade</p>
            </CardContent>
          </Card>
        </div>

        <Card>
          <CardHeader className="pb-4">
            <CardTitle className="flex items-center gap-2">
              <TrendingUp className="h-5 w-5 text-primary" />
              Score Breakdown
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <div className="flex justify-between text-sm mb-2">
                <span className="text-muted-foreground">Questions Answered</span>
                <span className="font-medium">{latest.answeredCount} / {latest.totalQuestions}</span>
              </div>
              <Progress value={(latest.answeredCount / latest.totalQuestions) * 100} className="h-2" />
            </div>
            <div>
              <div className="flex justify-between text-sm mb-2">
                <span className="text-muted-foreground">Score Percentage</span>
                <span className="font-medium">{pct}%</span>
              </div>
              <Progress value={pct} className="h-2" />
            </div>
            {latest.emotionSummary && (
              <div className="mt-4 p-3 rounded-lg bg-secondary/50 border border-border">
                <p className="text-sm font-medium mb-1">Session Summary</p>
                <p className="text-sm text-muted-foreground">{latest.emotionSummary}</p>
              </div>
            )}
          </CardContent>
        </Card>

        <div className="flex gap-4">
          <Button variant="outline" className="flex-1" onClick={() => setLocation("/history")}>
            <History className="mr-2 h-4 w-4" />
            View All History
          </Button>
          <Button className="flex-1" onClick={() => setLocation("/dashboard")}>
            <RotateCcw className="mr-2 h-4 w-4" />
            Start New Interview
          </Button>
        </div>
      </div>
    </Layout>
  );
}
