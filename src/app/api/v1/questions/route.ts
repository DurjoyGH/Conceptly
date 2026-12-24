import { parseListQuery } from "@/server/http/params";
import { handle, ok } from "@/server/http/responses";
import { listQuestions } from "@/server/queries";

export async function GET(request: Request) {
  return handle(async () => {
    return ok(await listQuestions(parseListQuery(request).category));
  });
}
