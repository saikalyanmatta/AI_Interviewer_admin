import { useState, useRef } from "react";
import { Link, useLocation } from "wouter";
import { useGetMe, getGetMeQueryKey, getGetInterviewSessionQueryKey } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { Layout } from "@/components/layout";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { useToast } from "@/hooks/use-toast";
import { Upload, FileText, CheckCircle2, BrainCircuit, Play, ArrowRight, Loader2, Sparkles, AlertCircle } from "lucide-react";

export default function Dashboard() {
  const [location, setLocation] = useLocation();
  const { data: user, isLoading } = useGetMe();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isUploading, setIsUploading] = useState(false);

  const handleFileUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    if (file.type !== "application/pdf" && !file.type.includes("pdf")) {
      toast({
        variant: "destructive",
        title: "Invalid file type",
        description: "Please upload a PDF file."
      });
      return;
    }

    setIsUploading(true);
    const formData = new FormData();
    formData.append("resume", file);

    try {
      const res = await fetch("/api/resume/upload", {
        method: "POST",
        body: formData
      });
      
      const data = await res.json();
      
      if (!res.ok) {
        throw new Error(data.error || "Failed to upload resume");
      }

      toast({
        title: "Resume Analyzed",
        description: "We've parsed your resume and prepared tailored interview questions."
      });
      
      queryClient.invalidateQueries({ queryKey: getGetMeQueryKey() });
      queryClient.invalidateQueries({ queryKey: getGetInterviewSessionQueryKey() });
      
    } catch (error: any) {
      toast({
        variant: "destructive",
        title: "Upload failed",
        description: error.message
      });
    } finally {
      setIsUploading(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
    }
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

  return (
    <Layout>
      <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Welcome, {user?.username}</h1>
          <p className="text-muted-foreground mt-2">Ready to level up your interview skills?</p>
        </div>

        {!user?.resumeUploaded ? (
          <Card className="border-dashed border-2 bg-card/50">
            <CardHeader className="text-center pb-2">
              <div className="mx-auto bg-primary/10 w-16 h-16 rounded-full flex items-center justify-center mb-4">
                <FileText className="h-8 w-8 text-primary" />
              </div>
              <CardTitle className="text-2xl">Upload Your Resume</CardTitle>
              <CardDescription>
                We'll analyze your experience and generate tailored technical questions for your specific role.
              </CardDescription>
            </CardHeader>
            <CardContent className="flex justify-center pb-8 pt-4">
              <input 
                type="file" 
                ref={fileInputRef}
                className="hidden" 
                accept=".pdf,application/pdf"
                onChange={handleFileUpload}
              />
              <Button size="lg" className="px-8" onClick={() => fileInputRef.current?.click()} disabled={isUploading}>
                {isUploading ? (
                  <>
                    <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                    Analyzing Resume...
                  </>
                ) : (
                  <>
                    <Upload className="mr-2 h-5 w-5" />
                    Select PDF Resume
                  </>
                )}
              </Button>
            </CardContent>
          </Card>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <Card className="md:col-span-2 border-primary/20 shadow-[0_0_20px_rgba(var(--primary),0.05)]">
              <CardHeader className="pb-3">
                <div className="flex justify-between items-start">
                  <div>
                    <CardTitle className="flex items-center gap-2">
                      <Sparkles className="h-5 w-5 text-primary" />
                      Resume Analysis Complete
                    </CardTitle>
                    <CardDescription className="mt-1">
                      Target Role: <strong className="text-foreground">{user?.detectedRole || "Software Engineer"}</strong>
                    </CardDescription>
                  </div>
                  <Badge variant="secondary" className="text-lg py-1 px-3">
                    ATS: {user?.atsScore || 0}/100
                  </Badge>
                </div>
              </CardHeader>
              <CardContent className="space-y-6">
                <div>
                  <div className="flex justify-between text-sm mb-2">
                    <span className="text-muted-foreground">ATS Compatibility Score</span>
                    <span className="font-medium text-foreground">{user?.atsScore || 0}%</span>
                  </div>
                  <Progress value={user?.atsScore || 0} className="h-2" />
                </div>
                
                {user?.matchedSkills && (
                  <div>
                    <h4 className="text-sm font-semibold mb-2">Key Skills Detected</h4>
                    <div className="flex flex-wrap gap-2">
                      {user.matchedSkills.split(',').map((skill, i) => (
                        <Badge key={i} variant="outline" className="bg-primary/5 border-primary/20 text-primary-foreground">
                          {skill.trim()}
                        </Badge>
                      ))}
                    </div>
                  </div>
                )}

                {user?.resumeFeedback && user.resumeFeedback.length > 0 && (
                  <div className="bg-destructive/5 border border-destructive/20 rounded-lg p-4">
                    <h4 className="text-sm font-semibold text-destructive flex items-center gap-2 mb-3">
                      <AlertCircle className="h-4 w-4" />
                      Areas for Improvement
                    </h4>
                    <ul className="space-y-2">
                      {user.resumeFeedback.map((feedback, i) => (
                        <li key={i} className="text-sm flex items-start gap-2 text-muted-foreground">
                          <span className="text-destructive font-bold mt-0.5">•</span>
                          {feedback}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </CardContent>
              <CardFooter className="pt-2 border-t border-border mt-4">
                <Button size="lg" className="w-full text-md h-12" onClick={() => setLocation("/interview")}>
                  <Play className="mr-2 h-5 w-5 fill-current" />
                  Start Mock Interview
                </Button>
              </CardFooter>
            </Card>

            <div className="space-y-6">
              <Card>
                <CardHeader className="pb-3">
                  <CardTitle className="text-lg flex items-center gap-2">
                    <BrainCircuit className="h-5 w-5 text-primary" />
                    Quick Actions
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  <Button variant="outline" className="w-full justify-between" onClick={() => setLocation("/self-intro")}>
                    Practice Self Intro
                    <ArrowRight className="h-4 w-4 text-muted-foreground" />
                  </Button>
                  <Button variant="outline" className="w-full justify-between" onClick={() => setLocation("/aptitude")}>
                    Take Aptitude Test
                    <ArrowRight className="h-4 w-4 text-muted-foreground" />
                  </Button>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="pb-3">
                  <CardTitle className="text-lg">Interview Status</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex items-center gap-3">
                    <CheckCircle2 className="h-5 w-5 text-primary" />
                    <div>
                      <p className="text-sm font-medium">Resume Parsed</p>
                      <p className="text-xs text-muted-foreground">Successfully extracted data</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <CheckCircle2 className="h-5 w-5 text-primary" />
                    <div>
                      <p className="text-sm font-medium">Questions Ready</p>
                      <p className="text-xs text-muted-foreground">{user?.questions?.length || 5} tailored questions generated</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        )}
      </div>
    </Layout>
  );
}
