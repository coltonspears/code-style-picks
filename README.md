# Code style picks

**[Open the quiz](https://coltonspears.github.io/code-style-picks/)**

Each question shows the same C#, WPF or MVVM code written two ways. Pick the one you'd rather find in your codebase, and get a written style guide from your choices.

- 108 questions on layout, files and classes, C#, naming, comments, view models, messages, services, async and errors, XAML, and tests. It opens on the 46 that matter most.
- Say how strongly you feel, from "Strongly A" through "Either is fine" to "Strongly B", or pick neither. Add a comment to any answer.
- Some questions are hard to judge from a few lines. **See both as full code** opens both versions as complete, working code, with what differs in practice.
- Copy the rules as text, or download a Markdown guide that shows both versions of the code. Use it to agree on a style with your team, or give it to an AI coding tool to follow.
- Your picks stay in your browser unless you choose to share them.
- See what others picked and what they care about most. A question's results show only after you've answered it, so nobody is steered.

The view model questions use [CommunityToolkit.Mvvm](https://learn.microsoft.com/dotnet/communitytoolkit/mvvm/).

## Share your picks

Sharing is off by default. Tick **Share my picks publicly** under your style guide, and the page opens a GitHub issue here with your picks filled in. Nothing is sent until you press **Create**. Your picks and your GitHub name are then public. Comments are left out unless you include them.

The page counts the open issues labeled [`picks`](https://github.com/coltonspears/code-style-picks/issues?q=is%3Aissue+is%3Aopen+label%3Apicks), using each person's newest one. Close your issue to take your picks back.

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

## Add a full example

The `examples` folder is a .NET project. `examples/<question id>/<option key>/` has the files of one option, `shared` has what both use, and `about.json` says what differs. Add the same steps for both versions to `Program.cs`, then run:

```
dotnet run --project examples
node check.js
```

The first command fails if the two versions behave differently. It needs Windows and the .NET 10 SDK. The second puts the code into `examples.js`, which the page reads.

## Run it locally

Open `index.html` in a browser. There is nothing to install or build.

## License

[MIT](LICENSE)
