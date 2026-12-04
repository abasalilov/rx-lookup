import { getDrugs } from "@/data/drugs";

export async function GET() {
  return Response.json(getDrugs());
}
