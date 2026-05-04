import { useState } from "react";
import { useGetAdminUsers, useDeleteAdminUser, getGetAdminUsersQueryKey, useGetMe } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { useLocation } from "wouter";
import { Layout } from "@/components/layout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { Loader2, Trash2, Users, Calendar, Shield, User } from "lucide-react";

function formatDate(dateStr: string) {
  return new Date(dateStr).toLocaleDateString("en-US", {
    month: "short", day: "numeric", year: "numeric",
  });
}

export default function AdminUsers() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const { data: me } = useGetMe();
  const { data: users, isLoading } = useGetAdminUsers();
  const deleteUser = useDeleteAdminUser();
  const [deletingId, setDeletingId] = useState<number | null>(null);

  if (me && me.role !== "admin") {
    setLocation("/dashboard");
    return null;
  }

  const handleDelete = (id: number, username: string) => {
    if (!confirm(`Delete user "${username}"? This cannot be undone.`)) return;
    setDeletingId(id);
    deleteUser.mutate(
      { id },
      {
        onSuccess: () => {
          toast({ title: "User deleted", description: `"${username}" has been removed.` });
          queryClient.invalidateQueries({ queryKey: getGetAdminUsersQueryKey() });
        },
        onError: () => {
          toast({ variant: "destructive", title: "Delete failed", description: "Could not delete this user." });
        },
        onSettled: () => setDeletingId(null),
      }
    );
  };

  return (
    <Layout>
      <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">User Management</h1>
            <p className="text-muted-foreground mt-1">All registered accounts on the platform.</p>
          </div>
          {!isLoading && (
            <Badge variant="secondary" className="text-sm px-3 py-1">
              {users?.length ?? 0} users
            </Badge>
          )}
        </div>

        {isLoading ? (
          <div className="flex h-[40vh] items-center justify-center">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
          </div>
        ) : !users || users.length === 0 ? (
          <Card className="text-center py-16">
            <CardContent>
              <Users className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
              <p className="text-muted-foreground">No users registered yet.</p>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-2">
            {users.map((user: any) => (
              <Card key={user.id} className="hover:border-border/80 transition-all">
                <CardContent className="p-4 flex items-center justify-between gap-4">
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-10 h-10 rounded-full bg-secondary flex items-center justify-center text-sm font-bold text-foreground flex-shrink-0">
                      {user.username?.[0]?.toUpperCase()}
                    </div>
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <p className="font-medium text-foreground">{user.username}</p>
                        <Badge
                          variant="outline"
                          className={`text-xs py-0 ${user.role === "admin" ? "border-primary/40 text-primary" : "border-border text-muted-foreground"}`}
                        >
                          {user.role === "admin" ? (
                            <><Shield className="h-3 w-3 mr-1" />admin</>
                          ) : (
                            <><User className="h-3 w-3 mr-1" />user</>
                          )}
                        </Badge>
                      </div>
                      <div className="flex items-center gap-3 mt-0.5">
                        <span className="text-xs text-muted-foreground flex items-center gap-1">
                          <Calendar className="h-3 w-3" />
                          {formatDate(user.createdAt)}
                        </span>
                        <span className="text-xs text-muted-foreground">
                          {user.interviewCount} interview{user.interviewCount !== 1 ? "s" : ""}
                        </span>
                      </div>
                    </div>
                  </div>
                  {user.username !== me?.username && (
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-8 w-8 text-muted-foreground hover:text-destructive hover:bg-destructive/10 flex-shrink-0"
                      onClick={() => handleDelete(user.id, user.username)}
                      disabled={deletingId === user.id}
                    >
                      {deletingId === user.id ? (
                        <Loader2 className="h-4 w-4 animate-spin" />
                      ) : (
                        <Trash2 className="h-4 w-4" />
                      )}
                    </Button>
                  )}
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </Layout>
  );
}
