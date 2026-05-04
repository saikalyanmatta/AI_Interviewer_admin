import { useState, useEffect, useRef } from "react";
import { useLocation } from "wouter";
import { useGetInterviewSession, useSubmitAnswer, useFinishInterview, getGetInterviewSessionQueryKey } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { Layout } from "@/components/layout";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { useToast } from "@/hooks/use-toast";
import { Mic, SquareSquare, ChevronRight, ChevronLeft, Loader2, AlertCircle, CheckCircle2, MessageSquare } from "lucide-react";

export default function Interview() {
  const [location, setLocation] = useLocation();
  const { data: session, isLoading, error } = useGetInterviewSession();
  const submitAnswer = useSubmitAnswer();
  const finishInterview = useFinishInterview();
  const queryClient = useQueryClient();
  const { toast } = useToast();

  const [currentIndex, setCurrentIndex] = useState(0);
  const [isRecording, setIsRecording] = useState(false);
  const [transcript, setTranscript] = useState("");
  const [timeLeft, setTimeLeft] = useState(30);
  const [localAnswers, setLocalAnswers] = useState<Record<number, string>>({});
  const [localScores, setLocalScores] = useState<Record<number, { score: number, feedback: string }>>({});
  const [isFinished, setIsFinished] = useState(false);

  const recognitionRef = useRef<any>(null);
  const timerRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    if (session) {
      setCurrentIndex(session.currentQuestionIndex || 0);
      
      // Initialize existing answers if any
      const answers: Record<number, string> = {};
      const scores: Record<number, { score: number, feedback: string }> = {};
      
      session.userAnswers?.forEach((ans, idx) => {
        if (ans) answers[idx] = ans;
      });
      
      session.scores?.forEach((score, idx) => {
        if (score !== undefined) {
          // Note: we don't have feedback saved in session, just mocking a generic one
          scores[idx] = { score, feedback: "Previously evaluated." };
        }
      });
      
      setLocalAnswers(answers);
      setLocalScores(scores);
    }
  }, [session]);

  // Speech Recognition Setup
  useEffect(() => {
    if (typeof window !== "undefined") {
      const SpeechRecognition = window.SpeechRecognition || (window as any).webkitSpeechRecognition;
      if (SpeechRecognition) {
        recognitionRef.current = new SpeechRecognition();
        recognitionRef.current.continuous = true;
        recognitionRef.current.interimResults = true;

        recognitionRef.current.onresult = (event: any) => {
          let interimTranscript = "";
          let finalTranscript = "";

          for (let i = event.resultIndex; i < event.results.length; ++i) {
            if (event.results[i].isFinal) {
              finalTranscript += event.results[i][0].transcript;
            } else {
              interimTranscript += event.results[i][0].transcript;
            }
          }
          
          setTranscript((prev) => {
            const updated = prev + finalTranscript;
            return updated + (interimTranscript ? " " + interimTranscript : "");
          });
        };

        recognitionRef.current.onerror = (event: any) => {
          console.error("Speech recognition error", event.error);
          setIsRecording(false);
        };
        
        recognitionRef.current.onend = () => {
          setIsRecording(false);
        };
      }
    }

    return () => {
      if (recognitionRef.current && isRecording) {
        recognitionRef.current.stop();
      }
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, []);

  const toggleRecording = () => {
    if (!recognitionRef.current) {
      toast({
        variant: "destructive",
        title: "Not supported",
        description: "Speech recognition is not supported in this browser."
      });
      return;
    }

    if (isRecording) {
      recognitionRef.current.stop();
      setIsRecording(false);
      if (timerRef.current) clearInterval(timerRef.current);
    } else {
      const currentAns = localAnswers[currentIndex] || "";
      setTranscript(currentAns);
      try {
        recognitionRef.current.start();
        setIsRecording(true);
        setTimeLeft(60); // 60 seconds per answer max
        
        timerRef.current = setInterval(() => {
          setTimeLeft((prev) => {
            if (prev <= 1) {
              recognitionRef.current.stop();
              setIsRecording(false);
              clearInterval(timerRef.current!);
              return 0;
            }
            return prev - 1;
          });
        }, 1000);
      } catch (e) {
        console.error(e);
      }
    }
  };

  const handleTextChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setTranscript(e.target.value);
    setLocalAnswers({ ...localAnswers, [currentIndex]: e.target.value });
  };

  useEffect(() => {
    if (transcript && !isRecording) {
      setLocalAnswers(prev => ({ ...prev, [currentIndex]: transcript }));
    }
  }, [transcript, isRecording, currentIndex]);

  const handleSubmitCurrentAnswer = () => {
    const answer = localAnswers[currentIndex] || transcript;
    
    if (!answer || answer.trim().length < 10) {
      toast({
        variant: "destructive",
        title: "Answer too short",
        description: "Please provide a more detailed answer before submitting."
      });
      return;
    }

    submitAnswer.mutate({
      data: { questionIndex: currentIndex, answer }
    }, {
      onSuccess: (res) => {
        setLocalScores({ ...localScores, [currentIndex]: { score: res.score, feedback: res.feedback } });
        toast({
          title: "Answer Evaluated",
          description: `Score: ${res.score}/${res.maxScore}`
        });
        queryClient.invalidateQueries({ queryKey: getGetInterviewSessionQueryKey() });
      },
      onError: (err: any) => {
        toast({
          variant: "destructive",
          title: "Evaluation failed",
          description: err.error || "Could not evaluate answer"
        });
      }
    });
  };

  const handleFinish = () => {
    if (Object.keys(localScores).length < (session?.totalQuestions || 0)) {
      toast({
        variant: "destructive",
        title: "Incomplete",
        description: "Please answer and evaluate all questions before finishing."
      });
      return;
    }

    const answersArray = Array(session?.totalQuestions || 0).fill("");
    const scoresArray = Array(session?.totalQuestions || 0).fill(0);
    
    Object.keys(localAnswers).forEach(idx => {
      answersArray[parseInt(idx)] = localAnswers[parseInt(idx)];
    });
    
    Object.keys(localScores).forEach(idx => {
      scoresArray[parseInt(idx)] = localScores[parseInt(idx)].score;
    });

    finishInterview.mutate({
      data: {
        answers: answersArray,
        scores: scoresArray,
        emotionSummary: "Confident and composed throughout the session."
      }
    }, {
      onSuccess: (res) => {
        toast({ title: "Interview Complete!" });
        setIsFinished(true);
        queryClient.invalidateQueries({ queryKey: getGetInterviewSessionQueryKey() });
        setLocation("/results");
      },
      onError: (err: any) => {
        toast({
          variant: "destructive",
          title: "Failed to finish",
          description: err.error || "Could not save interview results."
        });
      }
    });
  };

  if (isLoading) {
    return (
      <Layout>
        <div className="flex h-[50vh] items-center justify-center">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </div>
      </Layout>
    );
  }

  if (error || !session?.questions || session.questions.length === 0) {
    return (
      <Layout>
        <div className="flex flex-col items-center justify-center h-[50vh] space-y-4">
          <AlertCircle className="h-12 w-12 text-destructive" />
          <h2 className="text-xl font-semibold">No Active Interview</h2>
          <p className="text-muted-foreground">Upload your resume on the dashboard to generate an interview.</p>
          <Button onClick={() => setLocation("/dashboard")}>Go to Dashboard</Button>
        </div>
      </Layout>
    );
  }

  const question = session.questions[currentIndex];
  const isEvaluated = !!localScores[currentIndex];
  const total = session.totalQuestions || session.questions.length;

  return (
    <Layout>
      <div className="max-w-4xl mx-auto space-y-6">
        <div className="flex items-center justify-between mb-2">
          <h1 className="text-2xl font-bold tracking-tight">Technical Interview</h1>
          <Badge variant="outline" className="px-3 py-1 font-mono">
            {String(Math.floor(timeLeft / 60)).padStart(2, '0')}:{String(timeLeft % 60).padStart(2, '0')}
          </Badge>
        </div>

        <div className="mb-6">
          <div className="flex justify-between text-sm mb-2 text-muted-foreground">
            <span>Question {currentIndex + 1} of {total}</span>
            <span>{Math.round(((currentIndex) / total) * 100)}% Complete</span>
          </div>
          <Progress value={((currentIndex) / total) * 100} className="h-2" />
        </div>

        <Card className="border-primary/20 shadow-lg shadow-primary/5">
          <CardHeader className="bg-secondary/30 border-b border-border pb-6">
            <CardTitle className="text-xl leading-relaxed font-medium">
              {question}
            </CardTitle>
          </CardHeader>
          <CardContent className="pt-6 space-y-6">
            
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <label className="text-sm font-medium text-foreground flex items-center gap-2">
                  <MessageSquare className="h-4 w-4 text-primary" />
                  Your Answer
                </label>
                <Button 
                  type="button" 
                  size="sm" 
                  variant={isRecording ? "destructive" : "secondary"}
                  onClick={toggleRecording}
                  disabled={isEvaluated}
                  className="rounded-full w-12 h-12 p-0 shadow-lg transition-transform hover:scale-105"
                >
                  {isRecording ? <SquareSquare className="h-5 w-5 fill-current" /> : <Mic className="h-5 w-5" />}
                </Button>
              </div>

              <textarea 
                className="w-full min-h-[150px] p-4 rounded-md border border-input bg-background text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                placeholder={isRecording ? "Listening..." : "Type your answer or click the microphone to speak..."}
                value={isRecording ? transcript : (localAnswers[currentIndex] || transcript)}
                onChange={handleTextChange}
                disabled={isRecording || isEvaluated}
              />
            </div>

            {isEvaluated && (
              <div className="bg-primary/5 border border-primary/20 p-4 rounded-lg animate-in fade-in slide-in-from-bottom-2">
                <div className="flex items-start justify-between mb-2">
                  <h4 className="font-semibold text-primary flex items-center gap-2">
                    <CheckCircle2 className="h-5 w-5" />
                    AI Evaluation
                  </h4>
                  <Badge variant="default" className="text-sm px-2 py-0.5">
                    Score: {localScores[currentIndex].score}/10
                  </Badge>
                </div>
                <p className="text-sm text-muted-foreground leading-relaxed mt-2">
                  {localScores[currentIndex].feedback}
                </p>
              </div>
            )}
            
          </CardContent>
          <CardFooter className="bg-secondary/10 border-t border-border pt-4 flex justify-between">
            <Button 
              variant="outline" 
              onClick={() => {
                setCurrentIndex(Math.max(0, currentIndex - 1));
                setTranscript(localAnswers[currentIndex - 1] || "");
              }}
              disabled={currentIndex === 0 || isRecording}
            >
              <ChevronLeft className="mr-2 h-4 w-4" />
              Previous
            </Button>

            {!isEvaluated ? (
              <Button 
                onClick={handleSubmitCurrentAnswer}
                disabled={isRecording || !localAnswers[currentIndex] && !transcript || submitAnswer.isPending}
                className="min-w-[120px]"
              >
                {submitAnswer.isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : "Evaluate Answer"}
              </Button>
            ) : (
              currentIndex < total - 1 ? (
                <Button 
                  onClick={() => {
                    setCurrentIndex(currentIndex + 1);
                    setTranscript(localAnswers[currentIndex + 1] || "");
                  }}
                >
                  Next Question
                  <ChevronRight className="ml-2 h-4 w-4" />
                </Button>
              ) : (
                <Button 
                  onClick={handleFinish}
                  disabled={finishInterview.isPending}
                  className="bg-primary hover:bg-primary/90 text-primary-foreground"
                >
                  {finishInterview.isPending ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : "Finish Interview"}
                </Button>
              )
            )}
          </CardFooter>
        </Card>
      </div>
    </Layout>
  );
}
