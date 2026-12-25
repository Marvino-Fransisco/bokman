import { OK_STATUS, TEXT_CONTENT_TYPE } from "./constants/reply";

export const rawResponses = {
  empty: (status: number = OK_STATUS): Response => new Response(null, { status }),
  text: (body: string, status: number = OK_STATUS): Response =>
    new Response(body, { status, headers: { "content-type": TEXT_CONTENT_TYPE } }),
  json: (body: unknown, status: number = OK_STATUS): Response => Response.json(body, { status }),
};
