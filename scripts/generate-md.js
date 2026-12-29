const fs = require("fs");
const path = require("path");

// Define the path to the JSON file
const jsonFilePath = path.join(__dirname, "../src/data", "info.json");

// Read the JSON file
fs.readFile(jsonFilePath, "utf8", (err, data) => {
  if (err) {
    console.error("Error reading the file:", err);
    return;
  }

  const cvData = JSON.parse(data)['en'];

  // Initialize an array to hold the lines of the Markdown file
  let mdLines = [];

  // Add name and title with emojis
  mdLines.push(`# 👤 ${cvData.name}`);
  mdLines.push(`## 💼 ${cvData.title}`);
  mdLines.push("");

  // Add profile
  mdLines.push("### 📝 Profile");
  const { paragraphs, achievements, highlights, closing } = cvData.profile;
  paragraphs.forEach((paragraph) => mdLines.push(paragraph, ""));
  mdLines.push(`**${achievements.heading}**`, "");
  achievements.items.forEach((item) => mdLines.push(`- ${item}`));
  mdLines.push("", highlights.join("<br>\n"), "", closing, "");

  // Add jobs
  mdLines.push("### 🛠 Work Experience");
  cvData.jobs.forEach((job) => {
    mdLines.push(`- **${job.title}** at *${job.company}* (${job.years})`);
    if (job.achievements) {
      mdLines.push("", `  **${job.achievements.heading}**`, "");
      job.achievements.items.forEach((item) => mdLines.push(`  - ${item}`));
      mdLines.push("", `  ${job.description}`, "");
    } else {
      mdLines.push(`  - ${job.description}`);
    }
  });
  mdLines.push("");

  // Add skills
  mdLines.push("### 🌟 Skills");
  cvData.skills.forEach((skill) => {
    mdLines.push(`- **${skill.category}**: ${skill.skills.join(", ")}`);
  });
  mdLines.push("");

  mdLines.push("### 📇 Details");
  cvData.details.forEach(({ label, value, link }) => {
    const text = link ? `[${value}](${link})` : value;
    mdLines.push(`- **${label}**: ${text}`);
  });
  mdLines.push("");

  mdLines.push("### 🏅 Certifications");
  cvData.certifications.forEach(({ title, issuer, link }) => {
    mdLines.push(`- [${title}](${link}) — ${issuer}`);
  });
  mdLines.push("");

  mdLines.push("### 🎓 Education");
  cvData.education.forEach(({ degree, school, years }) => {
    mdLines.push(`- **${degree}** at *${school}* (${years})`);
  });
  mdLines.push("");

  mdLines.push("### 🌐 Languages");
  cvData.languages.forEach(({ language, level }) => {
    mdLines.push(`- **${language}**: ${level}`);
  });
  mdLines.push("");

  mdLines.push("### 🎨 Hobbies", cvData.hobbies, "");

  // Convert the array of lines into a single Markdown-formatted string
  const mdContent = mdLines.join("\n");

  // Define the path to the output Markdown file
  const mdFilePath = path.join(__dirname, "../", "README.md");

  // Write to the Markdown file
  fs.writeFile(mdFilePath, mdContent, (err) => {
    if (err) {
      console.error("Error writing the file:", err);
    } else {
      console.log("README.md file has been generated with emojis 😄");
    }
  });
});
