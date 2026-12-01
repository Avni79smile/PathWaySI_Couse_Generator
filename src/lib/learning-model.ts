import type { CourseContent, LearningExample, Progress } from "./course-types";
import { assignmentState, getAssignments, lessonKeys } from "./course-types";

type Features = LearningExample["features"];

const INITIAL_WEIGHTS: Features = [-0.5, 1.2, 0.4, 0.6, -1.1];
const MAX_EXAMPLES = 100;

function sigmoid(value: number) {
  return 1 / (1 + Math.exp(-Math.max(-20, Math.min(20, value))));
}

export function learnerFeatures(
  content: CourseContent,
  progress: Progress,
  difficulty: string,
): Features {
  const keys = lessonKeys(content);
  const scores = keys
    .map((key) => progress.lessons?.[key]?.quiz)
    .filter((score): score is number => typeof score === "number");
  const assignments = getAssignments(content);
  const solved = assignments.filter(
    (_, index) => assignmentState(content, progress, index).passed,
  ).length;
  const difficultyValue =
    difficulty === "Easy" ? 0 : difficulty === "Medium" ? 0.5 : difficulty === "Hard" ? 1 : 0.5;

  return [
    1,
    scores.length ? scores.reduce((sum, score) => sum + score / 100, 0) / scores.length : 0.5,
    keys.length ? keys.filter((key) => progress.lessons?.[key]?.done).length / keys.length : 0,
    assignments.length ? solved / assignments.length : 0,
    difficultyValue,
  ];
}

export function predictTestPassRate(features: Features, examples: LearningExample[] = []): number {
  const weights = [...INITIAL_WEIGHTS] as Features;
  const validExamples = examples
    .slice(-MAX_EXAMPLES)
    .filter(
      (example) =>
        example.features.length === weights.length &&
        example.features.every(Number.isFinite) &&
        Number.isFinite(example.outcome),
    );

  for (let epoch = 0; epoch < 120; epoch++) {
    const gradients = weights.map(() => 0);
    for (const example of validExamples) {
      const prediction = sigmoid(
        example.features.reduce((sum, value, index) => sum + value * weights[index]!, 0),
      );
      const error = prediction - Math.max(0, Math.min(1, example.outcome));
      example.features.forEach((value, index) => {
        gradients[index] = gradients[index]! + error * value;
      });
    }
    if (!validExamples.length) break;
    weights.forEach((weight, index) => {
      const regularization = index === 0 ? 0 : 0.01 * weight;
      weights[index] = weight - 0.15 * (gradients[index]! / validExamples.length + regularization);
    });
  }

  return sigmoid(features.reduce((sum, value, index) => sum + value * weights[index]!, 0));
}

export function recordLearningExample(
  progress: Progress,
  features: Features,
  testPassRate: number,
): LearningExample[] {
  return [
    ...(progress.learningExamples ?? []),
    { features, outcome: Math.max(0, Math.min(1, testPassRate)) },
  ].slice(-MAX_EXAMPLES);
}

function reviewIntervalDays(score: number, attempts: number) {
  if (score < 60) return 1;
  if (score < 80) return 3;
  if (attempts >= 3) return 30;
  if (attempts >= 2) return 14;
  return 7;
}

export function learningInsights(
  content: Pick<CourseContent, "modules">,
  progress: Progress,
  now = new Date(),
) {
  const lessons = content.modules.flatMap((module, moduleIndex) =>
    module.lessons.flatMap((lesson, lessonIndex) => {
      const key = `${moduleIndex}-${lessonIndex}`;
      const saved = progress.lessons?.[key];
      if (typeof saved?.quiz !== "number") return [];
      const lastQuizTime = saved.lastQuizAt ? Date.parse(saved.lastQuizAt) : Number.NaN;
      const reviewAt = Number.isFinite(lastQuizTime)
        ? new Date(
            lastQuizTime + reviewIntervalDays(saved.quiz, saved.quizAttempts ?? 1) * 86400000,
          )
        : null;
      return [
        {
          key,
          title: lesson.title,
          score: saved.quiz,
          reviewAt,
          due: reviewAt !== null && reviewAt.getTime() <= now.getTime(),
        },
      ];
    }),
  );
  const skillGaps = lessons
    .filter((lesson) => lesson.score < 70)
    .sort((left, right) => left.score - right.score);
  const reviewsDue = lessons
    .filter((lesson) => lesson.due)
    .sort((left, right) => left.reviewAt!.getTime() - right.reviewAt!.getTime());
  return { skillGaps, reviewsDue };
}

export function learningRecommendation(content: CourseContent, progress: Progress) {
  const assignments = getAssignments(content);
  const nextIndex = assignments.findIndex(
    (_, index) => !assignmentState(content, progress, index).passed,
  );
  const examples = progress.learningExamples ?? [];
  const insights = learningInsights(content, progress);
  const reviewLesson = insights.reviewsDue[0] ?? insights.skillGaps[0];

  if (nextIndex < 0) {
    return {
      title: reviewLesson ? `Review: ${reviewLesson.title}` : "Course assignments complete",
      estimatedPassRate: null,
      examples: examples.length,
      assignmentTitle: null,
    };
  }

  const assignment = assignments[nextIndex]!;
  const estimatedPassRate = predictTestPassRate(
    learnerFeatures(content, progress, assignment.difficulty),
    examples,
  );
  return {
    title:
      (estimatedPassRate < 0.55 || insights.reviewsDue.length > 0) && reviewLesson
        ? `Review: ${reviewLesson.title}`
        : `Try: ${assignment.title}`,
    estimatedPassRate,
    examples: examples.length,
    assignmentTitle: assignment.title,
  };
}
