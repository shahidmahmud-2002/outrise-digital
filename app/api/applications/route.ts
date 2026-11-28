import { z } from "zod";
import { openings } from "@/lib/careers";
import { saveApplication } from "@/lib/applications";
import { sameOrigin, readSmallJson } from "@/lib/security";
import { shortText, urlSchema } from "@/lib/validation";

const schema = z.object({
  id: z.uuid(),
  role: z.string().refine(slug => openings.some(item => item.slug === slug), "Select an open position."),
  name: shortText(100, 2),
  email: z.string().trim().max(254).pipe(z.email()),
  experience: shortText(3000, 10),
  resume: urlSchema,
  consent: z.literal(true),
  trap: z.literal(""),
});

export async function POST(request: Request) {
  if (!sameOrigin(request)) return new Response(null, { status: 403 });
  let body: unknown;
  try { body = await readSmallJson(request, 24000); }
  catch { return Response.json({ message: "Send a valid application." }, { status: 400 }); }
  const result = schema.safeParse(body);
  if (!result.success) return Response.json({ message: "Check your application details.", errors: result.error.flatten().fieldErrors }, { status: 422 });
  const { id, role, name, email, experience, resume } = result.data;
  try {
    await saveApplication({ id, role, name, email, experience, resume, created_at: new Date().toISOString() });
  } catch {
    return Response.json({ message: "We couldn’t save your application. Please try again." }, { status: 503 });
  }
  return Response.json({ saved: true }, { status: 200 });
}
