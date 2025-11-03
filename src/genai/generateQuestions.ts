import z from "zod";
import model from "./genaiConfig";

const QuestionSchema = z.object({
  question: z.string().describe("Question related to topic"),
  topic: z.string().describe("Topic on which the question is based"),
});

const ArrayQuestionsSchema = z.array(QuestionSchema);

const ModelwithStructuredOutput =
  model.withStructuredOutput(ArrayQuestionsSchema);

const generateQuestions = async (skills: string[] | []) => {
  const prompt = `

        You are an interviewer asking technical questions.

        Here is a list of skills (each has a topic):

        ${JSON.stringify(skills, null, 2)}

        your task:
        Generate 2 easy, 2 medium, and 2 hard level questions based on the skills inside skills list and output in the following structured format:
        ${ArrayQuestionsSchema.description}

    `;

  // console.log(prompt)

  return await ModelwithStructuredOutput.invoke(prompt);
};

export default generateQuestions;
