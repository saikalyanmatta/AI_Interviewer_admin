import { useLocation } from "wouter";
import { useGetAptitudeRoles } from "@workspace/api-client-react";
import { Layout } from "@/components/layout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Loader2, ArrowRight, BrainCircuit } from "lucide-react";

const ROLE_ICONS: Record<string, string> = {
  "python-developer": "Py",
  "data-scientist": "DS",
  "frontend-developer": "FE",
  "backend-developer": "BE",
  "full-stack-developer": "FS",
  "machine-learning-engineer": "ML",
  "devops-engineer": "DO",
  "cloud-engineer": "CL",
  "mobile-app-developer-android-ios": "MB",
  "qa-engineer": "QA",
  "security-engineer": "SC",
  "data-engineer": "DE",
  "ai-engineer": "AI",
  "general-aptitude": "GA",
};

export default function Aptitude() {
  const [, setLocation] = useLocation();
  const { data: roles, isLoading } = useGetAptitudeRoles();

  return (
    <Layout>
      <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Aptitude Tests</h1>
          <p className="text-muted-foreground mt-1">Select a role to take a 10-question multiple-choice test.</p>
        </div>

        {isLoading ? (
          <div className="flex h-[40vh] items-center justify-center">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {(roles || []).map((role) => {
              const abbr = ROLE_ICONS[role.slug] || role.title.slice(0, 2).toUpperCase();
              return (
                <Card
                  key={role.slug}
                  className="hover:border-primary/40 transition-all cursor-pointer group"
                  onClick={() => setLocation(`/aptitude/${role.slug}`)}
                >
                  <CardContent className="p-6 flex items-center gap-4">
                    <div className="flex-shrink-0 w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center font-mono font-bold text-primary text-sm">
                      {abbr}
                    </div>
                    <div className="flex-1 min-w-0">
                      <h3 className="font-semibold text-foreground text-sm leading-tight">{role.title}</h3>
                      <p className="text-xs text-muted-foreground mt-1">10 questions</p>
                    </div>
                    <ArrowRight className="h-4 w-4 text-muted-foreground group-hover:text-primary transition-colors" />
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
