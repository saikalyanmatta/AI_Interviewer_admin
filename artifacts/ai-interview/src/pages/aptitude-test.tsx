import { useState } from "react";
import { useLocation, useParams } from "wouter";
import { useGetAptitudeTest, useSubmitAptitude, getGetAptitudeTestQueryKey } from "@workspace/api-client-react";
import { Layout } from "@/components/layout";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { useToast } from "@/hooks/use-toast";
import { Loader2, ChevronRight, ChevronLeft, CheckSquare, ArrowLeft } from "lucide-react";

export default function AptitudeTest() {
  const params = useParams<{ slug: string }>();
  const slug = params.slug || "";
  const [, setLocation] = useLocation();
  const { toast } = useToast();

  const { data: test, isLoading, error } = useGetAptitudeTest(slug, {
    query: { enabled: !!slug, queryKey: getGetAptitudeTestQueryKey(slug) },
  });

  const submitAptitude = useSubmitAptitude(slug);

  const [currentIdx, setCurrentIdx] = useState(0);
  const [answers, setAnswers] = useState<Record<number, string>>({});

  if (isLoading) {
    return (
      <Layout>
        <div className="flex h-[50vh] items-center justify-center">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </div>
      </Layout>
    );
  }

  if (error || !test?.questions) {
    return (
      <Layout>
        <div className="text-center py-16">
          <p className="text-muted-foreground mb-4">Test not found.</p>
          <Button onClick={() => setLocation("/aptitude")}>Back to Tests</Button>
        </div>
      </Layout>
    );
  }

  const questions = test.questions;
  const total = questions.length;
  const current = questions[currentIdx];
  const answeredCount = Object.keys(answers).length;

  const handleSubmit = () => {
    if (answeredCount < total) {
      toast({
        variant: "destructive",
        title: "Incomplete",
        description: `Please answer all ${total} questions before submitting.`,
      });
      return;
    }
    const answersArray = questions.map((_, i) => answers[i] || "");
    submitAptitude.mutate(
      { data: { answers: answersArray } },
      {
        onSuccess: (result: any) => {
          setLocation(`/aptitude/${slug}/result`, { state: { result } });
          localStorage.setItem(`aptitude_result_${slug}`, JSON.stringify(result));
        },
        onError: () => {
          toast({ variant: "destructive", title: "Submission failed", description: "Could not submit your answers." });
        },
      }
    );
  };

  return (
    <Layout>
      <div className="max-w-3xl mx-auto space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="icon" onClick={() => setLocation("/aptitude")}>
            <ArrowLeft className="h-5 w-5" />
          </Button>
          <div className="flex-1">
            <h1 className="text-2xl font-bold tracking-tight">{test.role}</h1>
            <p className="text-sm text-muted-foreground">Aptitude Test</p>
          </div>
          <div className="text-right">
            <p className="text-sm font-medium">{answeredCount}/{total} answered</p>
          </div>
        </div>

        <div>
          <div className="flex justify-between text-sm mb-2 text-muted-foreground">
            <span>Question {currentIdx + 1} of {total}</span>
            <span>{Math.round(((currentIdx + 1) / total) * 100)}%</span>
          </div>
          <Progress value={((currentIdx + 1) / total) * 100} className="h-2" />
        </div>

        <div className="grid grid-cols-10 gap-1 mb-2">
          {questions.map((_, i) => (
            <button
              key={i}
              onClick={() => setCurrentIdx(i)}
              className={`h-2 rounded-full transition-all ${
                i === currentIdx ? "bg-primary" : answers[i] ? "bg-primary/40" : "bg-secondary"
              }`}
            />
          ))}
        </div>

        <Card className="border-primary/20">
          <CardHeader className="bg-secondary/20 border-b border-border pb-5">
            <CardTitle className="text-base font-medium leading-relaxed">
              Q{currentIdx + 1}. {current.question}
            </CardTitle>
          </CardHeader>
          <CardContent className="pt-6 space-y-3">
            {current.options.map((option, oi) => {
              const isSelected = answers[currentIdx] === option;
              return (
                <button
                  key={oi}
                  className={`w-full text-left p-4 rounded-lg border transition-all flex items-center gap-3 ${
                    isSelected
                      ? "border-primary bg-primary/10 text-foreground"
                      : "border-border hover:border-primary/40 hover:bg-secondary/50 text-muted-foreground"
                  }`}
                  onClick={() => setAnswers({ ...answers, [currentIdx]: option })}
                >
                  <span className={`flex-shrink-0 w-6 h-6 rounded-full border-2 flex items-center justify-center text-xs font-bold ${
                    isSelected ? "border-primary bg-primary text-primary-foreground" : "border-muted-foreground"
                  }`}>
                    {String.fromCharCode(65 + oi)}
                  </span>
                  <span className="text-sm">{option}</span>
                </button>
              );
            })}
          </CardContent>
        </Card>

        <div className="flex justify-between gap-4">
          <Button variant="outline" onClick={() => setCurrentIdx(Math.max(0, currentIdx - 1))} disabled={currentIdx === 0}>
            <ChevronLeft className="mr-2 h-4 w-4" />
            Previous
          </Button>

          {currentIdx < total - 1 ? (
            <Button onClick={() => setCurrentIdx(currentIdx + 1)}>
              Next
              <ChevronRight className="ml-2 h-4 w-4" />
            </Button>
          ) : (
            <Button onClick={handleSubmit} disabled={submitAptitude.isPending}>
              {submitAptitude.isPending ? (
                <><Loader2 className="mr-2 h-4 w-4 animate-spin" />Submitting...</>
              ) : (
                <><CheckSquare className="mr-2 h-4 w-4" />Submit Test</>
              )}
            </Button>
          )}
        </div>
      </div>
    </Layout>
  );
}
