const assert = require("node:assert/strict");
const fs = require("node:fs");
const data = require("../src/data/info.json");
const origin = "https://zergus.github.io";
const read = path => fs.readFileSync("build" + path, "utf8");
const sitemap = read("/sitemap.xml");
const titles = new Set();
assert(read("/robots.txt").includes(origin + "/sitemap.xml"));
for (const [lang,cv] of Object.entries(data)) {
  for (const slug of ["", "ai-automation", "nora", "nvsbot"]) {
    const suffix = slug ? "projects/" + slug + "/" : "";
    const path = (lang === "uk" ? "/uk/" : "/") + suffix;
    const html = read(path + "index.html");
    const body = html.split("<body>")[1];
    assert(body.includes(slug ? cv.projects.find(p=>p.slug === slug).title.replaceAll("&","&amp;") : "Trinetix"));
    if (!slug) for (const word of ["TypeScript","Playwright","Staff Engineer","NVSBot"]) assert(body.includes(word));
    assert(html.includes('<html lang="'+lang+'">'));
    for (const prefix of ['rel="canonical" href=', 'property="og:url" content=']) {
      assert(html.includes(prefix + '"' + origin + path + '"'));
    }
    assert(sitemap.includes("<loc>"+origin+path+"</loc>"));
    for (const [key,prefix] of [["en","/"],["uk","/uk/"]]) {
      assert(html.includes('hreflang="'+key+'" href="'+origin+prefix+suffix+'"'));
    }
    assert(html.includes('property="og:description"'));
    const schema = JSON.parse(html.match(/application\/ld\+json">(.+?)<\/script>/)[1]);
    assert.equal(schema.url,origin+path);
    titles.add(html.match(/<title>(.+?)<\/title>/)[1]);
    for (const [,link] of html.matchAll(/href="(\/[^"]*)"/g)) {
      const [file,anchor] = link.split("#");
      const target = read(file + (file.endsWith("/") ? "index.html" : ""));
      if (anchor) assert(target.includes('id="'+anchor+'"'));
    }
  }
}
assert.equal(titles.size,8);
console.log("Verified eight static pages, links, metadata and sitemap.");
