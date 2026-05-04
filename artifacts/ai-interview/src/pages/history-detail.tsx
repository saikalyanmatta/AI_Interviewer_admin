import { useLocation, useParams } from "wouter";
import { useGetInterviewById, getGetInterviewByIdQueryKey } from "@workspace/api-client-react";
import { Layout } from "@/components/layout";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Loader2, ArrowLeft, CheckCircle2, XCircle, TrendingUp } from "lucide-react";

function formatDate(dateStr: string) {
  return new Date(dateStr).toLocaleDateString("en-US", {
    year: "numeric", month: "long", day: "numeric", hour: "2-digit", minute: "2-digit",
  });
}

export default function HistoryDetail() {
  const [, setLocation] = useLocation();
  const params = useParams<{ id: string }>();
  const id = parseInt(params.id || "0");

  const { data: interview, isLoading, error } = useGetInterviewById(id, {
    query: { enabled: !!id, queryKey: getGetInterviewByIdQueryKey(id) },
  });

  if (isLoading) {
    return (
      <Layout>
        <div className="flex h-[50vh] items-center justify-center">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </div>
      </Layout>
    );
  }

  if (error || !interview) {
    return (
      <Layout>
        <div className="text-center py-16">
          <p className="text-muted-foreground">Interview not found.</p>
          <Button className="mt-4" onClick={() => setLocation("/history")}>Back to History</Button>
        </div>
      </Layout>
    );
  }

  const pct = interview.percentage ?? 0;

  return (
    <Layout>
      <div className="max-w-3xl mx-auto space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="icon" onClick={() => setLocation("/history")}>
            <ArrowLeft className="h-5 w-5" />
          </Button>
          <div>
            <h1 className="text-2xl font-bold tracking-tight">{interview.role}</h1>
            <p className="text-sm text-muted-foreground">{formatDate(interview.interviewDate)}</p>
          </div>
        </div>

        <div className="grid grid-cols-3 gap-4">
          <Card className="text-center">
            <CardContent className="pt-6 pb-6">
              <p className="text-3xl font-bold text-primary">{interview.totalScore}</p>
              <p className="text-xs text-muted-foreground mt-1">of {interview.maxScore} points</p>
            </CardContent>
          </Card>
          <Card className="text-center">
            <CardContent className="pt-6 pb-6">
              <p className="text-3xl font-bold">{pct}%</p>
              <p className="text-xs text-muted-foreground mt-1">Overall Score</p>
            </CardContent>
          </Card>
          <Card className="text-center">
            <CardContent className="pt-6 pb-6">
              <p className="text-3xl font-bold">{interview.answeredCount}/{interview.totalQuestions}</p>
              <p className="text-xs text-muted-foreground mt-1">Answered</p>
            </CardContent>
          </Card>
        </div>

        <div className="space-y-4">
          <h2 className="text-lg font-semibold flex items-center gap-2">
            <TrendingUp className="h-5 w-5 text-primary" />
            Question Breakdown
          </h2>

          {interview.questions?.map((question, idx) => {
            const score = interview.scores?.[idx] ?? 0;
            const userAns = interview.userAnswers?.[idx] || "";
            const correctAns = interview.correctAnswers?.[idx] || "";
            const isGood = score >= 3;

            return (
              <Card key={idx} className={`border ${isGood ? "border-primary/20" : "border-border"}`}>
                <CardHeader className="pb-3">
                  <div className="flex items-start justify-between gap-3">
                    <CardTitle className="text-sm font-medium leading-relaxed">{question}</CardTitle>
                    <Badge className={`flex-shrink-0 ${isGood ? "bg-primary/10 text-primary border-primary/20" : "bg-destructive/10 text-destructive border-destructive/20"} border`}>
                      {score}/5
                    </Badge>
                  </div>
                </CardHeader>
                <CardContent className="space-y-3">
                  {userAns ? (
                    <div className="bg-secondary/30 rounded-md p-3">
                      <p className="text-xs font-semibold text-muted-foreground mb-1">Your Answer</p>
                      <p className="text-sm text-foreground">{userAns}</p>
                    </div>
                  ) : (
                    <div className="bg-destructive/5 rounded-md p-3">
                      <p className="text-xs text-muted-foreground">No answer provided</p>
                    </div>
                  )}
                  {correctAns && (
                    <div className="bg-primary/5 rounded-md p-3 border border-primary/10">
                      <p className="text-xs font-semibold text-primary mb-1">Model Answer</p>
                      <p className="text-sm text-muted-foreground">{correctAns}</p>
                    </div>
                  )}
                </CardContent>
              </Card>
            );
          })}
        </div>

        <Button variant="outline" onClick={() => setLocation("/history")}>
          <ArrowLeft className="mr-2 h-4 w-4" />
          Back to History
        </Button>
      </div>
    </Layout>
  );
}
