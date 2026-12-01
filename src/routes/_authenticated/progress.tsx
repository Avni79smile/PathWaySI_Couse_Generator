import { createFileRoute, Link } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { BrainCircuit, CheckCircle2, XCircle } from "lucide-react";
import { Progress as Bar } from "@/components/ui/progress";
import { coursesQuery } from "@/lib/data";
import { courseStats } from "@/lib/course-types";
import { learningInsights, learningRecommendation } from "@/lib/learning-model";

export const Route = createFileRoute("/_authenticated/progress")({
  head: () => ({
    meta: [
      { title: "Progress — Pathway-SI" },
      { name: "description", content: "Track your learning progress." },
    ],
  }),
  loader: ({ context }) => context.queryClient.ensureQueryData(coursesQuery),
  component: ProgressPage,
});

function ProgressPage() {
  const { data } = useSuspenseQuery(coursesQuery);
  const rows = data.map((c) => ({ c, s: courseStats(c.content, c.progress) }));
  const overall = rows.length ? Math.round(rows.reduce((a, r) => a + r.s.pct, 0) / rows.length) : 0;
  return (
    <div className="space-y-6">
      <h1 className="text-4xl font-bold">Progress</h1>
      <div className="flex items-center gap-6 rounded-3xl border bg-card p-6">
        <div
          className="relative grid size-28 place-items-center rounded-full"
          style={{
            background: `conic-gradient(var(--primary) ${overall * 3.6}deg, var(--muted) 0)`,
          }}
        >
          <div className="grid size-20 place-items-center rounded-full bg-card font-display text-2xl font-bold">
            {overall}%
          </div>
        </div>
        <div>
          <p className="text-xl font-semibold">Overall completion</p>
          <p className="text-muted-foreground">
            Across {rows.length} course{rows.length === 1 ? "" : "s"}
          </p>
        </div>
      </div>
      <div className="overflow-hidden rounded-3xl border bg-card">
        {rows.map(({ c, s }) => {
          const recommendation = learningRecommendation(c.content, c.progress);
          const insights = learningInsights(c.content, c.progress);
          return (
            <div key={c.id} className="border-b p-5 last:border-0">
              <Link
                to="/course/$id"
                params={{ id: c.id }}
                className="grid items-center gap-3 hover:text-primary md:grid-cols-[2fr_1fr_1fr_1fr]"
              >
                <div>
                  <p className="font-semibold">{c.title}</p>
                  <Bar value={s.pct} className="mt-2 h-2" />
                </div>
                <p className="text-sm">
                  <span className="text-muted-foreground">Lessons</span> {s.done}/{s.totalLessons}
                </p>
                <p className="text-sm">
                  <span className="text-muted-foreground">Quiz avg</span> {s.avgQuiz}%
                </p>
                <p className="flex items-center gap-1 text-sm">
                  {s.passed ? (
                    <CheckCircle2 className="size-4 text-success" />
                  ) : (
                    <XCircle className="size-4 text-muted-foreground" />
                  )}{" "}
                  Assignments {s.solved}/{s.totalAssignments}
                </p>
              </Link>
              <div className="mt-4 flex items-start gap-3 rounded-xl bg-muted/60 p-4">
                <BrainCircuit className="mt-0.5 size-5 shrink-0 text-primary" />
                <div>
                  <p className="font-medium">Personalized learning model</p>
                  <p className="mt-1 text-sm">{recommendation.title}</p>
                  {recommendation.estimatedPassRate !== null && (
                    <p className="mt-1 text-sm text-muted-foreground">
                      Estimated test-case pass rate for {recommendation.assignmentTitle}:{" "}
                      {Math.round(recommendation.estimatedPassRate * 100)}%
                    </p>
                  )}
                  <p className="mt-1 text-xs text-muted-foreground">
                    {recommendation.examples === 0
                      ? "Baseline estimate. Submit coding assignments to train your personal model."
                      : `Trained on ${recommendation.examples} coding submission${recommendation.examples === 1 ? "" : "s"} from this course.`}
                  </p>
                  {(insights.skillGaps.length > 0 || insights.reviewsDue.length > 0) && (
                    <div className="mt-3 space-y-2 border-t pt-3">
                      <p className="text-sm font-medium">Adaptive study plan</p>
                      {insights.reviewsDue.length > 0 && (
                        <p className="text-sm text-muted-foreground">
                          Review due:{" "}
                          {insights.reviewsDue
                            .slice(0, 2)
                            .map((lesson) => lesson.title)
                            .join(", ")}
                        </p>
                      )}
                      {insights.skillGaps.length > 0 && (
                        <p className="text-sm text-muted-foreground">
                          Areas to strengthen:{" "}
                          {insights.skillGaps
                            .slice(0, 3)
                            .map((lesson) => `${lesson.title} (${lesson.score}%)`)
                            .join(", ")}
                        </p>
                      )}
                    </div>
                  )}
                </div>
              </div>
            </div>
          );
        })}
        {!rows.length && <p className="p-10 text-center text-muted-foreground">No courses yet.</p>}
      </div>
    </div>
  );
}
