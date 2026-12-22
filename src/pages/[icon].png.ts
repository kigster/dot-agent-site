import type { APIRoute, GetStaticPaths } from "astro";
import { pngIcon, pngIcons, type PngIconName } from "../lib/images/icon";
import { pngResponse } from "../lib/images/render";

export const getStaticPaths = (() =>
  Object.keys(pngIcons).map((icon) => ({ params: { icon } }))) satisfies GetStaticPaths;

export const GET: APIRoute = async ({ params }) =>
  pngResponse(await pngIcon(params.icon as PngIconName));
