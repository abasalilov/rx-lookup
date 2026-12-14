import { someServerAction } from "../fakeActions";
import TestForm from "./form";

export default function TestPage() {
  const signUpPro = someServerAction.bind(null, "pro");
  return <TestForm action={signUpPro} />;
}
