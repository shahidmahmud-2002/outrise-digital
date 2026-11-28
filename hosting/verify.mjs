import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { join, resolve } from "node:path";
import { Miniflare, convertV4MiniflareOptions } from "miniflare";

const root = resolve("dist/server");
const config = JSON.parse(await readFile(join(root, "wrangler.json"), "utf8"));
const entry = join(root, config.main);
const origin = process.env.SITE_URL || "https://outrise.test";
// Load only the shipped module. The isolate cannot read the checkout or borrow static files.
const runtime = new Miniflare(convertV4MiniflareOptions({
  name: config.name, compatibilityDate: config.compatibility_date, compatibilityFlags: config.compatibility_flags,
  modulesRoot: root, modules: [{ type: "ESModule", path: entry, contents: await readFile(entry) }],
  d1Databases: ["DB"], r2Buckets: ["BUCKET"], bindings: { HIRING_OWNER_EMAIL: "owner@example.test" },
  host: "127.0.0.1", cf: false,
}));
const request = (pathname, options = {}) => runtime.dispatchFetch(new URL(pathname, origin), { redirect: "manual", ...options });

try {
  const home = await request("/");
  assert.equal(home.status, 200);
  const markup = await home.text();
  assert.match(markup, /<h1>[^<]+/);
  assert.match(markup, /id="growth-audit"/);
  assert.equal(home.headers.has("x-frame-options"), false);
  assert.match(home.headers.get("content-security-policy") || "", /frame-ancestors 'self' https:\/\/chatgpt\.com/);

  const assets = new Set(Array.from(markup.matchAll(/(?:href|src)="(\/_next\/static\/[^"]+)"/g), match => match[1]));
  assert.ok([...assets].some(asset => asset.endsWith(".css")));
  assert.ok([...assets].some(asset => asset.endsWith(".js")));
  assert.ok([...assets].some(asset => asset.endsWith(".woff2")));
  for (const asset of assets) {
    const response = await request(asset);
    assert.equal(response.status, 200, asset);
    assert.doesNotMatch(response.headers.get("content-type") || "", /text\/html/);
    assert.ok((await response.arrayBuffer()).byteLength > 0, asset);
  }
  for (const page of ["/services", "/services/meta-ads", "/about", "/contact", "/book-consultation"]) {
    const response = await request(page);
    assert.equal(response.status, 200, page);
    assert.match(await response.text(), /<h1\b/, page);
  }
  const jobs = await (await request("/careers")).text();
  for (const slug of ["junior-marketer", "senior-marketer", "business-development-client-relationship-executive"]) {
    assert.ok(jobs.includes(`href="/careers/${slug}"`));
    assert.match(await (await request(`/careers/${slug}`)).text(), /Submit application/);
  }
  assert.equal((await request("/careers/sales-and-support-executive")).status, 308);
  assert.equal((await request("/careers/unknown")).status, 404);
  const db = await runtime.getD1Database("DB");
  for (const name of ["0000_lumpy_prima", "0001_application_details"]) {
    const sql = await readFile(new URL(`../drizzle/${name}.sql`, import.meta.url), "utf8");
    for (const statement of sql.split("--> statement-breakpoint")) await db.prepare(statement.trim()).run();
  }
  const candidate = { id: crypto.randomUUID(), role: "junior-marketer", name: "Example Candidate", email: "candidate@example.test",
    experience: "I track paid campaign performance.", resume: "", consent: "on", trap: "", phone: "+8801712345678",
    role_level: "Junior", experience_level: "1–2 years", expected_salary: "20000", notice_period: "1 week", source: "Referral" };
  const pdf = "%PDF-1.7\nExample CV\n%%EOF";
  async function apply(body, file = new Blob([pdf])) {
    const form = new FormData();
    for (const [key,value] of Object.entries(body)) form.set(key,value);
    if (file) form.set("cv",file,"resume.pdf");
    const wire = new Response(form);
    return request("/api/applications", { method: "POST", headers: { origin, "content-type": wire.headers.get("content-type") }, body: await wire.arrayBuffer() });
  }
  assert.equal((await apply(candidate,null)).status, 422);
  assert.equal((await apply(candidate,new Blob(["not a PDF"]))).status, 422);
  assert.equal((await apply(candidate,new Blob([new Uint8Array(3*1024*1024+1)]))).status, 422);
  assert.equal((await apply({ ...candidate, role: "unknown" })).status, 422);
  for (let attempt = 0; attempt < 2; attempt++) assert.deepEqual(await (await apply(candidate)).json(), { saved: true });
  assert.equal((await db.prepare("SELECT count(*) as count FROM job_applications").first()).count, 1);
  const download = `/admin/applications/${candidate.id}/cv`;
  assert.equal((await request(download)).status,403);
  const ownerHeaders = { "oai-authenticated-user-id": "owner", "oai-authenticated-user-email": "owner@example.test" };
  const cv = await request(download, { headers: ownerHeaders });
  assert.equal(cv.headers.get("cache-control"),"private, no-store");
  assert.equal(await cv.text(),pdf);
  assert.equal((await (await runtime.getR2Bucket("BUCKET")).list()).objects.length,1);
  const dashboard = async headers => (await request("/admin/applications", { headers })).text();
  assert.doesNotMatch(await dashboard({}), /candidate@example/);
  assert.doesNotMatch(await dashboard({ "oai-authenticated-user-id": "visitor", "oai-authenticated-user-email": "visitor@example.test" }), /candidate@example/);
  assert.match(await dashboard({ "oai-authenticated-user-id": "owner", "oai-authenticated-user-email": "owner@example.test" }), /candidate@example/);
  const navigation = await request("/services/meta-ads?_rsc", { headers: { RSC: "1" } });
  assert.equal(navigation.status, 200);
  assert.match(navigation.headers.get("content-type") || "", /text\/x-component/);
  assert.ok((await navigation.text()).length > 0);
  const card = await request("/opengraph-image");
  assert.equal(card.status, 308);
  const image = await request(new URL(card.headers.get("location"), origin).pathname);
  assert.equal(image.headers.get("content-type"), "image/png");
  assert.equal(Buffer.from(await image.arrayBuffer()).readUInt32BE(0), 0x89504e47);
  const login = await request("/admin/login");
  assert.equal(login.status, 200);
  assert.equal(login.headers.get("x-frame-options"), "DENY");
  assert.match((await request("/admin")).headers.get("location") || "", /\/admin\/login/);
  const validation = await request("/api/leads", {
    method: "POST", headers: { origin, "content-type": "application/json" }, body: "{}",
  });
  assert.equal(validation.status, 422);
  assert.equal((await request("/unknown-page-check")).status, 404);
  const archive = await request("/outrise-digital-source.zip");
  if (process.argv.includes("--include-source")) {
    assert.equal(archive.headers.get("content-type"), "application/zip");
    assert.equal(archive.headers.get("cache-control"), "private, no-store");
    assert.equal(Buffer.from(await archive.arrayBuffer()).readUInt32LE(0), 0x04034b50);
  } else {
    assert.equal(archive.status, 404);
  }
  console.log(`Worker serves the homepage, ${assets.size} linked assets, public pages, social image, admin and API routes.`);
} finally {
  await runtime.dispose();
}
