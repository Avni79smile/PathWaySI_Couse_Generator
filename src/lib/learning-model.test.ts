import { describe, expect, it } from "vitest";
import type { LearningExample } from "./course-types";
import { learningInsights, predictTestPassRate, recordLearningExample } from "./learning-model";

describe("personalized learning model", () => {
  it("learns different pass probabilities from coding submission outcomes", () => {
    const features: LearningExample["features"] = [1, 0.7, 0.5, 0.25, 0.5];
    const successfulExamples = Array.from({ length: 8 }, () => ({ features, outcome: 1 }));
    const unsuccessfulExamples = Array.from({ length: 8 }, () => ({ features, outcome: 0 }));

    expect(predictTestPassRate(features, successfulExamples)).toBeGreaterThan(
      predictTestPassRate(features, unsuccessfulExamples),
    );
  });

  it("bounds and limits persisted training examples", () => {
    const progress = {
      learningExamples: Array.from({ length: 100 }, () => ({
        features: [1, 0.5, 0.5, 0, 0.5] as LearningExample["features"],
        outcome: 0.5,
      })),
    };

    const examples = recordLearningExample(progress, [1, 0.5, 0.5, 0, 0.5], 2);

    expect(examples).toHaveLength(100);
    expect(examples.at(-1)?.outcome).toBe(1);
  });

  it("finds weak quiz lessons and schedules reviews from their last attempt", () => {
    const now = new Date("2026-10-27T00:00:00.000Z");
    const content = {
      modules: [
        {
          title: "Foundations",
          lessons: [
            { title: "Arrays", summary: "", scenes: [], quiz: [] },
            { title: "Functions", summary: "", scenes: [], quiz: [] },
          ],
        },
      ],
    };
    const progress = {
      lessons: {
        "0-0": { quiz: 50, quizAttempts: 1, lastQuizAt: "2026-10-25T00:00:00.000Z" },
        "0-1": { quiz: 90, quizAttempts: 1, lastQuizAt: "2026-10-25T00:00:00.000Z" },
      },
    };

    const insights = learningInsights(content, progress, now);

    expect(insights.skillGaps.map((lesson) => lesson.title)).toEqual(["Arrays"]);
    expect(insights.reviewsDue.map((lesson) => lesson.title)).toEqual(["Arrays"]);
  });
});
