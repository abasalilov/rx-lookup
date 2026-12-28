"use server";
import { askQuestion } from "@/lib/askSchema";
import {
  answerCoverageQuestion,
  type CoverageReply,
} from "@/lib/coverageQuestionReplies";

export type AskState = { status: "idle" } | CoverageReply;

export const askCoverage = async (
  prevSate: AskState,
  formData: FormData,
): Promise<AskState> => {
  const question = formData.get("question");
  const answer = askQuestion.safeParse({ question: question });
  if (answer.success) {
    return answerCoverageQuestion(answer.data.question);
  } else {
    return {
      status: "error",
      message: answer.error.issues[0].message,
    };
  }
};
