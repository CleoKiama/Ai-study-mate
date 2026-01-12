import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { db } from "@/utils/db.server";
import { requireAuth } from "@/utils/session.server";
import { llamaFile, summary, quiz, quizAttempt } from "@/db/schema";
import { eq, desc, sql } from "drizzle-orm";

function computeStreak(dates: Date[], now = new Date()): number {
  const set = new Set(dates.map(d => d.toISOString().slice(0, 10)));
  let streak = 0;
  const cur = new Date(now.toDateString());
  
  while (set.has(cur.toISOString().slice(0, 10))) {
    streak++;
    cur.setDate(cur.getDate() - 1);
  }
  
  return streak;
}

export default async function DashboardPage() {
  const session = await requireAuth();
  const userId = session.user.id;

  // Fetch documents count and most recent document
  const documents = await db
    .select({
      fileId: llamaFile.fileId,
      fileName: llamaFile.fileName,
      createdAt: llamaFile.created_at,
    })
    .from(llamaFile)
    .where(eq(llamaFile.userId, userId))
    .orderBy(desc(llamaFile.created_at))
    .limit(1);

  const documentsCount = await db
    .select({ count: sql<number>`COUNT(*)` })
    .from(llamaFile)
    .where(eq(llamaFile.userId, userId));

  // Fetch summaries count and most recent summary
  const summaries = await db
    .select({
      id: summary.id,
      title: summary.title,
      createdAt: summary.created_at,
      fileName: llamaFile.fileName,
    })
    .from(summary)
    .leftJoin(llamaFile, eq(summary.fileId, llamaFile.fileId))
    .where(eq(summary.userId, userId))
    .orderBy(desc(summary.created_at))
    .limit(1);

  const summariesCount = await db
    .select({ count: sql<number>`COUNT(*)` })
    .from(summary)
    .where(eq(summary.userId, userId));

  // Fetch quiz stats and most recent quiz
  const quizzes = await db
    .select({
      id: quiz.id,
      name: quiz.name,
      score: quiz.score,
      createdAt: quiz.created_at,
    })
    .from(quiz)
    .where(eq(quiz.userId, userId))
    .orderBy(desc(quiz.created_at))
    .limit(1);

  // Calculate average score from quiz attempts
  const [{ avgScore, totalAttempts }] = await db
    .select({
      avgScore: sql<number>`COALESCE(ROUND(AVG(${quizAttempt.score})), 0)`,
      totalAttempts: sql<number>`COUNT(*)`,
    })
    .from(quizAttempt)
    .where(eq(quizAttempt.userId, userId));

  // Calculate streak from quiz attempts
  const datesRows = await db
    .select({
      d: sql<Date>`DATE(${quizAttempt.created_at})`,
    })
    .from(quizAttempt)
    .where(eq(quizAttempt.userId, userId))
    .groupBy(sql`DATE(${quizAttempt.created_at})`)
    .orderBy(sql`DATE(${quizAttempt.created_at}) DESC`)
    .limit(60);

  const streakDays = computeStreak(datesRows.map(r => new Date(r.d)));

  const recentDocument = documents[0];
  const recentSummary = summaries[0];
  const recentQuiz = quizzes[0];
  const totalDocuments = Number(documentsCount[0]?.count ?? 0);
  const totalSummaries = Number(summariesCount[0]?.count ?? 0);
  const averageScore = Number(avgScore);
  const totalQuizAttempts = Number(totalAttempts);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Welcome back!</h1>
        <p className="text-muted-foreground">
          Here&apos;s what&apos;s happening with your studies today.
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              Total Documents
            </CardTitle>
            <span className="text-2xl">📚</span>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totalDocuments}</div>
            <p className="text-xs text-muted-foreground">
              {totalDocuments === 0 ? "Upload your first document" : "Documents uploaded"}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              Summaries Created
            </CardTitle>
            <span className="text-2xl">📝</span>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totalSummaries}</div>
            <p className="text-xs text-muted-foreground">
              {totalSummaries === 0 ? "Create your first summary" : "Summaries created"}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Quiz Average</CardTitle>
            <span className="text-2xl">🎯</span>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {totalQuizAttempts > 0 ? `${averageScore}%` : "-"}
            </div>
            <p className="text-xs text-muted-foreground">
              {totalQuizAttempts > 0 ? `From ${totalQuizAttempts} attempts` : "Take your first quiz"}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Study Streak</CardTitle>
            <span className="text-2xl">🔥</span>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {streakDays} {streakDays === 1 ? "day" : "days"}
            </div>
            <p className="text-xs text-muted-foreground">
              {streakDays > 0 ? "Keep it up!" : "Start your streak today"}
            </p>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-7">
        <Card className="col-span-4">
          <CardHeader>
            <CardTitle>Recent Activity</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-8">
              {recentDocument && (
                <div className="flex items-center">
                  <div className="w-9 h-9 bg-primary/10 rounded-full flex items-center justify-center">
                    📁
                  </div>
                  <div className="ml-4 space-y-1">
                    <p className="text-sm font-medium leading-none">
                      Uploaded &quot;{recentDocument.fileName || "Untitled"}&quot;
                    </p>
                    <p className="text-sm text-muted-foreground">
                      {recentDocument.createdAt ? new Date(recentDocument.createdAt).toLocaleDateString() : "Recently"}
                    </p>
                  </div>
                </div>
              )}

              {recentSummary && (
                <div className="flex items-center">
                  <div className="w-9 h-9 bg-accent/10 rounded-full flex items-center justify-center">
                    📝
                  </div>
                  <div className="ml-4 space-y-1">
                    <p className="text-sm font-medium leading-none">
                      Generated summary for &quot;{recentSummary.fileName || recentSummary.title}&quot;
                    </p>
                    <p className="text-sm text-muted-foreground">
                      {recentSummary.createdAt ? new Date(recentSummary.createdAt).toLocaleDateString() : "Recently"}
                    </p>
                  </div>
                </div>
              )}

              {recentQuiz && (
                <div className="flex items-center">
                  <div className="w-9 h-9 bg-secondary/10 rounded-full flex items-center justify-center">
                    🧠
                  </div>
                  <div className="ml-4 space-y-1">
                    <p className="text-sm font-medium leading-none">
                      Completed &quot;{recentQuiz.name}&quot; - {recentQuiz.score}%
                    </p>
                    <p className="text-sm text-muted-foreground">
                      {recentQuiz.createdAt ? new Date(recentQuiz.createdAt).toLocaleDateString() : "Recently"}
                    </p>
                  </div>
                </div>
              )}
            </div>
          </CardContent>
        </Card>

        <Card className="col-span-3">
          <CardHeader>
            <CardTitle>Quick Actions</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <Button asChild className="w-full">
              <Link href="/dashboard/upload">Upload Document</Link>
            </Button>
            <Button asChild variant="outline" className="w-full">
              <Link href="/dashboard/chat">Chat with Docs</Link>
            </Button>
            <Button asChild variant="outline" className="w-full">
              <Link href="/dashboard/summaries">View Summaries</Link>
            </Button>
            <Button asChild variant="outline" className="w-full">
              <Link href="/dashboard/quizzes">Take Quiz</Link>
            </Button>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
