import { parseLang, parseSlug } from "@/server/http/params";
import { fail, handle, ok } from "@/server/http/responses";
import { getQuestion } from "@/server/queries";

export async function GET(request: Request, { params }: RouteContext<"/api/v1/questions/[slug]">) {
  return handle(async () => {
    const question = await getQuestion(await parseSlug(params), parseLang(request));
    return question ? ok(question) : fail(404, "not_found", "Question not found");
  });
}
