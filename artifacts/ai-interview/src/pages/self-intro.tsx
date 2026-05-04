import { useState, useRef } from "react";
import { useAnalyzeIntro, useGetMe } from "@workspace/api-client-react";
import { Layout } from "@/components/layout";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { Mic, SquareSquare, Loader2, CheckCircle2, AlertCircle, MessageSquare, Lightbulb, Sparkles } from "lucide-react";

export default function SelfIntro() {
  const { data: user } = useGetMe();
  const analyzeIntro = useAnalyzeIntro();
  const { toast } = useToast();

  const [text, setText] = useState("");
  const [isRecording, setIsRecording] = useState(false);
  const [result, setResult] = useState<{
    score: number;
    strengths: string[];
    improvements: string[];
    communication: string[];
    suggestedIntro: string;
  } | null>(null);

  const recognitionRef = useRef<any>(null);

  const startRecording = () => {
    const SR = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SR) {
      toast({ variant: "destructive", title: "Not supported", description: "Speech recognition not available in this browser." });
      return;
    }
    recognitionRef.current = new SR();
    recognitionRef.current.continuous = true;
    recognitionRef.current.interimResults = true;
    recognitionRef.current.onresult = (e: any) => {
      let final = "";
      let interim = "";
      for (let i = e.resultIndex; i < e.results.length; i++) {
        if (e.results[i].isFinal) final += e.results[i][0].transcript;
        else interim += e.results[i][0].transcript;
      }
      setText((prev) => prev + final + (interim ? " " + interim : ""));
    };
    recognitionRef.current.onend = () => setIsRecording(false);
    recognitionRef.current.start();
    setIsRecording(true);
  };

  const stopRecording = () => {
    recognitionRef.current?.stop();
    setIsRecording(false);
  };

  const handleAnalyze = () => {
    if (!text.trim()) {
      toast({ variant: "destructive", title: "Empty text", description: "Please type or speak your introduction first." });
      return;
    }
    const role = user?.detectedRole || "Software Developer";
    analyzeIntro.mutate(
      { data: { text: text.trim(), role } },
      {
        onSuccess: (data: any) => setResult(data),
        onError: () => toast({ variant: "destructive", title: "Analysis failed", description: "Could not analyze your introduction." }),
      }
    );
  };

  const scoreColor = (score: number) => {
    if (score >= 8) return "text-green-400";
    if (score >= 6) return "text-primary";
    if (score >= 4) return "text-yellow-400";
    return "text-destructive";
  };

  return (
    <Layout>
      <div className="max-w-3xl mx-auto space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Self Introduction Practice</h1>
          <p className="text-muted-foreground mt-1">Record or type your introduction and get AI-powered feedback.</p>
        </div>

        <Card>
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between">
              <CardTitle className="flex items-center gap-2 text-base">
                <MessageSquare className="h-4 w-4 text-primary" />
                Your Introduction
              </CardTitle>
              <Button
                size="sm"
                variant={isRecording ? "destructive" : "secondary"}
                onClick={isRecording ? stopRecording : startRecording}
                className="rounded-full w-10 h-10 p-0"
              >
                {isRecording ? <SquareSquare className="h-4 w-4 fill-current" /> : <Mic className="h-4 w-4" />}
              </Button>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            {isRecording && (
              <div className="flex items-center gap-2 text-destructive text-sm animate-pulse">
                <div className="w-2 h-2 rounded-full bg-destructive" />
                Recording...
              </div>
            )}
            <textarea
              className="w-full min-h-[180px] p-4 rounded-md border border-input bg-background text-sm placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
              placeholder="Hi, I'm [Name], a [Role] with [X years] of experience in..."
              value={text}
              onChange={(e) => setText(e.target.value)}
              disabled={isRecording}
            />
            <div className="flex items-center justify-between">
              <span className="text-xs text-muted-foreground">{text.split(/\s+/).filter(Boolean).length} words</span>
              <Button onClick={handleAnalyze} disabled={analyzeIntro.isPending || !text.trim()}>
                {analyzeIntro.isPending ? (
                  <><Loader2 className="mr-2 h-4 w-4 animate-spin" />Analyzing...</>
                ) : (
                  <><Sparkles className="mr-2 h-4 w-4" />Analyze Introduction</>
                )}
              </Button>
            </div>
          </CardContent>
        </Card>

        {result && (
          <div className="space-y-4 animate-in fade-in slide-in-from-bottom-4 duration-300">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <Card className="text-center">
                <CardContent className="pt-6 pb-6">
                  <p className={`text-4xl font-bold ${scoreColor(result.score)}`}>{result.score}/10</p>
                  <p className="text-xs text-muted-foreground mt-1">Overall Score</p>
                </CardContent>
              </Card>
              <Card className="md:col-span-2">
                <CardContent className="pt-6 space-y-2">
                  <p className="text-sm font-semibold">
                    {result.score >= 8 ? "Outstanding introduction!" : result.score >= 6 ? "Good introduction." : result.score >= 4 ? "Decent, but needs work." : "Needs significant improvement."}
                  </p>
                  <p className="text-sm text-muted-foreground">
                    Target role: <strong className="text-foreground">{user?.detectedRole || "Software Developer"}</strong>
                  </p>
                </CardContent>
              </Card>
            </div>

            {result.strengths.length > 0 && (
              <Card className="border-primary/20">
                <CardHeader className="pb-3">
                  <CardTitle className="text-base flex items-center gap-2">
                    <CheckCircle2 className="h-4 w-4 text-green-400" />
                    Strengths
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <ul className="space-y-2">
                    {result.strengths.map((s, i) => (
                      <li key={i} className="text-sm text-muted-foreground flex items-start gap-2">
                        <span className="text-green-400 font-bold mt-0.5">+</span>
                        {s}
                      </li>
                    ))}
                  </ul>
                </CardContent>
              </Card>
            )}

            {result.improvements.length > 0 && (
              <Card>
                <CardHeader className="pb-3">
                  <CardTitle className="text-base flex items-center gap-2">
                    <AlertCircle className="h-4 w-4 text-yellow-400" />
                    Areas to Improve
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <ul className="space-y-2">
                    {result.improvements.map((s, i) => (
                      <li key={i} className="text-sm text-muted-foreground flex items-start gap-2">
                        <span className="text-yellow-400 font-bold mt-0.5">!</span>
                        {s}
                      </li>
                    ))}
                  </ul>
                </CardContent>
              </Card>
            )}

            {result.communication.length > 0 && (
              <Card>
                <CardHeader className="pb-3">
                  <CardTitle className="text-base flex items-center gap-2">
                    <MessageSquare className="h-4 w-4 text-primary" />
                    Communication Feedback
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <ul className="space-y-2">
                    {result.communication.map((s, i) => (
                      <li key={i} className="text-sm text-muted-foreground flex items-start gap-2">
                        <span className="text-primary font-bold mt-0.5">•</span>
                        {s}
                      </li>
                    ))}
                  </ul>
                </CardContent>
              </Card>
            )}

            <Card className="bg-secondary/30">
              <CardHeader className="pb-3">
                <CardTitle className="text-base flex items-center gap-2">
                  <Lightbulb className="h-4 w-4 text-primary" />
                  Suggested Introduction
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-muted-foreground leading-relaxed italic">{result.suggestedIntro}</p>
              </CardContent>
            </Card>
          </div>
        )}
      </div>
    </Layout>
  );
}
