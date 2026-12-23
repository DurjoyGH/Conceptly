import { parseLang } from "@/server/http/params";
import { handle, ok } from "@/server/http/responses";
import { listCategories } from "@/server/queries";

export async function GET(request: Request) {
  return handle(async () => ok(await listCategories(parseLang(request))));
}
