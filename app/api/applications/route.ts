import { z } from "zod";
import { openings } from "@/lib/careers";
import { saveApplication } from "@/lib/applications";
import { cvLimit, roleLevels, experienceLevels, noticePeriods, referralSources } from "@/lib/application-fields";
import { sameOrigin } from "@/lib/security";
import { shortText, urlSchema } from "@/lib/validation";

const schema = z.object({
  id: z.uuid(), role: z.string().refine(slug => openings.some(item => item.slug === slug), "Select an open position."),
  name: shortText(100, 2), email: z.string().trim().max(254).pipe(z.email()), resume: urlSchema,
  experience: z.string().trim().max(3000), phone: z.union([z.literal(""), z.string().regex(/^\+8801\d{9}$/, "Enter a valid Bangladesh mobile number.")]),
  role_level: z.union([z.literal(""), z.enum(roleLevels)]), experience_level: z.union([z.literal(""), z.enum(experienceLevels)]),
  expected_salary: z.string().trim().max(80), notice_period: z.union([z.literal(""), z.enum(noticePeriods)]),
  source: z.union([z.literal(""), z.enum(referralSources)]), consent: z.literal("on"), trap: z.literal(""),
});

const bodyLimit = cvLimit + 64 * 1024;
async function readApplication(request: Request) {
  const type = request.headers.get("content-type") || "";
  if (!type.startsWith("multipart/form-data") || !request.body) throw new TypeError();
  if (Number(request.headers.get("content-length")) > bodyLimit) throw new RangeError();
  const reader = request.body.getReader();
  const chunks: ArrayBuffer[] = [];
  let size = 0;
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    size += value.length;
    if (size > bodyLimit) { await reader.cancel(); throw new RangeError(); }
    chunks.push(new Uint8Array(value).buffer);
  }
  return new Response(new Blob(chunks), { headers: { "Content-Type": type } }).formData();
}

async function cvExtension(file: File) {
  const ext = file.name.split(".").pop()?.toLowerCase();
  const bytes = Buffer.from(await file.arrayBuffer());
  if (ext === "pdf" && bytes.subarray(0,5).toString() === "%PDF-") return ext;
  if (ext === "doc" && bytes.subarray(0,8).toString("hex") === "d0cf11e0a1b11ae1") return ext;
  if (ext === "docx" && bytes.subarray(0,4).toString("hex") === "504b0304" && bytes.includes("word/document.xml") && bytes.includes("[Content_Types].xml")) return ext;
  return null;
}

export async function POST(request: Request) {
  if (!sameOrigin(request)) return new Response(null, { status: 403 });
  let form: FormData;
  try { form = await readApplication(request); }
  catch (error) { return Response.json({ message: "Use the application form and a CV up to 3 MB." }, { status: error instanceof RangeError ? 413 : 400 }); }
  const file = form.get("cv");
  if (!file || typeof file === "string" || !file.size || file.size > cvLimit) {
    return Response.json({ message: "Choose a CV up to 3 MB." }, { status: 422 });
  }
  const ext = await cvExtension(file);
  if (!ext) return Response.json({ message: "Upload a PDF, DOC or DOCX document." }, { status: 422 });
  const result = schema.safeParse(Object.fromEntries(form));
  if (!result.success) return Response.json({ message: "Check your application details.", errors: result.error.flatten().fieldErrors }, { status: 422 });
  const { consent, trap, ...fields } = result.data;
  try {
    await saveApplication({ ...fields, cv_key: `${fields.id}/${crypto.randomUUID()}.${ext}`, created_at: new Date().toISOString() }, file);
  } catch {
    return Response.json({ message: "We couldn’t save your application. Please try again." }, { status: 503 });
  }
  return Response.json({ saved: true });
}
