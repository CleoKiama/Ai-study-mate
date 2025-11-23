import { db } from "@/utils/db.server";
import { requireAuth } from "@/utils/session.server";
import { quiz, quizAttempt } from "@/db/schema";
import { eq, sql, desc } from "drizzle-orm";
import { ProgressClient } from "./progress-client";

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

function getLast7Days() {
  const days = [];
  const today = new Date();
  
  for (let i = 6; i >= 0; i--) {
    const date = new Date(today);
    date.setDate(today.getDate() - i);
    days.push({
      date: date.toISOString().slice(0, 10),
      day: date.toLocaleDateString("en-US", { weekday: "short" }),
    });
  }
  
  return days;
}

export default async function ProgressPage() {
  const session = await requireAuth();
  const userId = session.user.id;

  // Fetch total quizzes count
  const [{ totalQuizzes }] = await db
    .select({
      totalQuizzes: sql<number>`COUNT(*)`,
    })
    .from(quiz)
    .where(eq(quiz.userId, userId));

  // Fetch average score and total attempts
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

  // Fetch weekly performance data (last 7 days)
  const last7Days = getLast7Days();
  const weeklyPerformanceRows = await db
    .select({
      date: sql<string>`DATE(${quizAttempt.created_at})`,
      avgScore: sql<number>`ROUND(AVG(${quizAttempt.score}))`,
      attempts: sql<number>`COUNT(*)`,
    })
    .from(quizAttempt)
    .where(eq(quizAttempt.userId, userId))
    .groupBy(sql`DATE(${quizAttempt.created_at})`)
    .orderBy(sql`DATE(${quizAttempt.created_at}) DESC`)
    .limit(7);

  // Map weekly performance to last 7 days
  const weeklyDataMap = new Map(
    weeklyPerformanceRows.map(row => [row.date, { score: Number(row.avgScore), attempts: Number(row.attempts) }])
  );

  const weeklyData = last7Days.map(({ date, day }) => ({
    day,
    score: weeklyDataMap.get(date)?.score ?? 0,
    attempts: weeklyDataMap.get(date)?.attempts ?? 0,
  }));

  // Fetch recent quiz attempts (last 10)
  const recentQuizzesData = await db
    .select({
      name: quiz.name,
      score: quizAttempt.score,
      created_at: quizAttempt.created_at,
    })
    .from(quizAttempt)
    .innerJoin(quiz, eq(quizAttempt.quizId, quiz.id))
    .where(eq(quizAttempt.userId, userId))
    .orderBy(desc(quizAttempt.created_at))
    .limit(10);

  const stats = {
    totalQuizzes: Number(totalQuizzes),
    averageScore: Number(avgScore),
    streakDays,
    totalAttempts: Number(totalAttempts),
  };

  const recentQuizzes = recentQuizzesData.map(q => ({
    name: q.name,
    score: q.score,
    created_at: q.created_at,
  }));

  return (
    <ProgressClient
      stats={stats}
      weeklyData={weeklyData}
      recentQuizzes={recentQuizzes}
    />
  );
}
