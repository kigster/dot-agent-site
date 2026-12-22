import type { APIRoute } from "astro";
import { socialCard } from "../../data/seo";
import { pngResponse } from "../../lib/images/render";
import { socialCardPng } from "../../lib/images/socialCard";

export const GET: APIRoute = async () =>
  pngResponse(await socialCardPng(socialCard.width, socialCard.height));
