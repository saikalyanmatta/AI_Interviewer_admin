import { useEffect, useState } from "react";
import { useLocation, useParams } from "wouter";
import { Layout } from "@/components/layout";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Trophy, RotateCcw, CheckCircle2, XCircle, ArrowLeft } from "lucide-react";

type AptitudeResult = {
  role: string;
  score: number;
  total: number;
  percentage: number;
  results: Array<{
    question: string;
    options: string[];
    userAnswer: string;
    correctAnswer: string;
    isCorrect: boolean;
  }>;
};

export default function AptitudeResult() {
  const params = useParams<{ slug: string }>();
  const slug = params.slug || "";
  const [, setLocation] = useLocation();
  const [result, setResult] = useState<AptitudeResult | null>(null);

  useEffect(() => {
    const stored = localStorage.getItem(`aptitude_result_${slug}`);
    if (stored) {
      try {
        setResult(JSON.parse(stored));
      } catch {}
    }
  }, [slug]);

  if (!result) {
    return (
      <Layout>
        <div className="text-center py-16">
          <p className="text-muted-foreground mb-4">No result found. Please take the test first.</p>
          <Button onClick={() => setLocation(`/aptitude/${slug}`)}>Take Test</Button>
        </div>
      </Layout>
    );
  }

  const passed = result.percentage >= 60;

  return (
    <Layout>
      <div className="max-w-3xl mx-auto space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="icon" onClick={() => setLocation("/aptitude")}>
            <ArrowLeft className="h-5 w-5" />
          </Button>
          <div>
            <h1 className="text-2xl font-bold tracking-tight">{result.role}</h1>
            <p className="text-sm text-muted-foreground">Aptitude Test Results</p>
          </div>
        </div>

        <div className="text-center space-y-4">
          <div className={`inline-flex items-center justify-center w-24 h-24 rounded-full ${passed ? "bg-green-500/10" : "bg-destructive/10"} mb-2`}>
            <Trophy className={`h-12 w-12 ${passed ? "text-green-400" : "text-destructive"}`} />
          </div>
          <div>
            <p className={`text-5xl font-bold ${passed ? "text-green-400" : "text-destructive"}`}>{result.percentage}%</p>
            <p className="text-muted-foreground mt-1">{result.score} of {result.total} correct</p>
          </div>
          <Badge className={`text-sm px-4 py-1 ${passed ? "bg-green-500/10 text-green-400 border-green-500/20 border" : "bg-destructive/10 text-destructive border-destructive/20 border"}`}>
            {passed ? "PASSED" : "FAILED"}
          </Badge>
        </div>

        <div className="space-y-3">
          <h2 className="text-lg font-semibold">Question Review</h2>
          {result.results.map((r, i) => (
            <Card key={i} className={`border ${r.isCorrect ? "border-primary/20" : "border-border"}`}>
              <CardHeader className="pb-2">
                <div className="flex items-start justify-between gap-3">
                  <CardTitle className="text-sm font-medium leading-relaxed">
                    Q{i + 1}. {r.question}
                  </CardTitle>
                  {r.isCorrect ? (
                    <CheckCircle2 className="h-5 w-5 text-green-400 flex-shrink-0 mt-0.5" />
                  ) : (
                    <XCircle className="h-5 w-5 text-destructive flex-shrink-0 mt-0.5" />
                  )}
                </div>
              </CardHeader>
              <CardContent className="space-y-2 pb-4">
                {!r.isCorrect && r.userAnswer && (
                  <div className="text-xs text-destructive">
                    Your answer: <span className="font-medium">{r.userAnswer}</span>
                  </div>
                )}
                {!r.isCorrect && (
                  <div className="text-xs text-green-400">
                    Correct answer: <span className="font-medium">{r.correctAnswer}</span>
                  </div>
                )}
                {r.isCorrect && (
                  <div className="text-xs text-primary">
                    Correct: <span className="font-medium">{r.correctAnswer}</span>
                  </div>
                )}
              </CardContent>
            </Card>
          ))}
        </div>

        <div className="flex gap-4">
          <Button variant="outline" className="flex-1" onClick={() => setLocation("/aptitude")}>
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back to Tests
          </Button>
          <Button className="flex-1" onClick={() => {
            localStorage.removeItem(`aptitude_result_${slug}`);
            setLocation(`/aptitude/${slug}`);
          }}>
            <RotateCcw className="mr-2 h-4 w-4" />
            Retake Test
          </Button>
        </div>
      </div>
    </Layout>
  );
}
