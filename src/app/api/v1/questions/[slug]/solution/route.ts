import { parseLang, parseSlug } from "@/server/http/params";
import { fail, handle, ok } from "@/server/http/responses";
import { getSolution } from "@/server/queries";

/**
 * The interface only calls this once the thinking period is over. That wait is
 * a study aid rather than access control, so the endpoint itself is public.
 */
export async function GET(
  request: Request,
  { params }: RouteContext<"/api/v1/questions/[slug]/solution">,
) {
  return handle(async () => {
    const solution = await getSolution(await parseSlug(params), parseLang(request));
    return solution ? ok(solution) : fail(404, "not_found", "Solution not found");
  });
}
