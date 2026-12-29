# Code style picks

**[Open the quiz](https://coltonspears.github.io/code-style-picks/)**

Each question shows the same C#, WPF or MVVM code written two ways. Pick the one you'd rather find in your codebase, and get a written style guide from your choices.

- 108 questions on layout, files and classes, C#, naming, comments, view models, messages, services, async and errors, XAML, and tests. It opens on the 46 that matter most.
- Pick A, B, both or neither, and add a comment to any answer.
- Copy the rules as text, or download a Markdown guide that shows both versions of the code. Use it to agree on a style with your team, or give it to an AI coding tool to follow.
- Your picks stay in your browser and are never sent anywhere.

The view model questions use [CommunityToolkit.Mvvm](https://learn.microsoft.com/dotnet/communitytoolkit/mvvm/).

## Add a question

Questions are in [`questions.js`](questions.js). Each one looks like this:

```js
q("null-check", 0, "Checking for null", "", ["is", "is null", c`
if (selected is null)
{
    Reset();
}`, "Write is null and is not null."],
["equals", "== null", c`
if (selected == null)
{
    Reset();
}`, "Write == null and != null."]);
```

In order: an id, `1` if it belongs in the short run, the title, an optional note, then the two options. An option is a key, a short name, the code and the rule it becomes. For XAML or a file tree, add `{ lang: "xaml" }` or `{ lang: "txt" }` at the end.

Make both options code that a reasonable person would write. The page decides which one is shown as A.

Then run `node check.js`. Don't change the ids or keys of existing questions, because people's saved picks refer to them.

## Run it locally

Open `index.html` in a browser. There is nothing to install or build.
