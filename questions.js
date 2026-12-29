// The style questions. Each option is [key, short name, code, the rule it becomes].
// Keep an id and its keys once they are published: people's saved picks refer to them.
// q(id, core, title, note, option, option, extras): core = part of the short run; extras: lang ("cs", "xaml", "txt"),
const c = String.raw;
const GROUPS = [];
let list;
const group = (id, name) => GROUPS.push({ id, name, items: (list = []) });
const q = (id, core, title, note, a, b, extras = {}) => {
  const option = ([key, name, code, rule]) => ({ key, name, code: code.replace(/^\n|\s+$/g, ""), rule });
  list.push({ id, core: !!core, title, note, options: [option(a), option(b)], lang: "cs", ...extras });
};

/* ------------------------------------------------------------------ Layout */
group("layout", "Layout");

q("attr-lines", 1, "Where does an attribute go?", "", ["own", "On its own line", c`
[ObservableProperty]
public partial string Title { get; set; } = "";

[ObservableProperty]
public partial bool IsPinned { get; set; }`, "Put every attribute on its own line above the member."],
["same", "On the member's line", c`
[ObservableProperty] public partial string Title { get; set; } = "";

[ObservableProperty] public partial bool IsPinned { get; set; }`, "Put a member's attribute on the same line as the member."]);

q("attr-several", 0, "A property needs several attributes", "", ["separate", "One per line", c`
[ObservableProperty]
[NotifyPropertyChangedFor(nameof(DisplayTitle))]
[NotifyCanExecuteChangedFor(nameof(SaveCommand))]
public partial string Title { get; set; } = "";`, "Give each attribute its own brackets and its own line."],
["combined", "One pair of brackets", c`
[ObservableProperty, NotifyPropertyChangedFor(nameof(DisplayTitle)),
 NotifyCanExecuteChangedFor(nameof(SaveCommand))]
public partial string Title { get; set; } = "";`, "Combine a member's attributes in one pair of brackets."]);

q("attr-gap", 0, "Space between properties that have attributes", "", ["blank", "Blank line between", c`
[ObservableProperty]
public partial string Host { get; set; } = "";

[ObservableProperty]
public partial int Port { get; set; } = 443;

[ObservableProperty]
public partial bool UseTls { get; set; } = true;`, "Leave a blank line between properties that have attributes."],
["tight", "No blank lines", c`
[ObservableProperty]
public partial string Host { get; set; } = "";
[ObservableProperty]
public partial int Port { get; set; } = 443;
[ObservableProperty]
public partial bool UseTls { get; set; } = true;`, "Keep related properties together with no blank lines, even with attributes."]);

q("statement-lines", 1, "Several short statements that belong together", "", ["one", "One per line", c`
IsBusy = true;
Status = "Loading…";
_operation = new CancellationTokenSource();`, "Write one statement per line."],
["joined", "Together on a line", c`
IsBusy = true; Status = "Loading…"; _operation = new CancellationTokenSource();`, "Short related statements may share a line."]);

q("brace-place", 0, "Where does an opening brace go?", "", ["next", "On its own line", c`
public void Close()
{
    foreach (var tab in Tabs)
    {
        tab.Dispose();
    }
}`, "Put opening braces on their own line."],
["end", "At the end of the line", c`
public void Close() {
    foreach (var tab in Tabs) {
        tab.Dispose();
    }
}`, "Put opening braces at the end of the line that opens the block."]);

q("if-braces", 1, "An if with a single statement", "", ["braces", "Always braces", c`
if (tab.IsDirty)
{
    await SaveAsync(tab);
}

Tabs.Remove(tab);`, "Use braces for every if, else and loop, even around one statement."],
["bare", "No braces", c`
if (tab.IsDirty)
    await SaveAsync(tab);

Tabs.Remove(tab);`, "Leave out braces around a single statement, which goes on its own indented line."]);

q("guard-line", 1, "Guard clauses at the top of a method", "", ["short", "On one line", c`
public void Open(string path)
{
    if (path.Length == 0) return;
    if (!File.Exists(path)) return;

    Tabs.Add(new TabViewModel(path));
}`, "Guard clauses that only return, throw or continue may stay on one line."],
["block", "Like any other if", c`
public void Open(string path)
{
    if (path.Length == 0)
    {
        return;
    }

    if (!File.Exists(path))
    {
        return;
    }

    Tabs.Add(new TabViewModel(path));
}`, "Lay out guard clauses in full, with no one-line exception."]);

q("step-gaps", 1, "Blank lines inside a method", "", ["gaps", "Between the steps", c`
public async Task RenameAsync(string name)
{
    var oldPath = Document.Path;
    var newPath = Path.Combine(Path.GetDirectoryName(oldPath)!, name);

    await _files.MoveAsync(oldPath, newPath);
    Document.Path = newPath;

    _messenger.Send(new DocumentRenamedMessage(oldPath, newPath));
}`, "Separate the steps of a method with blank lines."],
["compact", "None", c`
public async Task RenameAsync(string name)
{
    var oldPath = Document.Path;
    var newPath = Path.Combine(Path.GetDirectoryName(oldPath)!, name);
    await _files.MoveAsync(oldPath, newPath);
    Document.Path = newPath;
    _messenger.Send(new DocumentRenamedMessage(oldPath, newPath));
}`, "Keep short methods compact, without blank lines inside."]);

q("accessor-lines", 0, "A property whose accessors have code", "", ["lines", "One accessor per line", c`
public string Name
{
    get => field;
    set => field = value.Trim();
} = "";`, "Put each accessor that has a body on its own line."],
["inline", "All on one line", c`
public string Name { get => field; set => field = value.Trim(); } = "";`, "Keep short accessors with bodies on the property's line."]);

q("params-wrap", 1, "A parameter list that doesn't fit", "", ["each", "One per line", c`
public OrdersViewModel(
    IOrderStore store,
    IFileDialogService files,
    IMessenger messenger,
    ILogger<OrdersViewModel> logger)
{
}`, "When a parameter list doesn't fit on one line, put every parameter on its own line."],
["fill", "Fill each line", c`
public OrdersViewModel(IOrderStore store, IFileDialogService files,
    IMessenger messenger, ILogger<OrdersViewModel> logger)
{
}`, "When a parameter list doesn't fit, fill each line before starting the next."]);

q("chain-wrap", 1, "A chain of LINQ calls", "", ["calls", "One call per line", c`
var names = orders
    .Where(order => order.IsOpen)
    .OrderBy(order => order.Due)
    .Select(order => order.Name)
    .ToList();`, "Put each call of a chain of three or more on its own line."],
["line", "One line while it fits", c`
var names = orders.Where(order => order.IsOpen).OrderBy(order => order.Due).Select(order => order.Name).ToList();`, "Keep a call chain on one line as long as it fits the line length."]);

q("ternary-wrap", 0, "A conditional expression", "", ["split", "Over three lines", c`
Status = failures == 0
    ? "Everything passed."
    : $"{failures} of {total} failed.";`, "Break a conditional expression before ? and : unless it is very short."],
["line", "On one line", c`
Status = failures == 0 ? "Everything passed." : $"{failures} of {total} failed.";`, "Keep a conditional expression on one line while it fits."]);

q("operator-place", 0, "A long condition: where does the operator go?", "", ["start", "At the start of the line", c`
var canSend = Address.Length > 0
    && !IsSending
    && Body.IsValid;`, "Break long conditions before the operator."],
["end", "At the end of the line", c`
var canSend = Address.Length > 0 &&
    !IsSending &&
    Body.IsValid;`, "Break long conditions after the operator."]);

q("line-length", 1, "How long may a line get?", "Scroll the code sideways if it's cut off.", ["short", "About 100 characters", c`
var changed = await _workspace.FindReferencesAsync(
    document.Path,
    caret.Offset,
    includeDeclaration: false,
    cancellationToken);
Status = $"{changed.Count} references in {changed.Select(r => r.Path).Distinct().Count()} files";`, "Wrap lines at about 100 characters."],
["long", "About 140 characters", c`
var changed = await _workspace.FindReferencesAsync(document.Path, caret.Offset, includeDeclaration: false, cancellationToken);
Status = $"{changed.Count} references in {changed.Select(r => r.Path).Distinct().Count()} files";`, "Let lines run to about 140 characters before wrapping."]);

q("object-init", 0, "Setting several properties on a new object", "", ["lines", "One per line", c`
var request = new SearchRequest
{
    Text = SearchText,
    MatchCase = MatchCase,
    Folder = Folder,
};`, "Put each property of an object initializer on its own line, with a trailing comma."],
["line", "On one line", c`
var request = new SearchRequest { Text = SearchText, MatchCase = MatchCase, Folder = Folder };`, "Keep an object initializer on one line while it fits."]);

q("switch-align", 0, "The arrows of a switch expression", "", ["plain", "Not lined up", c`
var icon = kind switch
{
    FileKind.Folder => "folder",
    FileKind.Xaml => "code",
    FileKind.Image => "image",
    _ => "file",
};`, "Don't pad code to line up columns."],
["aligned", "Lined up", c`
var icon = kind switch
{
    FileKind.Folder => "folder",
    FileKind.Xaml   => "code",
    FileKind.Image  => "image",
    _               => "file",
};`, "Line up the arrows of a switch expression."]);

q("arrow-wrap", 0, "A one-expression method that doesn't fit on one line", "", ["end", "Arrow ends the line", c`
private Task<IReadOnlyList<Order>> LoadAsync(CancellationToken token) =>
    _store.FindAsync(Filter, SortBy, token);`, "When an expression body wraps, leave => at the end of the first line."],
["start", "Arrow starts the next", c`
private Task<IReadOnlyList<Order>> LoadAsync(CancellationToken token)
    => _store.FindAsync(Filter, SortBy, token);`, "When an expression body wraps, start the next line with =>."]);

/* --------------------------------------------------------- Files and classes */
group("files", "Files and classes");

q("split-class", 1, "A view model has grown to 900 lines", "", ["children", "Smaller view models", c`
Features/Orders/
  OrdersViewModel.cs             160 lines
  Filter/OrderFilterViewModel.cs 140 lines
  Edit/OrderEditorViewModel.cs   220 lines
  Export/OrderExportViewModel.cs 130 lines
  Totals/OrderTotalsViewModel.cs  90 lines`, "Split a growing view model into smaller view models, one per job, organized in directories. Never spread one class over several partial files."],
["partial", "One class, several files", c`
Features/Orders/
  OrdersViewModel.cs
  OrdersViewModel.Filter.cs
  OrdersViewModel.Edit.cs
  OrdersViewModel.Export.cs
  OrdersViewModel.Totals.cs`, "A large class may be spread over partial files named after their topic."], { lang: "txt" });

q("class-size", 1, "How finely should one screen be split?", "The same screen and the same behavior.", ["fine", "Many small classes", c`
Orders/
  OrdersViewModel.cs          60 lines
  OrderFilterViewModel.cs     45 lines
  OrderSortViewModel.cs       30 lines
  OrderRowViewModel.cs        40 lines
  OrderSelectionViewModel.cs  35 lines
  OrderCommandsViewModel.cs   50 lines`, "Prefer many very small classes, each with one job, even under 50 lines."],
["medium", "A few medium ones", c`
Orders/
  OrdersViewModel.cs         170 lines
    (filter, sort, selection, commands)
  OrderRowViewModel.cs        40 lines`, "Keep closely related behavior together, and split only when a class passes about 200 lines or gains a second job."], { lang: "txt" });

q("folders", 1, "How are folders organized?", "", ["feature", "By feature", c`
Features/
  Orders/
    OrdersView.xaml
    OrdersViewModel.cs
    OrderStore.cs
  Customers/
    CustomersView.xaml
    CustomersViewModel.cs
    CustomerStore.cs`, "Organize folders by feature: a view, its view model and its services sit together."],
["kind", "By kind", c`
Views/
  OrdersView.xaml
  CustomersView.xaml
ViewModels/
  OrdersViewModel.cs
  CustomersViewModel.cs
Services/
  OrderStore.cs
  CustomerStore.cs`, "Organize folders by kind: Views, ViewModels, Services."], { lang: "txt" });

q("subfolders", 0, "A feature reaches fifteen files", "", ["nested", "Subfolders by part", c`
Features/Api/
  ApiPane.xaml
  ApiViewModel.cs
  Editors/
    BodyEditorViewModel.cs
    HeadersEditorViewModel.cs
  History/
    HistoryViewModel.cs
    HistoryStore.cs
  Import/
    CurlImporter.cs`, "Give each part of a larger feature its own subfolder."],
["flat", "One flat folder", c`
Features/Api/
  ApiPane.xaml
  ApiViewModel.cs
  BodyEditorViewModel.cs
  CurlImporter.cs
  HeadersEditorViewModel.cs
  HistoryStore.cs
  HistoryViewModel.cs`, "Keep a feature's files in one flat folder."], { lang: "txt" });

q("types-per-file", 1, "Small types that belong together", "", ["each", "One file each", c`
// OrderFilter.cs
public sealed record OrderFilter(string Text, OrderState? State);

// OrderState.cs
public enum OrderState { Open, Paid, Cancelled }

// OrderPage.cs
public sealed record OrderPage(IReadOnlyList<Order> Orders, int Total);`, "Give every type its own file, even a one-line record or enum."],
["shared", "Together in one file", c`
// OrderQueries.cs
public sealed record OrderFilter(string Text, OrderState? State);

public enum OrderState { Open, Paid, Cancelled }

public sealed record OrderPage(IReadOnlyList<Order> Orders, int Total);`, "Small records and enums used together may share a file."]);

q("member-order", 1, "What order do members come in?", "", ["kind", "By kind", c`
public partial class FilterViewModel : ObservableObject
{
    private readonly IOrderStore _store;

    public FilterViewModel(IOrderStore store) => _store = store;

    [ObservableProperty]
    public partial string Text { get; set; } = "";

    [ObservableProperty]
    public partial OrderState? State { get; set; }

    [RelayCommand]
    private void ClearText() => Text = "";

    partial void OnTextChanged(string value) => Refresh();
}`, "Order members by kind: fields, constructor, properties, commands, then private methods."],
["topic", "By topic", c`
public partial class FilterViewModel : ObservableObject
{
    private readonly IOrderStore _store;

    public FilterViewModel(IOrderStore store) => _store = store;

    [ObservableProperty]
    public partial string Text { get; set; } = "";

    partial void OnTextChanged(string value) => Refresh();

    [RelayCommand]
    private void ClearText() => Text = "";

    [ObservableProperty]
    public partial OrderState? State { get; set; }
}`, "Keep a property next to its change hook and its commands."]);

q("nested-types", 0, "A small type only one class uses", "", ["nested", "Private, inside the class", c`
public sealed class HistoryStore
{
    public void Save(IEnumerable<Order> orders) => Write(orders.Select(o => new Row(o.Id, o.Total)));

    private sealed record Row(int Id, decimal Total);
}`, "Nest a helper type privately in the only class that uses it."],
["top", "Its own top-level type", c`
public sealed class HistoryStore
{
    public void Save(IEnumerable<Order> orders) => Write(orders.Select(o => new HistoryRow(o.Id, o.Total)));
}

internal sealed record HistoryRow(int Id, decimal Total);`, "Don't nest types: make helper types top-level and internal."]);

q("regions", 0, "Marking sections in a class", "", ["none", "No regions", c`
[ObservableProperty]
public partial string Text { get; set; } = "";

[RelayCommand]
private void Clear() => Text = "";`, "Don't use #region."],
["regions", "Regions", c`
#region Properties

[ObservableProperty]
public partial string Text { get; set; } = "";

#endregion

#region Commands

[RelayCommand]
private void Clear() => Text = "";

#endregion`, "Group members of larger classes with #region."]);

q("namespace-form", 0, "Namespace declaration", "", ["file", "For the whole file", c`
namespace Shop.Orders;

public sealed class OrderStore
{
}`, "Use file-scoped namespaces."],
["block", "Around a block", c`
namespace Shop.Orders
{
    public sealed class OrderStore
    {
    }
}`, "Use block-scoped namespaces."]);

q("sealed-default", 1, "A class nobody inherits from", "", ["sealed", "Sealed", c`
public sealed partial class OrdersViewModel : ObservableObject
{
}`, "Seal every class that isn't designed to be inherited."],
["open", "Left open", c`
public partial class OrdersViewModel : ObservableObject
{
}`, "Don't write sealed unless there is a reason."]);

q("primary-ctor", 1, "Taking dependencies", "", ["classic", "Constructor and fields", c`
public sealed class OrderExporter
{
    private readonly IOrderStore _store;
    private readonly IFileDialogService _files;

    public OrderExporter(IOrderStore store, IFileDialogService files)
    {
        _store = store;
        _files = files;
    }
}`, "Take dependencies through a normal constructor into readonly fields."],
["primary", "Primary constructor", c`
public sealed class OrderExporter(IOrderStore store, IFileDialogService files)
{
    public Task ExportAsync() => files.SaveFileAsync(store.Name);
}`, "Use a primary constructor when a class only stores its dependencies."]);

q("global-usings", 0, "Namespaces the whole project uses", "", ["global", "One global file", c`
// GlobalUsings.cs
global using CommunityToolkit.Mvvm.ComponentModel;
global using CommunityToolkit.Mvvm.Input;`, "Put namespaces used across a project in GlobalUsings.cs."],
["local", "In every file", c`
// OrdersViewModel.cs
using CommunityToolkit.Mvvm.ComponentModel;
using CommunityToolkit.Mvvm.Input;`, "List each file's usings in that file."]);

/* -------------------------------------------------------------- C# language */
group("csharp", "C# language");

q("var-new", 1, "The type is written on the right", "", ["var", "var", c`
var client = new HttpClient();
var orders = new List<Order>();`, "Use var when the right side names the type."],
["target", "Type on the left, short new", c`
HttpClient client = new();
List<Order> orders = [];`, "Name the type on the left and use new() or [] on the right."]);

q("var-unclear", 1, "The type isn't visible on the right", "", ["var", "var", c`
var snapshot = await _workspace.LoadAsync(path);
var total = Calculate(snapshot);`, "Use var for locals even when the type isn't visible."],
["explicit", "The type", c`
WorkspaceSnapshot snapshot = await _workspace.LoadAsync(path);
decimal total = Calculate(snapshot);`, "Name a local's type when the right side doesn't show it."]);

q("var-builtin", 0, "Simple built-in types", "", ["var", "var", c`
var count = 0;
var name = "Untitled";
var isOpen = false;`, "Use var for built-in types too."],
["explicit", "The type", c`
int count = 0;
string name = "Untitled";
bool isOpen = false;`, "Name built-in types: int, string, bool."]);

q("expr-method", 1, "A method that returns one expression", "", ["arrow", "Arrow", c`
public bool Matches(Order order) => order.Name.Contains(Text, StringComparison.OrdinalIgnoreCase);`, "Use => for methods that return a single expression."],
["block", "Block", c`
public bool Matches(Order order)
{
    return order.Name.Contains(Text, StringComparison.OrdinalIgnoreCase);
}`, "Give every method a block body, even for one expression."]);

q("expr-void", 0, "A void method with one call", "", ["arrow", "Arrow", c`
[RelayCommand]
private void Clear() => Text = "";

partial void OnTextChanged(string value) => Refresh();`, "Use => for one-statement void methods and hooks."],
["block", "Block", c`
[RelayCommand]
private void Clear()
{
    Text = "";
}

partial void OnTextChanged(string value)
{
    Refresh();
}`, "Give methods that do something, rather than return something, a block body."]);

q("collection-expr", 1, "Creating a collection", "", ["brackets", "Brackets", c`
private readonly List<Order> _orders = [];
private static readonly string[] Verbs = ["GET", "POST", "PUT"];
IReadOnlyList<Order> all = [.. open, .. closed];`, "Use collection expressions ([]) wherever they compile."],
["new", "new and LINQ", c`
private readonly List<Order> _orders = new();
private static readonly string[] Verbs = { "GET", "POST", "PUT" };
IReadOnlyList<Order> all = open.Concat(closed).ToList();`, "Create collections with new, { } and LINQ rather than []."]);

q("null-check", 0, "Checking for null", "", ["is", "is null", c`
if (selected is null || parent is not null)
{
    Reset();
}`, "Write is null and is not null."],
["equals", "== null", c`
if (selected == null || parent != null)
{
    Reset();
}`, "Write == null and != null."]);

q("pattern-props", 0, "Several checks on one object", "", ["pattern", "Property pattern", c`
if (SelectedTab is { IsDirty: true, Path.Length: > 0 } tab)
{
    Save(tab);
}`, "Use property patterns to check several things about one object."],
["chain", "Plain conditions", c`
var tab = SelectedTab;
if (tab is not null && tab.IsDirty && tab.Path.Length > 0)
{
    Save(tab);
}`, "Write plain && conditions rather than nested property patterns."]);

q("switch-or-if", 1, "Choosing a value from several cases", "", ["switch", "Switch expression", c`
return status switch
{
    >= 200 and < 300 => "Success",
    >= 400 and < 500 => "Client error",
    >= 500 => "Server error",
    _ => "Other",
};`, "Use a switch expression to pick a value from three or more cases."],
["ifs", "A series of ifs", c`
if (status >= 200 && status < 300)
{
    return "Success";
}

if (status >= 400 && status < 500)
{
    return "Client error";
}

return status >= 500 ? "Server error" : "Other";`, "Prefer plain if statements to switch expressions with patterns."]);

q("early-return", 1, "The normal case has conditions", "", ["early", "Return early", c`
public async Task SaveAsync()
{
    if (Document is null)
    {
        return;
    }

    if (!Document.IsDirty)
    {
        return;
    }

    await _store.SaveAsync(Document);
}`, "Handle the exceptions first and return early, so the main path isn't indented."],
["nested", "Nest the main path", c`
public async Task SaveAsync()
{
    if (Document is not null)
    {
        if (Document.IsDirty)
        {
            await _store.SaveAsync(Document);
        }
    }
}`, "Keep one exit per method and nest the conditions."]);

q("ternary-or-if", 0, "Two possible values", "", ["ternary", "Conditional expression", c`
Title = path is null ? "Untitled" : Path.GetFileName(path);`, "Use ?: to choose between two values."],
["if", "if and else", c`
if (path is null)
{
    Title = "Untitled";
}
else
{
    Title = Path.GetFileName(path);
}`, "Use if and else rather than ?: when assigning."]);

q("linq-or-loop", 0, "Filtering and totalling a list", "", ["linq", "LINQ", c`
var overdue = orders
    .Where(order => order.Due < today)
    .Sum(order => order.Total);`, "Use LINQ to filter, map and total collections."],
["loop", "A loop", c`
var overdue = 0m;
foreach (var order in orders)
{
    if (order.Due < today)
    {
        overdue += order.Total;
    }
}`, "Prefer plain loops to LINQ chains."]);

q("field-keyword", 0, "A setter with a check", "", ["field", "The field keyword", c`
public int Zoom
{
    get;
    set => field = Math.Clamp(value, 10, 400);
} = 100;`, "Use the field keyword when only the property itself uses its backing field."],
["backing", "A backing field", c`
private int _zoom = 100;

public int Zoom
{
    get => _zoom;
    set => _zoom = Math.Clamp(value, 10, 400);
}`, "Declare a named backing field for properties with logic."]);

q("lazy-cache", 0, "A value worked out once, on first use", "", ["field", "field ??=", c`
public IReadOnlyList<Rule> Rules => field ??= LoadRules();`, "Cache a lazily computed value with field ??=."],
["lazy", "Lazy<T>", c`
private readonly Lazy<IReadOnlyList<Rule>> _rules = new(LoadRules);

public IReadOnlyList<Rule> Rules => _rules.Value;`, "Use Lazy<T> for values computed on first use."]);

q("record-form", 0, "A type that only holds data", "", ["positional", "Positional record", c`
public sealed record SearchRequest(string Text, bool MatchCase, string? Folder = null);`, "Declare data types as positional records."],
["properties", "Record with properties", c`
public sealed record SearchRequest
{
    public required string Text { get; init; }

    public bool MatchCase { get; init; }

    public string? Folder { get; init; }
}`, "Declare data types as records with required and init properties."]);

q("named-args", 0, "Passing true, false or null", "", ["named", "Name the argument", c`
await _store.SaveAsync(document, overwrite: true, backup: false);`, "Name arguments whose value doesn't explain itself: true, false, null and bare numbers."],
["plain", "Just the value", c`
await _store.SaveAsync(document, true, false);`, "Don't name arguments unless an optional one is skipped."]);

q("extension-or-static", 0, "A small helper about one type", "", ["extension", "Extension method", c`
if (document.Path.IsXaml())
{
    ShowDesigner(document);
}`, "Write small helpers as extension methods."],
["static", "Static method", c`
if (XamlFiles.IsXaml(document.Path))
{
    ShowDesigner(document);
}`, "Write helpers as static methods on a named class, so the call shows where they live."]);

q("local-function", 0, "A helper only one method needs", "", ["private", "Private method", c`
public string Describe() => $"{Size(Used)} of {Size(Total)}";

private static string Size(long bytes) => $"{bytes / 1024.0 / 1024.0:0.0} MB";`, "Use a private method for a helper, even if one method needs it."],
["local", "Local function", c`
public string Describe()
{
    return $"{Size(Used)} of {Size(Total)}";

    static string Size(long bytes) => $"{bytes / 1024.0 / 1024.0:0.0} MB";
}`, "Use a local function for a helper only one method needs."]);

q("tuple-or-record", 0, "Returning two values", "", ["record", "A small record", c`
public LineDelta Compare(string before, string after);

public readonly record struct LineDelta(int Added, int Removed);`, "Return a named record when a method gives back more than one value."],
["tuple", "A named tuple", c`
public (int Added, int Removed) Compare(string before, string after);`, "Return a named tuple for two or three values."]);

q("null-bang", 0, "You know it can't be null here", "", ["throw", "Say why, or throw", c`
var tab = SelectedTab
    ?? throw new InvalidOperationException("Save runs only while a tab is selected.");`, "Don't silence nullable warnings with !. Throw with a reason instead."],
["bang", "The ! operator", c`
var tab = SelectedTab!;`, "Use ! when the surrounding code guarantees a value."]);

q("end-index", 0, "The last item", "", ["index", "[^1]", c`
var last = history[^1];
var recent = history[^5..];`, "Use index and range operators: [^1], [..5]."],
["linq", "Named calls", c`
var last = history.Last();
var recent = history.TakeLast(5);`, "Use Last(), TakeLast() and similar rather than ^ and ..."]);

/* ------------------------------------------------------------------ Naming */
group("naming", "Naming");

q("async-suffix", 1, "Naming a method that returns a Task", "", ["suffix", "With Async", c`
await _store.LoadAsync(token);
await _messenger.PublishAsync(message);`, "End the name of every awaitable method in Async."],
["plain", "Without", c`
await _store.Load(token);
await _messenger.Publish(message);`, "Leave out the Async suffix unless a synchronous version exists too."]);

q("private-fields", 0, "Private fields", "", ["underscore", "_store", c`
private readonly IOrderStore _store;

public OrdersViewModel(IOrderStore store) => _store = store;`, "Start private fields with an underscore."],
["this", "this.store", c`
private readonly IOrderStore store;

public OrdersViewModel(IOrderStore store) => this.store = store;`, "Name private fields in plain camelCase and use this. where needed."]);

q("handler-names", 0, "A method that reacts to something", "", ["on", "OnDocumentSaved", c`
messenger.Register<OrdersViewModel, DocumentSavedMessage>(
    this,
    static (recipient, message) => recipient.OnDocumentSaved(message));`, "Name methods that react to something On…: OnDocumentSaved."],
["effect", "What it does", c`
messenger.Register<OrdersViewModel, DocumentSavedMessage>(
    this,
    static (recipient, message) => recipient.RefreshTotals(message));`, "Name methods that react to something after their effect: RefreshTotals."]);

q("lambda-names", 0, "Parameters of a short lambda", "", ["word", "A word", c`
var open = tabs.Where(tab => tab.IsOpen).Select(tab => tab.Path);`, "Give lambda parameters a real name: tab => tab.IsOpen."],
["letter", "A letter", c`
var open = tabs.Where(t => t.IsOpen).Select(t => t.Path);`, "One letter is fine for the parameter of a short lambda."]);

q("short-names", 1, "Long names for common things", "", ["full", "In full", c`
public async Task LoadAsync(CancellationToken cancellationToken)
{
    var viewModel = new OrdersViewModel(_store);
    await viewModel.LoadAsync(cancellationToken);
}`, "Spell names out: cancellationToken, viewModel, exception."],
["short", "Shortened", c`
public async Task LoadAsync(CancellationToken token)
{
    var vm = new OrdersViewModel(_store);
    await vm.LoadAsync(token);
}`, "Common short names are fine: token, vm, ex."]);

q("const-names", 0, "Constants", "", ["pascal", "MaxRetries", c`
private const int MaxRetries = 3;`, "Name constants in PascalCase."],
["upper", "MAX_RETRIES", c`
private const int MAX_RETRIES = 3;`, "Name constants in UPPER_CASE."]);

q("message-names", 0, "Naming a message", "", ["suffix", "DocumentSavedMessage", c`
public sealed record DocumentSavedMessage(string Path);`, "End message types in Message."],
["plain", "DocumentSaved", c`
public sealed record DocumentSaved(string Path);`, "Name messages as plain facts in the past tense, without a suffix."]);

q("bool-names", 0, "Yes or no properties", "", ["prefix", "With Is, Has or Can", c`
public bool IsBusy { get; }
public bool HasErrors { get; }
public bool CanSend { get; }`, "Start boolean names with Is, Has, Can or Should."],
["bare", "Just the word", c`
public bool Busy { get; }
public bool Failed { get; }
public bool Pinned { get; }`, "Name booleans with the bare word where it reads clearly: Busy, Pinned."]);

/* ---------------------------------------------------------------- Comments */
group("comments", "Comments");

q("comment-amount", 1, "How much gets explained?", "", ["why", "Only what's surprising", c`
var files = await _disk.ListAsync(folder);

// Git rewrites this file by renaming, so its change time can't be trusted.
var changed = files.Where(file => file.Hash != _known[file.Path]);

Changes = [.. changed];`, "Comment only on why, where the code can't show it."],
["steps", "Each step", c`
// List the files in the folder.
var files = await _disk.ListAsync(folder);

// Find the ones that changed. Git rewrites this file by renaming,
// so its change time can't be trusted.
var changed = files.Where(file => file.Hash != _known[file.Path]);

// Show them.
Changes = [.. changed];`, "Introduce each step of a method with a short comment."]);

q("xml-docs", 1, "Documentation comments on public members", "", ["useful", "Where the name isn't enough", c`
public string Title { get; }

/// <summary>Null until the first save, because a new tab has no file.</summary>
public string? Path { get; }`, "Write a summary only when it says something the name doesn't."],
["always", "On every public member", c`
/// <summary>The title shown on the tab.</summary>
public string Title { get; }

/// <summary>Null until the first save, because a new tab has no file.</summary>
public string? Path { get; }`, "Give every public type and member a summary."]);

q("doc-lines", 0, "A one-sentence summary", "", ["one", "One line", c`
/// <summary>Saves the document and clears its unsaved mark.</summary>
public Task SaveAsync();`, "Keep a one-sentence summary on one line."],
["three", "Three lines", c`
/// <summary>
/// Saves the document and clears its unsaved mark.
/// </summary>
public Task SaveAsync();`, "Put summary tags on lines of their own."]);

q("comment-place", 0, "Where does a short comment go?", "", ["above", "Above the line", c`
// Wide enough for the longest status text.
private const int StatusWidth = 180;`, "Put comments on the line above the code."],
["end", "At the end of it", c`
private const int StatusWidth = 180; // Wide enough for the longest status text.`, "Short comments may go at the end of the line."]);

/* ------------------------------------------------------------- View models */
group("viewmodels", "View models");

q("derived-notify", 0, "A property worked out from another", "", ["attribute", "Attribute on the source", c`
[ObservableProperty]
[NotifyPropertyChangedFor(nameof(DisplayTitle))]
public partial string Title { get; set; } = "";

public string DisplayTitle => Title.Length == 0 ? "Untitled" : Title;`, "Announce dependent properties with [NotifyPropertyChangedFor]."],
["hook", "In the change hook", c`
[ObservableProperty]
public partial string Title { get; set; } = "";

public string DisplayTitle => Title.Length == 0 ? "Untitled" : Title;

partial void OnTitleChanged(string value) =>
    OnPropertyChanged(nameof(DisplayTitle));`, "Announce dependent properties from the On…Changed hook."]);

q("change-hook", 1, "Several properties lead to the same action", "", ["hooks", "One hook each", c`
[ObservableProperty]
public partial string Text { get; set; } = "";

[ObservableProperty]
public partial bool ShowClosed { get; set; }

partial void OnTextChanged(string value) => Refresh();

partial void OnShowClosedChanged(bool value) => Refresh();`, "React to a property with its generated On…Changed hook, one per property. Don't override OnPropertyChanged."],
["override", "One override", c`
[ObservableProperty]
public partial string Text { get; set; } = "";

[ObservableProperty]
public partial bool ShowClosed { get; set; }

protected override void OnPropertyChanged(PropertyChangedEventArgs e)
{
    base.OnPropertyChanged(e);
    if (e.PropertyName is nameof(Text) or nameof(ShowClosed))
    {
        Refresh();
    }
}`, "Handle several properties in one OnPropertyChanged override."]);

q("command-work", 1, "Where does a command's work live?", "", ["service", "In a service", c`
[RelayCommand]
private async Task ExportAsync(CancellationToken token)
{
    var result = await _exporter.ExportAsync(Orders, token);
    Status = result.Summary;
}`, "Keep commands thin: the work lives in a service and the view model shows the result."],
["here", "In the view model", c`
[RelayCommand]
private async Task ExportAsync(CancellationToken token)
{
    var path = await _files.SaveFileAsync("Export orders", "CSV|*.csv");
    if (path is null)
    {
        return;
    }

    var lines = Orders.Select(order => $"{order.Id},{order.Total}");
    await File.WriteAllLinesAsync(path, lines, token);
    Status = $"Exported {Orders.Count} orders.";
}`, "A command may do its work in the view model while it is short and used once."]);

q("busy-state", 1, "Showing that a command is running", "", ["command", "The command knows", c`
[RelayCommand]
private Task SaveAsync(CancellationToken token) =>
    _store.SaveAsync(Document, token);

// XAML: IsIndeterminate="{Binding SaveCommand.IsRunning}"`, "Bind busy indicators to the generated command's IsRunning."],
["flag", "An IsBusy property", c`
[ObservableProperty]
public partial bool IsBusy { get; set; }

[RelayCommand]
private async Task SaveAsync(CancellationToken token)
{
    IsBusy = true;
    try
    {
        await _store.SaveAsync(Document, token);
    }
    finally
    {
        IsBusy = false;
    }
}`, "Keep an IsBusy property and reset it in finally."]);

q("can-execute", 1, "A command that can't run right now", "", ["disable", "Disable the button", c`
[ObservableProperty]
[NotifyCanExecuteChangedFor(nameof(SendCommand))]
public partial string Address { get; set; } = "";

private bool CanSend => Address.Length > 0;

[RelayCommand(CanExecute = nameof(CanSend))]
private Task SendAsync() => _client.SendAsync(Address);`, "Disable a command that can't run, with CanExecute."],
["explain", "Let it run and explain", c`
[ObservableProperty]
public partial string Address { get; set; } = "";

[RelayCommand]
private async Task SendAsync()
{
    if (Address.Length == 0)
    {
        Status = "Enter an address first.";
        return;
    }

    await _client.SendAsync(Address);
}`, "Keep commands enabled and say what is missing when they can't run."]);

q("child-vm", 1, "A group of related settings on a screen", "", ["child", "Its own view model", c`
public sealed partial class RequestViewModel : ObservableObject
{
    public ProxyViewModel Proxy { get; } = new();
}

// XAML: Text="{Binding Proxy.Host}"`, "Give a group of related settings its own child view model."],
["flat", "On the parent", c`
public sealed partial class RequestViewModel : ObservableObject
{
    [ObservableProperty]
    public partial string ProxyHost { get; set; } = "";

    [ObservableProperty]
    public partial int ProxyPort { get; set; } = 8080;
}

// XAML: Text="{Binding ProxyHost}"`, "Keep a few related settings on the parent view model with a shared prefix."]);

q("model-edit", 0, "Editing saved data", "", ["copy", "Copy in, build on save", c`
public OrderEditorViewModel(Order order)
{
    Name = order.Name;
    Total = order.Total;
}

[ObservableProperty]
public partial string Name { get; set; }

[ObservableProperty]
public partial decimal Total { get; set; }

public Order ToOrder() => new(Name, Total);`, "Copy a model's values into observable properties and build a new model on save."],
["wrap", "Wrap the model", c`
private readonly Order _order;

public OrderEditorViewModel(Order order) => _order = order;

public string Name
{
    get => _order.Name;
    set => SetProperty(_order.Name, value, _order, (order, name) => order.Name = name);
}`, "Wrap the model and write through to it with SetProperty."]);

q("validation", 0, "Checking what someone typed", "", ["attributes", "Validation attributes", c`
public sealed partial class SignUpViewModel : ObservableValidator
{
    [ObservableProperty]
    [NotifyDataErrorInfo]
    [Required]
    [EmailAddress]
    public partial string Email { get; set; } = "";
}`, "Validate input with ObservableValidator and data annotations."],
["property", "An error property", c`
public sealed partial class SignUpViewModel : ObservableObject
{
    [ObservableProperty]
    [NotifyPropertyChangedFor(nameof(EmailError))]
    public partial string Email { get; set; } = "";

    public string? EmailError => Email.Contains('@') ? null : "Enter an email address.";
}`, "Validate input with a computed error property next to each input."]);

q("list-update", 0, "Filling a bound list with new results", "", ["replace", "Replace the list", c`
[ObservableProperty]
public partial IReadOnlyList<Order> Results { get; private set; } = [];

private async Task SearchAsync() =>
    Results = await _store.FindAsync(Text);`, "Replace a bound list as a whole when all of it changes."],
["refill", "Clear and refill", c`
public ObservableCollection<Order> Results { get; } = [];

private async Task SearchAsync()
{
    var found = await _store.FindAsync(Text);
    Results.Clear();
    foreach (var order in found)
    {
        Results.Add(order);
    }
}`, "Expose one ObservableCollection for the view model's lifetime and refill it."]);

/* ----------------------------------------------------- Events and messages */
group("messages", "Messages");

q("child-changed", 1, "A parent needs to know its own child was edited", "The tab creates and owns the headers editor. With messages, each tab needs a messenger of its own, or one tab's edit would mark every tab as changed.", ["direct", "Listen to the child", c`
public RequestTabViewModel()
{
    Headers = new HeadersViewModel();
    Headers.PropertyChanged += (_, _) => IsDirty = true;
}

public HeadersViewModel Headers { get; }`, "A parent may subscribe directly to the built-in PropertyChanged of children it creates and owns."],
["message", "Receive a message", c`
public RequestTabViewModel(IMessenger tabMessenger)
{
    Headers = new HeadersViewModel(tabMessenger);
    tabMessenger.Register<RequestTabViewModel, RequestEditedMessage>(
        this,
        static (tab, _) => tab.IsDirty = true);
}

public HeadersViewModel Headers { get; }`, "Use messages even between a parent and children it owns, with a messenger scoped to that parent."]);

q("child-asks", 1, "A child asks its parent to do something", "A tab's own Close button: the parent holds the list of tabs.", ["callback", "Callback from the parent", c`
public sealed partial class TabViewModel(Action<TabViewModel> close) : ObservableObject
{
    [RelayCommand]
    private void Close() => close(this);
}`, "Give a child a callback when it has to ask its parent for something."],
["message", "Message", c`
public sealed partial class TabViewModel(IMessenger messenger) : ObservableObject
{
    [RelayCommand]
    private void Close() => messenger.Send(new CloseTabMessage(this));
}`, "A child asks its parent for something by sending a message."]);

q("custom-events", 1, "A class has news that others may want", "", ["message", "Send a message", c`
public async Task SaveAsync(Document document)
{
    await _files.WriteAsync(document.Path, document.Text);
    _messenger.Send(new DocumentSavedMessage(document.Path));
}`, "Announce news with a message. Don't declare custom events."],
["event", "Raise an event", c`
public event EventHandler<DocumentSavedEventArgs>? DocumentSaved;

public async Task SaveAsync(Document document)
{
    await _files.WriteAsync(document.Path, document.Text);
    DocumentSaved?.Invoke(this, new DocumentSavedEventArgs(document.Path));
}`, "Announce news with a typed event on the class that has it."]);

q("cross-feature", 1, "One feature needs something done by another", "The tests pane wants the editor to open a file at a line, now.", ["service", "Call an interface", c`
public sealed partial class TestsViewModel(IDocumentOpener documents) : ObservableObject
{
    [RelayCommand]
    private Task ShowSourceAsync(TestRow row) => documents.OpenAsync(row.Path, row.Line);
}`, "Ask another feature to act through a narrow interface, so the call can be awaited and followed."],
["message", "Send a message", c`
public sealed partial class TestsViewModel(IMessenger messenger) : ObservableObject
{
    [RelayCommand]
    private void ShowSource(TestRow row) => messenger.Send(new OpenDocumentMessage(row.Path, row.Line));
}`, "Ask another feature to act by sending a message, with no reference to it at all."]);

q("recipient-form", 0, "Receiving messages", "", ["interface", "ObservableRecipient", c`
public sealed partial class TotalsViewModel : ObservableRecipient, IRecipient<OrderPaidMessage>
{
    public TotalsViewModel(IMessenger messenger) : base(messenger) => IsActive = true;

    public void Receive(OrderPaidMessage message) => Total += message.Amount;
}`, "Receive messages by implementing IRecipient<T> on an ObservableRecipient."],
["register", "Register in the constructor", c`
public sealed partial class TotalsViewModel : ObservableObject
{
    public TotalsViewModel(IMessenger messenger) =>
        messenger.Register<TotalsViewModel, OrderPaidMessage>(
            this,
            static (totals, message) => totals.Total += message.Amount);
}`, "Receive messages by registering a static lambda in the constructor."]);

q("message-size", 0, "Many things about a request can change", "", ["one", "One message", c`
public sealed record RequestEditedMessage(RequestPart Part);

public enum RequestPart { Address, Headers, Body, Proxy }`, "Prefer one message with details over many message types for the same subject."],
["many", "One per change", c`
public sealed record AddressEditedMessage(string Address);

public sealed record HeadersEditedMessage;

public sealed record BodyEditedMessage(BodyMode Mode);

public sealed record ProxyEditedMessage;`, "Give every kind of news its own message type, so receivers take only what they need."]);

q("message-file", 0, "Where do message types live?", "", ["feature", "With the sender", c`
Features/Orders/
  OrdersViewModel.cs
  OrderPaidMessage.cs
Features/Documents/
  DocumentStore.cs
  DocumentSavedMessage.cs`, "Keep a message type in the feature that sends it."],
["shared", "In one shared place", c`
Messages/
  DocumentSavedMessage.cs
  OrderPaidMessage.cs
Features/Orders/
  OrdersViewModel.cs
Features/Documents/
  DocumentStore.cs`, "Keep all message types together in one Messages folder."], { lang: "txt" });

q("status-text", 1, "A small part wants to show a line in the status bar", "", ["service", "Status service", c`
public sealed class CurlImporter(IStatusReporter status)
{
    public void Import(string text) => status.Report("Imported the request.");
}`, "Report status text through an injected IStatusReporter."],
["message", "Message", c`
public sealed class CurlImporter(IMessenger messenger)
{
    public void Import(string text) => messenger.Send(new StatusMessage("Imported the request."));
}`, "Report status text by sending a StatusMessage."]);

/* -------------------------------------------------------------- Services */
group("services", "Services");

q("narrow-dependency", 1, "A child needs one thing its parent can do", "", ["narrow", "Only what it needs", c`
public sealed partial class BodyViewModel(IFileDialogService files) : ObservableObject
{
    [RelayCommand]
    private async Task PickFileAsync() =>
        FilePath = await files.OpenFileAsync("Choose a file") ?? FilePath;
}`, "Take the narrow service a class needs, never a whole parent view model."],
["parent", "The parent", c`
public sealed partial class BodyViewModel(RequestViewModel owner) : ObservableObject
{
    [RelayCommand]
    private async Task PickFileAsync() =>
        FilePath = await owner.PickFileAsync() ?? FilePath;
}`, "A child view model may take its parent and use its members."]);

q("interface-each", 1, "Does every service get an interface?", "", ["needed", "Only where something varies", c`
// Touches the disk, so tests replace it.
services.AddSingleton<IOrderStore, SqliteOrderStore>();

// Pure logic with one implementation.
services.AddSingleton<OrderCalculator>();`, "Add an interface only for a second implementation, an outside boundary or a fake in tests."],
["always", "Always", c`
services.AddSingleton<IOrderStore, SqliteOrderStore>();
services.AddSingleton<IOrderCalculator, OrderCalculator>();`, "Give every injected service an interface."]);

q("registration", 0, "Registering services", "", ["feature", "Per feature", c`
services
    .AddOrders()
    .AddCustomers()
    .AddReports();

public static IServiceCollection AddOrders(this IServiceCollection services) =>
    services
        .AddSingleton<IOrderStore, SqliteOrderStore>()
        .AddSingleton<OrdersViewModel>();`, "Register each feature's services in its own Add… extension method."],
["central", "One list", c`
// Services.cs
services.AddSingleton<IOrderStore, SqliteOrderStore>();
services.AddSingleton<OrdersViewModel>();
services.AddSingleton<ICustomerStore, CustomerStore>();
services.AddSingleton<CustomersViewModel>();`, "Register every service in one central list."]);

q("child-creation", 1, "Creating a view model for each open tab", "", ["factory", "Through a factory", c`
public sealed partial class TabsViewModel(ITabFactory tabs) : ObservableObject
{
    [RelayCommand]
    private void Open(string path) => Tabs.Add(tabs.Create(path));
}`, "Create child view models that need services through an injected factory."],
["new", "With new", c`
public sealed partial class TabsViewModel(IOrderStore store, IMessenger messenger) : ObservableObject
{
    [RelayCommand]
    private void Open(string path) => Tabs.Add(new TabViewModel(path, store, messenger));
}`, "A parent creates its children with new and passes their services on."]);

q("ctor-count", 0, "A class needs seven services", "", ["split", "Split the class", c`
public OrdersViewModel(
    OrderListViewModel orders,
    OrderEditorViewModel editor,
    OrderExportViewModel export)`, "Treat more than about five constructor parameters as a sign to split the class."],
["list", "List them all", c`
public OrdersViewModel(
    IOrderStore store,
    ICustomerStore customers,
    IFileDialogService files,
    IUserDialogService dialogs,
    IClipboardService clipboard,
    IMessenger messenger,
    ILogger<OrdersViewModel> logger)`, "A long constructor is fine when a class really uses every service in it."]);

q("pure-logic", 0, "Logic that needs no services", "", ["static", "Static class", c`
public static class OrderTotals
{
    public static decimal WithTax(decimal net, decimal rate) => net * (1 + rate);
}

Total = OrderTotals.WithTax(Net, 0.2m);`, "Put pure logic in static classes and call it directly."],
["service", "Injected service", c`
public sealed class OrderTotals
{
    public decimal WithTax(decimal net, decimal rate) => net * (1 + rate);
}

Total = _totals.WithTax(Net, 0.2m);`, "Inject logic as a service, even when it has no state."]);

q("options", 0, "Settings a service needs", "", ["options", "IOptions<T>", c`
public sealed class Uploader(IOptions<UploadOptions> options)
{
    private readonly TimeSpan _timeout = options.Value.Timeout;
}`, "Pass settings to services as IOptions<T>."],
["plain", "A plain record", c`
public sealed class Uploader(UploadSettings settings)
{
    private readonly TimeSpan _timeout = settings.Timeout;
}`, "Register settings as a plain record and inject it directly."]);

/* ------------------------------------------------------- Async and errors */
group("async", "Async and errors");

q("async-init", 1, "A view model has to load something first", "", ["method", "The owner awaits it", c`
public OrdersViewModel(IOrderStore store) => _store = store;

public async Task InitializeAsync(CancellationToken token) =>
    Orders = await _store.LoadAsync(token);`, "Never start async work in a constructor. Offer InitializeAsync and let the owner await it."],
["ctor", "The constructor starts it", c`
public OrdersViewModel(IOrderStore store)
{
    _store = store;
    _ = LoadAsync();
}

private async Task LoadAsync() =>
    Orders = await _store.LoadAsync(CancellationToken.None);`, "A constructor may start loading in the background."]);

q("catch-width", 1, "What a command catches", "", ["specific", "Errors it expects", c`
try
{
    await _store.SaveAsync(Document, token);
}
catch (IOException error)
{
    Status = $"Couldn't save: {error.Message}";
}`, "Catch only the exceptions a method expects, and let the rest reach the app's error handler."],
["broad", "Everything but cancelling", c`
try
{
    await _store.SaveAsync(Document, token);
}
catch (Exception error) when (error is not OperationCanceledException)
{
    Status = $"Couldn't save: {error.Message}";
}`, "Catch everything except cancellation at the command, so one failure never takes the app down."]);

q("try-size", 0, "How much goes inside try?", "", ["small", "Only what can fail", c`
string text;
try
{
    text = await File.ReadAllTextAsync(path, token);
}
catch (IOException error)
{
    Status = error.Message;
    return;
}

Orders = OrderParser.Parse(text);
Status = $"{Orders.Count} orders";`, "Keep try blocks down to the call that can fail."],
["whole", "The whole operation", c`
try
{
    var text = await File.ReadAllTextAsync(path, token);
    Orders = OrderParser.Parse(text);
    Status = $"{Orders.Count} orders";
}
catch (IOException error)
{
    Status = error.Message;
}`, "Let a try block hold the whole operation so it reads from top to bottom."]);

q("result-or-throw", 0, "A failure that's likely to happen", "", ["result", "Return a result", c`
var result = await _importer.ImportAsync(path, token);
if (result.Error is { } error)
{
    Status = error;
    return;
}

Orders = result.Orders;`, "Return a result type for failures that are part of normal use."],
["throw", "Throw", c`
try
{
    Orders = await _importer.ImportAsync(path, token);
}
catch (ImportException error)
{
    Status = error.Message;
}`, "Report failures with specific exceptions, including the likely ones."]);

q("cancel-param", 0, "Cancellation parameters", "", ["required", "Required", c`
public Task<Order> LoadAsync(int id, CancellationToken token);`, "Make cancellation tokens required, so callers can't forget them."],
["optional", "Optional", c`
public Task<Order> LoadAsync(int id, CancellationToken token = default);`, "Make cancellation tokens optional with = default."]);

q("arg-checks", 0, "Null checks on parameters", "Nullable warnings are errors in this example.", ["trust", "Trust the types", c`
public void Add(Order order) => _orders.Add(order);`, "Don't check for null where nullable reference types already rule it out."],
["check", "Check anyway", c`
public void Add(Order order)
{
    ArgumentNullException.ThrowIfNull(order);
    _orders.Add(order);
}`, "Check public parameters with ThrowIfNull even when nullable types are on."]);

/* ------------------------------------------------------------------- XAML */
group("xaml", "XAML");
const X = { lang: "xaml" };

q("xaml-attrs", 1, "An element with several attributes", "", ["lines", "One per line", c`
<Button Grid.Column="1"
        Margin="8,0,0,0"
        Command="{Binding SendCommand}"
        Content="Send"
        Style="{StaticResource PrimaryButton}" />`, "When an element has more than two attributes, put each on its own line."],
["fill", "Fill the line", c`
<Button Grid.Column="1" Margin="8,0,0,0" Command="{Binding SendCommand}" Content="Send"
        Style="{StaticResource PrimaryButton}" />`, "Fill each line with attributes before wrapping."], X);

q("xaml-first", 0, "Where does the first attribute go?", "", ["same", "Beside the tag", c`
<TextBox x:Name="Address"
         Text="{Binding Address, UpdateSourceTrigger=PropertyChanged}"
         MinWidth="240" />`, "Keep the first attribute beside the tag name and line the others up under it."],
["below", "On the next line", c`
<TextBox
    x:Name="Address"
    Text="{Binding Address, UpdateSourceTrigger=PropertyChanged}"
    MinWidth="240" />`, "Start wrapped attributes on the line after the tag, indented once."], X);

q("xaml-order", 0, "Which attributes come first?", "", ["layout", "Position, then content", c`
<TextBlock Grid.Row="1"
           Margin="0,4"
           VerticalAlignment="Center"
           Text="{Binding Status}"
           Foreground="{DynamicResource MutedText}" />`, "Order XAML attributes: name, position, size and margin, then content and look."],
["content", "Content, then position", c`
<TextBlock Text="{Binding Status}"
           Foreground="{DynamicResource MutedText}"
           Grid.Row="1"
           Margin="0,4"
           VerticalAlignment="Center" />`, "Order XAML attributes: name, content and bindings, then position and look."], X);

q("grid-defs", 0, "Rows and columns of a grid", "Both compile with the .NET 10 SDK.", ["short", "Short form", c`
<Grid RowDefinitions="Auto,*"
      ColumnDefinitions="200,*,Auto">
</Grid>`, "Use the short RowDefinitions and ColumnDefinitions attributes."],
["elements", "Elements", c`
<Grid>
    <Grid.RowDefinitions>
        <RowDefinition Height="Auto" />
        <RowDefinition Height="*" />
    </Grid.RowDefinitions>
    <Grid.ColumnDefinitions>
        <ColumnDefinition Width="200" />
        <ColumnDefinition Width="*" />
        <ColumnDefinition Width="Auto" />
    </Grid.ColumnDefinitions>
</Grid>`, "Write grid rows and columns as elements."], X);

q("xaml-style", 0, "The same look on several controls", "", ["style", "A named style", c`
<Style x:Key="Caption" TargetType="TextBlock">
    <Setter Property="FontSize" Value="12" />
    <Setter Property="Foreground" Value="{DynamicResource MutedText}" />
</Style>

<TextBlock Style="{StaticResource Caption}" Text="Host" />
<TextBlock Style="{StaticResource Caption}" Text="Port" />`, "Move a look into a named style as soon as two controls share it."],
["inline", "On each control", c`
<TextBlock Text="Host" FontSize="12"
           Foreground="{DynamicResource MutedText}" />
<TextBlock Text="Port" FontSize="12"
           Foreground="{DynamicResource MutedText}" />`, "Set simple looks on each control until a style is clearly worth it."], X);

q("visibility", 1, "Showing something only sometimes", "", ["converter", "Converter", c`
<TextBlock Text="{Binding Error}"
           Visibility="{Binding HasError, Converter={StaticResource VisibleWhenTrue}}" />`, "Bind Visibility to a bool through a converter."],
["trigger", "Style trigger", c`
<TextBlock Text="{Binding Error}">
    <TextBlock.Style>
        <Style TargetType="TextBlock">
            <Setter Property="Visibility" Value="Collapsed" />
            <Style.Triggers>
                <DataTrigger Binding="{Binding HasError}" Value="True">
                    <Setter Property="Visibility" Value="Visible" />
                </DataTrigger>
            </Style.Triggers>
        </Style>
    </TextBlock.Style>
</TextBlock>`, "Switch Visibility with a style trigger rather than a converter."], X);

q("view-select", 0, "Swapping between editors", "", ["template", "A template per view model", c`
<ContentControl Content="{Binding CurrentEditor}">
    <ContentControl.Resources>
        <DataTemplate DataType="{x:Type vm:JsonEditorViewModel}">
            <views:JsonEditor />
        </DataTemplate>
        <DataTemplate DataType="{x:Type vm:FormEditorViewModel}">
            <views:FormEditor />
        </DataTemplate>
    </ContentControl.Resources>
</ContentControl>`, "Choose a view with a data template per view model type."],
["visibility", "All there, one visible", c`
<Grid>
    <views:JsonEditor DataContext="{Binding Json}"
                      Visibility="{Binding IsJson, Converter={StaticResource VisibleWhenTrue}}" />
    <views:FormEditor DataContext="{Binding Form}"
                      Visibility="{Binding IsForm, Converter={StaticResource VisibleWhenTrue}}" />
</Grid>`, "Keep alternative views in the tree and switch their Visibility."], X);

q("code-behind", 1, "Something only the view cares about", "Pressing Escape in the search box moves the keyboard back to the list.", ["behavior", "Attached behavior", c`
<!-- SearchBox.xaml -->
<TextBox Text="{Binding Text}"
         b:Focus.OnEscape="{Binding ElementName=Results}" />

<!-- SearchBox.xaml.cs holds only InitializeComponent() -->`, "Keep code-behind empty: view-only interaction goes into attached behaviors."],
["handler", "A few lines of code-behind", c`
<!-- SearchBox.xaml -->
<TextBox Text="{Binding Text}"
         KeyDown="OnSearchKeyDown" />

<!-- SearchBox.xaml.cs
     private void OnSearchKeyDown(object sender, KeyEventArgs e)
     {
         if (e.Key == Key.Escape) Results.Focus();
     } -->`, "A few lines of code-behind are fine when they only concern the view."], X);

q("view-size", 1, "A pane with five sections", "", ["controls", "A control per section", c`
Features/Api/
  ApiPane.xaml             70 lines
  AddressBar.xaml          60 lines
  Editors/BodyEditor.xaml  90 lines
  Editors/AuthEditor.xaml  80 lines
  ResponseView.xaml       120 lines
  HistoryList.xaml         50 lines`, "Give each section of a larger view its own UserControl."],
["single", "One file", c`
Features/Api/
  ApiPane.xaml            470 lines`, "Keep a view in one XAML file, even when it has several sections."], { lang: "txt" });

q("xaml-comments", 0, "Finding your way in longer XAML", "", ["none", "No comments", c`
<StackPanel>
    <local:AddressBar DataContext="{Binding Address}" />
    <local:ResponseView DataContext="{Binding Response}" />
</StackPanel>`, "Don't label sections of XAML with comments."],
["labels", "Label the sections", c`
<StackPanel>
    <!-- Address -->
    <local:AddressBar DataContext="{Binding Address}" />

    <!-- Response -->
    <local:ResponseView DataContext="{Binding Response}" />
</StackPanel>`, "Label the sections of a longer XAML file with short comments."], X);

/* ------------------------------------------------------------------ Tests */
group("tests", "Tests");

q("test-names", 1, "Naming a test", "", ["sentence", "A sentence", c`
[Fact]
public void AnEmptyNameIsRefused()`, "Name a test as a sentence about the behavior."],
["parts", "Method, case, result", c`
[Fact]
public void Save_EmptyName_ReturnsError()`, "Name tests Method_Case_Result."]);

q("test-blocks", 0, "The parts of a test", "", ["spaces", "Blank lines", c`
[Fact]
public void ClearingTheTextShowsEveryOrder()
{
    var filter = new FilterViewModel(Orders) { Text = "chair" };

    filter.ClearTextCommand.Execute(null);

    Assert.Equal(Orders.Count, filter.Results.Count);
}`, "Separate the parts of a test with blank lines only."],
["labels", "Labeled", c`
[Fact]
public void ClearingTheTextShowsEveryOrder()
{
    // Arrange
    var filter = new FilterViewModel(Orders) { Text = "chair" };

    // Act
    filter.ClearTextCommand.Execute(null);

    // Assert
    Assert.Equal(Orders.Count, filter.Results.Count);
}`, "Label the parts of a test Arrange, Act and Assert."]);

q("test-scope", 1, "How much does one test check?", "", ["one", "One behavior", c`
[Fact]
public void EditingMarksTheTabUnsaved()
{
    var tab = NewTab();
    tab.Text = "changed";
    Assert.True(tab.IsDirty);
}

[Fact]
public async Task SavingClearsTheMark()
{
    var tab = NewTab();
    tab.Text = "changed";
    await tab.SaveAsync();
    Assert.False(tab.IsDirty);
}`, "Test one behavior per test."],
["story", "A short story", c`
[Fact]
public async Task ATabIsUnsavedFromTheFirstEditUntilItIsSaved()
{
    var tab = NewTab();
    Assert.False(tab.IsDirty);

    tab.Text = "changed";
    Assert.True(tab.IsDirty);

    await tab.SaveAsync();
    Assert.False(tab.IsDirty);
}`, "A test may follow a short story through several related checks."]);

q("theory", 0, "The same check with different inputs", "", ["theory", "One theory", c`
[Theory]
[InlineData("", false)]
[InlineData("a@b.co", true)]
[InlineData("a@", false)]
public void OnlyACompleteAddressIsAccepted(string text, bool accepted) =>
    Assert.Equal(accepted, EmailAddress.IsValid(text));`, "Use a theory with inline data for the same check on different inputs."],
["facts", "A fact for each", c`
[Fact]
public void AnEmptyAddressIsRefused() => Assert.False(EmailAddress.IsValid(""));

[Fact]
public void ACompleteAddressIsAccepted() => Assert.True(EmailAddress.IsValid("a@b.co"));

[Fact]
public void AnAddressWithoutADomainIsRefused() => Assert.False(EmailAddress.IsValid("a@"));`, "Write a separately named fact for each case."]);

q("fakes", 0, "Standing in for a service", "", ["hand", "A small fake class", c`
private sealed class FakeStore : IOrderStore
{
    public List<Order> Saved { get; } = [];

    public Task SaveAsync(Order order, CancellationToken token)
    {
        Saved.Add(order);
        return Task.CompletedTask;
    }
}

Assert.Single(store.Saved);`, "Write small fake classes by hand. Don't add a mocking library."],
["library", "A mocking library", c`
var store = Substitute.For<IOrderStore>();

await editor.SaveAsync();

await store.Received(1).SaveAsync(
    Arg.Any<Order>(),
    Arg.Any<CancellationToken>());`, "Use a mocking library for stand-ins."]);

q("test-setup", 0, "Setup that several tests share", "", ["helper", "A helper method", c`
[Fact]
public void ANewTabIsClean()
{
    var tab = NewTab(text: "hello");

    Assert.False(tab.IsDirty);
}

private static TabViewModel NewTab(string text = "") =>
    new(new FakeStore(), text);`, "Share setup through helper methods that each test calls."],
["ctor", "The test class's constructor", c`
private readonly TabViewModel _tab;

public TabTests() => _tab = new TabViewModel(new FakeStore(), "hello");

[Fact]
public void ANewTabIsClean() => Assert.False(_tab.IsDirty);`, "Share setup in the test class's constructor and fields."]);
