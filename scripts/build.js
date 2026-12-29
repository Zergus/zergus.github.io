const fs = require("node:fs");
const React = require("react");
const { renderToStaticMarkup } = require("react-dom/server");
const CV = require("../node_modules/.cache/cv/render.cjs").default;
const data = require("../src/data/info.json");
const origin = "https://zergus.github.io";
const urls = [];
const escape = text => text.replaceAll("&","&amp;").replaceAll('"',"&quot;").replaceAll("<","&lt;");

function page(locale, project) {
  const { name, title, details, profile } = data[locale];
  const suffix = project ? "projects/" + project.slug + "/" : "";
  const path = (locale === "uk" ? "/uk/" : "/") + suffix;
  const url = origin + path;
  const heading = escape(project ? project.title + " | " + name : name + " | " + title);
  const description = escape(project?.summary || profile.paragraphs[0]);
  const person = {
    "@type": "Person", name, jobTitle: "Staff Engineer",
    worksFor: { "@type": "Organization", name: "Trinetix" },
    sameAs: [details.find(item => item.link?.includes("linkedin.com")).link, "https://github.com/Zergus"],
    url: origin + (locale === "uk" ? "/uk/" : "/")
  };
  const schema = {
    "@context": "https://schema.org", inLanguage: locale, url,
    ...(project ? { "@type": "Article", headline: project.title, author: person }
      : { "@type": "ProfilePage", mainEntity: person })
  };
  const html = `<!doctype html>
<html lang="${locale}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${heading}</title>
<meta name="description" content="${description}">
<link rel="canonical" href="${url}">
<link rel="alternate" hreflang="en" href="${origin}/${suffix}">
<link rel="alternate" hreflang="uk" href="${origin}/uk/${suffix}">
<link rel="alternate" hreflang="x-default" href="${origin}/${suffix}">
<meta property="og:title" content="${heading}">
<meta property="og:description" content="${description}">
<meta property="og:url" content="${url}">
<meta property="og:type" content="${project ? "article" : "profile"}">
<meta name="twitter:card" content="summary">
<link rel="stylesheet" href="/cv.css">
<script type="application/ld+json">${JSON.stringify(schema).replaceAll("<","\\u003c")}</script>
<script>
const legacy = new URL(location.href);
const lang = legacy.searchParams.get('lang');
if (lang === 'uk' || lang === 'en') {
  legacy.searchParams.delete('lang');
  legacy.pathname = (lang === 'uk' ? '/uk/' : '/') + '${suffix}';
  location.replace(legacy.href);
}
</script>
</head>
<body>${renderToStaticMarkup(React.createElement(CV,{locale,slug:project?.slug}))}</body>
</html>`;
  fs.mkdirSync("build" + path,{recursive:true});
  fs.writeFileSync("build" + path + "index.html",html);
  urls.push(url);
}

async function build() {
  for (const [locale, cv] of Object.entries(data)) {
    page(locale);
    cv.projects.forEach(project => page(locale,project));
  }
  const {css} = await require("postcss")([require("tailwindcss"),require("autoprefixer")])
    .process(fs.readFileSync("src/index.css","utf8"),{from:"src/index.css"});
  fs.writeFileSync("build/cv.css",css);
  fs.copyFileSync("src/404.html","build/404.html");
  fs.writeFileSync("build/robots.txt","User-agent: *\nAllow: /\nSitemap: "+origin+"/sitemap.xml\n");
  fs.writeFileSync("build/sitemap.xml",'<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'+
    urls.map(url=>"<url><loc>"+url+"</loc></url>").join("\n")+"</urlset>");
}
build().catch(error => { console.error(error); process.exitCode = 1; });
