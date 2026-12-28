"use server";
import { askQuestion } from "@/lib/askSchema";
export type AskState =
  | { status: "idle" }
  | { status: "answered"; answer: string }
  | {
      status: "error";
      message: string;
    };

export const askCoverage = async (
  prevSate: AskState,
  formData: FormData,
): Promise<AskState> => {
  const question = formData.get("question");
  const answer = askQuestion.safeParse({ question: question });
  console.log("asfasdf", answer);
  if (answer.success) {
    return {
      status: "answered",
      answer: `You asked: ${answer.data.question}`,
    };
  } else {
    return {
      status: "error",
      message: answer.error.issues[0].message,
    };
  }
};
