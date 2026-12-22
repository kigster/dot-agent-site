import type { APIRoute } from "astro";
import { icoIcon } from "../lib/images/icon";

export const GET: APIRoute = async () =>
  new Response(new Uint8Array(await icoIcon()), { headers: { "Content-Type": "image/x-icon" } });
