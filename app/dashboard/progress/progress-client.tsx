"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Chart } from "@/components/ui/chart";
import { Progress } from "@/components/ui/progress";

type ProgressStats = {
  totalQuizzes: number;
  averageScore: number;
  streakDays: number;
  totalAttempts: number;
};

type WeeklyData = {
  day: string;
  score: number;
  attempts: number;
}[];

type RecentQuiz = {
  name: string | null;
  score: number;
  created_at: Date | null;
};

type ProgressClientProps = {
  stats: ProgressStats;
  weeklyData: WeeklyData;
  recentQuizzes: RecentQuiz[];
};

export function ProgressClient({
  stats,
  weeklyData,
  recentQuizzes,
}: ProgressClientProps) {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">
          Progress Dashboard
        </h1>
        <p className="text-muted-foreground">
          Track your learning journey and performance metrics
        </p>
      </div>

      {/* Overview Cards */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Quizzes</CardTitle>
            <div className="text-2xl">🧠</div>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.totalQuizzes}</div>
            <p className="text-xs text-muted-foreground">Across all subjects</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Average Score</CardTitle>
            <div className="text-2xl">📊</div>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {stats.averageScore > 0 ? `${stats.averageScore}%` : "-"}
            </div>
            <p className="text-xs text-muted-foreground">
              From {stats.totalAttempts} attempts
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Streak</CardTitle>
            <div className="text-2xl">🔥</div>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.streakDays}</div>
            <p className="text-xs text-muted-foreground">Days in a row</p>
          </CardContent>
        </Card>
      </div>

      {/* Charts Section */}
      <div className="grid gap-6 md:grid-cols-2">
        {/* Weekly Performance Chart */}
        <Card>
          <CardHeader>
            <CardTitle>Weekly Performance</CardTitle>
            <p className="text-sm text-muted-foreground">
              Your quiz scores over the past week
            </p>
          </CardHeader>
          <CardContent>
            <Chart className="h-[300px]">
              <div className="h-full flex items-end justify-around space-x-2 px-4">
                {weeklyData.map((day) => (
                  <div
                    key={day.day}
                    className="flex flex-col items-center space-y-2"
                  >
                    <div className="relative w-8 h-48 bg-muted rounded-t-sm">
                      <div
                        className="absolute bottom-0 w-full bg-primary rounded-t-sm transition-all"
                        style={{
                          height:
                            day.score > 0
                              ? `${Math.max((day.score / 100) * 100, 5)}%`
                              : "0%",
                        }}
                      />
                    </div>
                    <div className="text-xs font-medium">{day.day}</div>
                    <div className="text-xs text-muted-foreground">
                      {day.score > 0 ? `${day.score}%` : "No data"}
                    </div>
                    <div className="text-xs text-muted-foreground">
                      {day.attempts}{" "}
                      {day.attempts === 1 ? "attempt" : "attempts"}
                    </div>
                  </div>
                ))}
              </div>
            </Chart>
            <div className="flex justify-center space-x-6 mt-4 text-sm">
              <div className="flex items-center space-x-2">
                <div className="w-3 h-3 bg-primary rounded-sm" />
                <span>Average Quiz Score</span>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Recent Quiz Performance */}
        <Card>
          <CardHeader>
            <CardTitle>Recent Quiz Performance</CardTitle>
            <p className="text-sm text-muted-foreground">
              Your latest quiz attempts and scores
            </p>
          </CardHeader>
          <CardContent>
            <Chart className="h-[300px]">
              <div className="space-y-3 p-4 max-h-[260px] overflow-y-auto">
                {recentQuizzes.length > 0 ? (
                  recentQuizzes.map((quiz, index) => (
                    <div key={index} className="space-y-2">
                      <div className="flex justify-between items-center">
                        <span className="text-sm font-medium">
                          {quiz.name || "Untitled Quiz"}
                        </span>
                        <div className="flex items-center space-x-2">
                          <span className="text-sm text-muted-foreground">
                            {quiz.score}%
                          </span>
                          <span className="text-xs text-muted-foreground">
                            {quiz.created_at?.toLocaleDateString() ||
                              "Unknown date"}
                          </span>
                        </div>
                      </div>
                      <div className="w-full bg-muted rounded-full h-2">
                        <div
                          className={`h-2 rounded-full transition-all ${
                            quiz.score >= 80
                              ? "bg-green-500"
                              : quiz.score >= 60
                                ? "bg-yellow-500"
                                : "bg-red-500"
                          }`}
                          style={{ width: `${quiz.score}%` }}
                        />
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="flex flex-col items-center justify-center h-full text-center space-y-2">
                    <div className="text-4xl">📝</div>
                    <p className="text-sm font-medium">No quizzes yet</p>
                    <p className="text-xs text-muted-foreground">
                      Take your first quiz to see performance data here
                    </p>
                  </div>
                )}
              </div>
            </Chart>
          </CardContent>
        </Card>
      </div>

      {/* Detailed Statistics */}
      <div className="grid gap-6 md:grid-cols-3">
        {/* Learning Goals */}
        <Card>
          <CardHeader>
            <CardTitle>Learning Goals</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <div className="flex justify-between text-sm">
                <span>Weekly Quiz Target</span>
                <span>
                  {Math.min(
                    weeklyData.reduce((sum, day) => sum + day.attempts, 0),
                    10,
                  )}
                  /10
                </span>
              </div>
              <Progress
                value={Math.min(
                  (weeklyData.reduce((sum, day) => sum + day.attempts, 0) /
                    10) *
                    100,
                  100,
                )}
                className="h-2"
              />
            </div>
            <div className="space-y-2">
              <div className="flex justify-between text-sm">
                <span>Average Score Target</span>
                <span>{stats.averageScore}/80%</span>
              </div>
              <Progress
                value={
                  stats.averageScore > 0
                    ? Math.min((stats.averageScore / 80) * 100, 100)
                    : 0
                }
                className="h-2"
              />
            </div>
          </CardContent>
        </Card>

        {/* Recent Achievements */}
        <Card>
          <CardHeader>
            <CardTitle>Recent Achievements</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {stats.averageScore >= 90 && (
              <div className="flex items-center space-x-3">
                <div className="text-2xl">🏆</div>
                <div>
                  <p className="text-sm font-medium">High Achiever</p>
                  <p className="text-xs text-muted-foreground">
                    Average score above 90%
                  </p>
                </div>
              </div>
            )}

            {stats.streakDays >= 3 && (
              <div className="flex items-center space-x-3">
                <div className="text-2xl">🎯</div>
                <div>
                  <p className="text-sm font-medium">Consistent Learner</p>
                  <p className="text-xs text-muted-foreground">
                    {stats.streakDays}-day study streak
                  </p>
                </div>
              </div>
            )}

            {stats.totalQuizzes >= 5 && (
              <div className="flex items-center space-x-3">
                <div className="text-2xl">📚</div>
                <div>
                  <p className="text-sm font-medium">Knowledge Builder</p>
                  <p className="text-xs text-muted-foreground">
                    Completed {stats.totalQuizzes} quizzes
                  </p>
                </div>
              </div>
            )}

            {stats.totalQuizzes === 0 && (
              <div className="flex items-center space-x-3">
                <div className="text-2xl">🌟</div>
                <div>
                  <p className="text-sm font-medium">Getting Started</p>
                  <p className="text-xs text-muted-foreground">
                    Create your first quiz to start tracking progress
                  </p>
                </div>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Quick Actions */}
        <Card>
          <CardHeader>
            <CardTitle>Quick Actions</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <button className="w-full p-3 text-left border rounded-lg hover:bg-accent transition-colors">
              <div className="font-medium text-sm">
                📈 View Detailed Analytics
              </div>
              <div className="text-xs text-muted-foreground">
                Deep dive into your performance
              </div>
            </button>

            <button className="w-full p-3 text-left border rounded-lg hover:bg-accent transition-colors">
              <div className="font-medium text-sm">🎯 Set New Goals</div>
              <div className="text-xs text-muted-foreground">
                Update your learning targets
              </div>
            </button>

            <button className="w-full p-3 text-left border rounded-lg hover:bg-accent transition-colors">
              <div className="font-medium text-sm">
                📊 Export Progress Report
              </div>
              <div className="text-xs text-muted-foreground">
                Download your learning summary
              </div>
            </button>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

