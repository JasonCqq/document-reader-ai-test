function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "Request body must be valid JSON." }, { status: 400 });
  }

  if (
    typeof body !== "object" ||
    body === null ||
    !("prompt" in body) ||
    typeof body.prompt !== "string" ||
    !body.prompt.trim()
  ) {
    return Response.json({ error: "Enter a prompt before submitting." }, { status: 400 });
  }

  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return Response.json(
      { error: "GEMINI_API_KEY is missing. Add it to .env.local and restart the app." },
      { status: 500 },
    );
  }

  let response: Response;
  try {
    response = await fetch(
      "https://generativelanguage.googleapis.com/v1beta/models/gemini-4-hydrogen:generateContent",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-goog-api-key": apiKey,
        },
        body: JSON.stringify({
          contents: [{ parts: [{ text: body.prompt.trim() }] }],
        }),
      },
    );
  } catch {
    return Response.json({ error: "Could not connect to Google Gemini." }, { status: 502 });
  }

  let data: unknown;
  try {
    data = await response.json();
  } catch {
    return Response.json({ error: "Google Gemini returned an invalid response." }, { status: 502 });
  }

  if (!response.ok) {
    const message =
      isRecord(data) && isRecord(data.error) && typeof data.error.message === "string"
        ? data.error.message
        : `Google Gemini request failed with status ${response.status}.`;
    return Response.json({ error: message }, { status: 502 });
  }

  if (!isRecord(data) || !Array.isArray(data.candidates)) {
    return Response.json({ error: "Google Gemini returned an invalid response." }, { status: 502 });
  }

  const result = data.candidates
    .flatMap((candidate: unknown) => {
      if (!isRecord(candidate) || !isRecord(candidate.content) || !Array.isArray(candidate.content.parts)) {
        return [];
      }

      return candidate.content.parts.flatMap((part: unknown) =>
        isRecord(part) && typeof part.text === "string" ? [part.text] : [],
      );
    })
    .join("\n");

  if (!result) {
    return Response.json({ error: "Google Gemini returned no text result." }, { status: 502 });
  }

  return Response.json({ result });
}
