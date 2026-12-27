import fs from "node:fs"
import path from "node:path"

// Run after docs:build. Inspect real rendered routes, assets and fragment targets.
const dist = path.resolve("docs/.vitepress/dist")
// The address used for the build; a project site is served below a path such as /repo/.
const site = process.env.TRANSLATION_SITE_URL || "/"
const base = site === "/" ? "/" : new URL(site).pathname
function walk(dir: string): string[] {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const file = path.join(dir, entry.name)
    return entry.isDirectory() ? walk(file) : [file]
  })
}
const pages = walk(dist).filter((p) => p.endsWith(".html"))
const ids = new Map(
  pages.map((p) => [
    p,
    new Set([...fs.readFileSync(p, "utf8").matchAll(/\bid="([^"]*)"/g)].map((m) => m[1])),
  ])
)
const failures: { page: string; link: string; reason: string }[] = []
let links = 0
let idPages = 0
for (const file of pages) {
  const rel = path.relative(dist, file)
  const html = fs.readFileSync(file, "utf8")
  if (rel.startsWith("id/")) {
    idPages++
    if (!html.includes('lang="id-ID"'))
      failures.push({ page: rel, link: "", reason: "language" })
    const canonical = html.match(/<link rel="canonical" href="([^"]+)"/)
    if (!canonical?.[1].startsWith(`${site}id/`))
      failures.push({ page: rel, link: canonical?.[1] || "", reason: "canonical" })
    if (
      !html.includes("Bahasa Indonesia") ||
      !html.includes("CC BY-SA 4.0") ||
      !html.includes("Ryan Yin")
    )
      failures.push({ page: rel, link: "", reason: "language switch or attribution" })
    // The home page has no sidebar, so its footer stays visible and carries the notice.
    if (rel !== "id/index.html" && !html.includes('class="translation-notice"'))
      failures.push({ page: rel, link: "", reason: "translation notice" })
  }
  for (const match of html.matchAll(/\b(?:href|src)="([^"]+)"/g)) {
    const href = match[1].replaceAll("&amp;", "&")
    if (/^(?:[a-z][a-z\d+.-]*:|\/\/)/i.test(href)) continue
    links++
    const [url, fragment] = href.split("#")
    if (url.startsWith("/") && !url.startsWith(base)) {
      failures.push({ page: rel, link: href, reason: "outside base" })
      continue
    }
    const pathname = url.startsWith("/") ? url.slice(base.length - 1) : url
    let target = pathname
      ? path.resolve(
          pathname.startsWith("/") ? dist : path.dirname(file),
          `.${pathname.startsWith("/") ? pathname : `/${pathname}`}`
        )
      : file
    if (!fs.existsSync(target) || fs.statSync(target).isDirectory()) {
      if (fs.existsSync(`${target}.html`)) target += ".html"
      else target = path.join(target, "index.html")
    }
    if (!fs.existsSync(target))
      failures.push({ page: rel, link: href, reason: "missing target" })
    else if (
      fragment &&
      ids.has(target) &&
      !ids.get(target)?.has(decodeURIComponent(fragment))
    )
      failures.push({ page: rel, link: href, reason: "missing fragment" })
  }
}
// A merge from upstream can bring back its author's analytics and comment widget, which
// would send this site's readers and comments to accounts that are not ours.
for (const file of walk(dist).filter((p) => /\.(html|js)$/.test(p)))
  if (/googletagmanager\.com|giscus\.app/.test(fs.readFileSync(file, "utf8")))
    failures.push({
      page: path.relative(dist, file),
      link: "",
      reason: "upstream analytics or comments",
    })
const expected = walk(path.resolve("docs/en")).filter((file) =>
  file.endsWith(".md")
).length
if (idPages !== expected)
  failures.push({
    page: "id/",
    link: "",
    reason: `expected ${expected} pages, found ${idPages}`,
  })
const sitemap = fs.readFileSync(path.join(dist, "sitemap.xml"), "utf8")
if (/https:\/\/nixos-and-flakes\.thiscute\.world\/id(?:\/|<)/.test(sitemap))
  failures.push({
    page: "sitemap.xml",
    link: "",
    reason: "undeclared translation hostname",
  })
console.log(JSON.stringify({ pages: pages.length, idPages, links, failures }, null, 2))
if (failures.length) process.exitCode = 1
