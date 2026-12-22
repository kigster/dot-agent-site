import type { APIRoute } from "astro";
import { tabIcon } from "../lib/images/icon";

export const GET: APIRoute = () =>
  new Response(tabIcon, { headers: { "Content-Type": "image/svg+xml" } });
