import z from "zod";
import model from "./genaiConfig";
import type { Question } from "../models/Questions";

const QuestionStructure = z.object({
  question: z.string().describe("Question related to Topic"),
  answer: z.string().describe("Answer related to question (input answer)"),
  wrong: z.boolean().describe("Whether answer is correct"),
  correctAnswer: z.string().describe("Correct answer to the question"),
  topic: z.string().describe("Topic on which question is based"),
});

const ModelResponse = z.object({
  questions: z
    .array(QuestionStructure)
    .describe(
      "An array containing objects with question, user answer, correctness flag, correct answer, and topic"
    ),
  summary: z.string().describe("Summary about user performance"),
  strongTopics: z
    .array(z.string())
    .describe("Array of topics in which user is good at."),
  weakTopics: z
    .array(z.string())
    .describe("List of topics in which user is weak."),
});

const llmStructuredOutput = model.withStructuredOutput(ModelResponse);

async function evaluate(questions: Question[]) {
  const prompt = `
        You are an interviewer evaluating technical answers.

        Here is a list of questions (each has question, answer, and topic):

        ${JSON.stringify(questions, null, 2)}

        Your task:
        Evaluate each answer and output in the following structured format:
        ${ModelResponse.description}
    `;

  return await llmStructuredOutput.invoke(prompt);
}

export default evaluate;
