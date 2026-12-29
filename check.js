// Checks questions.js and puts the code in examples/ into examples.js, which the page reads.
// Run "node check.js" after changing either.
const fs = require("fs"), path = require("path"), vm = require("vm");

const context = vm.createContext({});
vm.runInContext(fs.readFileSync(path.join(__dirname, "questions.js"), "utf8") + "\nthis.groups = GROUPS;", context);

const problems = [], seen = new Set();
for (const item of context.groups.flatMap(group => group.items)) {
  const [a, b] = item.options;
  const check = (ok, text) => ok || problems.push(`${item.id}: ${text}`);
  check(/^[a-z]+(-[a-z]+)*$/.test(item.id), "an id is lower-case words joined by hyphens");
  check(!seen.has(item.id), "another question has this id");
  check(item.title, "it needs a title");
  check(["cs", "xaml", "txt"].includes(item.lang), `unknown language "${item.lang}"`);
  check(a.key !== b.key && a.code !== b.code, "the two options are the same");
  for (const option of item.options) {
    check(/^[a-z]+$/.test(option.key) && !["either", "neither"].includes(option.key), "an option's key is one lower-case word, not either or neither");
    check(option.name && option.code && option.rule, `"${option.key}" needs a name, code and a rule`);
    check(!option.code.includes("\t") && !option.code.includes("```"), `"${option.key}" has a tab or a code fence in it`);
  }
  seen.add(item.id);
}


// examples/<question id>/<option key>/ has that option's files; shared/ has what both use.
const root = path.join(__dirname, "examples"), examples = {};
const questions = new Map(context.groups.flatMap(group => group.items).map(item => [item.id, item]));
const filesIn = (folder, start) => !fs.existsSync(folder) ? [] : fs.readdirSync(folder, { recursive: true })
  .map(name => name.replaceAll("\\", "/"))
  .filter(name => /\.(cs|xaml)$/.test(name) && !name.endsWith(".xaml.cs"))   // a .xaml.cs file only calls InitializeComponent
  .sort((a, b) => (b === start) - (a === start) || a.localeCompare(b))
  .map(name => ({ name, code: tidy(fs.readFileSync(path.join(folder, name), "utf8")) }));
// The page leaves out usings, namespaces and XAML namespace declarations.
const tidy = code => code.replaceAll("\r\n", "\n").replace(/^using [^;(]+;\n/gm, "").replace(/^namespace [^;]+;\n/m, "")
  .replace(/\s+(?:x:Class|xmlns(?::\w+)?)="[^"]*"/g, "").trim();
for (const id of fs.readdirSync(root).filter(name => fs.existsSync(path.join(root, name, "about.json")))) {
  const { about, start, compare } = JSON.parse(fs.readFileSync(path.join(root, id, "about.json"), "utf8")), item = questions.get(id);
  if (!item) { problems.push(`examples/${id}: there is no such question`); continue; }
  const keys = item.options.map(option => option.key), files = Object.fromEntries(keys.map(key => [key, filesIn(path.join(root, id, key), start)]));
  for (const key of keys) if (!files[key].length) problems.push(`examples/${id}/${key}: it has no files`);
  for (const { name, code } of Object.values(files).flat()) if (code.split("\n").some(line => line.length > 80)) problems.push(`examples/${id}: ${name} has a line over 80 characters, too long to show side by side`);
  for (const row of compare) if (!row.what || keys.some(key => !row[key])) problems.push(`examples/${id}: "${row.what}" needs text for ${keys.join(" and ")}`);
  examples[id] = { about, compare, files, shared: filesIn(path.join(root, id, "shared")) };
}
fs.writeFileSync(path.join(__dirname, "examples.js"), `// Made by check.js from the examples folder. Don't edit it by hand.\nconst EXAMPLES = ${JSON.stringify(examples, null, 1)};\n`);

console.log(problems.join("\n") || `${seen.size} questions and ${Object.keys(examples).length} full examples, no problems.`);
process.exitCode = problems.length ? 1 : 0;
