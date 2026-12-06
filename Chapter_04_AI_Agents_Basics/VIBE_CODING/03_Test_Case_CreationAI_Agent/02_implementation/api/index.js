import { handleApiRequest } from "../server.js";

export const config = { maxDuration: 60 };

export default async function handler(request, response) {
  const body = request.body && typeof request.body === "object" ? request.body : {};
  const result = await handleApiRequest(request.method, request.url, body);
  response.status(result.status).json(result.body);
}
