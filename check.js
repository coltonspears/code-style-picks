// Checks questions.js: run "node check.js" after adding or changing a question.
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

console.log(problems.join("\n") || `${seen.size} questions, no problems.`);
process.exitCode = problems.length ? 1 : 0;
