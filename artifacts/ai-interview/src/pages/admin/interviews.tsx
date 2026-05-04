import { useState } from "react";
import { useGetAdminInterviews, useGetMe } from "@workspace/api-client-react";
import { useLocation } from "wouter";
import { Layout } from "@/components/layout";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Loader2, Search, Database, Calendar } from "lucide-react";

function formatDate(dateStr: string) {
  return new Date(dateStr).toLocaleDateString("en-US", {
    month: "short", day: "numeric", year: "numeric",
  });
}

function scoreBadgeClass(pct: number) {
  if (pct >= 80) return "bg-green-500/10 text-green-400 border-green-500/20";
  if (pct >= 60) return "bg-primary/10 text-primary border-primary/20";
  if (pct >= 40) return "bg-yellow-500/10 text-yellow-400 border-yellow-500/20";
  return "bg-destructive/10 text-destructive border-destructive/20";
}

export default function AdminInterviews() {
  const [, setLocation] = useLocation();
  const [search, setSearch] = useState("");
  const { data: me } = useGetMe();
  const { data: interviews, isLoading } = useGetAdminInterviews();

  if (me && me.role !== "admin") {
    setLocation("/dashboard");
    return null;
  }

  const filtered = (interviews || []).filter(
    (iv: any) =>
      !search ||
      iv.username?.toLowerCase().includes(search.toLowerCase()) ||
      iv.role?.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <Layout>
      <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">All Interviews</h1>
            <p className="text-muted-foreground mt-1">Complete interview history across all users.</p>
          </div>
          {!isLoading && (
            <Badge variant="secondary" className="text-sm px-3 py-1">
              {interviews?.length ?? 0} total
            </Badge>
          )}
        </div>

        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            className="pl-9"
            placeholder="Search by username or role..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        {isLoading ? (
          <div className="flex h-[40vh] items-center justify-center">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
          </div>
        ) : filtered.length === 0 ? (
          <Card className="text-center py-16">
            <CardContent>
              <Database className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
              <p className="text-muted-foreground">
                {search ? "No interviews match your search." : "No interviews yet."}
              </p>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-2">
            {filtered.map((iv: any) => (
              <Card key={iv.id} className="hover:border-border/80 transition-all">
                <CardContent className="p-4 flex items-center justify-between gap-4">
                  <div className="flex items-center gap-3 min-w-0 flex-1">
                    <div className="w-9 h-9 rounded-full bg-secondary flex items-center justify-center text-xs font-bold text-foreground flex-shrink-0">
                      {iv.username?.[0]?.toUpperCase()}
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2 flex-wrap">
                        <p className="text-sm font-semibold text-foreground">{iv.username}</p>
                        <span className="text-muted-foreground text-xs">—</span>
                        <p className="text-sm text-muted-foreground truncate">{iv.role}</p>
                      </div>
                      <div className="flex items-center gap-3 mt-0.5">
                        <span className="text-xs text-muted-foreground flex items-center gap-1">
                          <Calendar className="h-3 w-3" />
                          {formatDate(iv.interviewDate)}
                        </span>
                        <span className="text-xs text-muted-foreground">
                          {iv.answeredCount}/{iv.totalQuestions} answered
                        </span>
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-3 flex-shrink-0">
                    <div className="text-right">
                      <p className="text-sm font-bold text-foreground">{iv.totalScore}</p>
                      <p className="text-xs text-muted-foreground">/{iv.maxScore}</p>
                    </div>
                    <span className={`text-xs font-semibold px-3 py-1 rounded-full border ${scoreBadgeClass(iv.percentage)}`}>
                      {iv.percentage}%
                    </span>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </Layout>
  );
}
