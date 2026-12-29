// Runs the same steps through both versions of every example and fails if they behave differently.
using System.Windows;
using System.Windows.Controls;
using System.Windows.Media;
using CommunityToolkit.Mvvm.Input;
using CommunityToolkit.Mvvm.Messaging;

var failed = false;
Compare("class-size", await ClassSizeSteps.Medium(), await ClassSizeSteps.Fine());
Compare("split-class", await SplitClassSteps.Children(), await SplitClassSteps.Partial());
Compare("view-size", OnUiThread(() => ViewSteps(new ViewSize.Controls.ApiPane())), OnUiThread(() => ViewSteps(new ViewSize.Single.ApiPane())));
Compare("child-changed", ChildChangedSteps.Direct(), ChildChangedSteps.Message());
Compare("child-asks", ChildAsksSteps.Callback(), ChildAsksSteps.Message());
Compare("custom-events", await CustomEventsSteps.Message(), await CustomEventsSteps.Event());
Compare("cross-feature", await CrossFeatureSteps.Service(), await CrossFeatureSteps.Message());
return failed ? 1 : 0;

void Compare(string id, List<string> first, List<string> second)
{
    var same = first.Count > 0 && first.SequenceEqual(second);
    failed |= !same;
    Console.WriteLine($"{(same ? "same     " : "DIFFERENT")} {id}");
    foreach (var (a, b) in first.Zip(second))
    {
        Console.WriteLine(a == b ? $"            {a}" : $"            {a}  <>  {b}");
    }
}

static T OnUiThread<T>(Func<T> work)
{
    T? result = default;
    Exception? error = null;
    var thread = new Thread(() =>
    {
        try
        {
            result = work();
        }
        catch (Exception e)
        {
            error = e;
        }
    });
    thread.SetApartmentState(ApartmentState.STA);
    thread.Start();
    thread.Join();
    return error is null ? result! : throw new InvalidOperationException("The view failed.", error);
}

static List<string> ViewSteps(UserControl view)
{
    var model = new ViewSize.ApiViewModel { Url = "https://example.com" };
    view.DataContext = model;
    view.Measure(new Size(400, 300));
    view.Arrange(new Rect(0, 0, 400, 300));
    view.UpdateLayout();
    List<string> log = [Show()];
    Find<TextBox>(view).ElementAt(1).Text = "hello";
    Find<Button>(view).Single().Command.Execute(null);
    view.UpdateLayout();
    log.Add(Show());
    return log;

    string Show() => string.Join(" | ", Find<FrameworkElement>(view)
        .Where(e => e is TextBox || e is TextBlock { TemplatedParent: null })
        .Select(e => $"{(e is TextBox box ? box.Text : ((TextBlock)e).Text)} @{e.TranslatePoint(default, view).Y:0}"));
}

static IEnumerable<T> Find<T>(DependencyObject parent)
{
    for (var i = 0; i < VisualTreeHelper.GetChildrenCount(parent); i++)
    {
        var child = VisualTreeHelper.GetChild(parent, i);
        if (child is T match)
        {
            yield return match;
        }

        foreach (var inner in Find<T>(child))
        {
            yield return inner;
        }
    }
}

static class ClassSizeSteps
{
    public static Task<List<string>> Medium()
    {
        var m = new ClassSize.Medium.OrdersViewModel(new Orders());
        return Run(m.Rows, m.LoadCommand, m.DeleteCommand, t => m.FilterText = t, s => m.SortBy = s, r => m.Selected = r, () => m.Selected);
    }

    public static Task<List<string>> Fine()
    {
        var m = new ClassSize.Fine.OrdersViewModel(new Orders());
        return Run(m.Rows, m.Commands.LoadCommand, m.Commands.DeleteCommand, t => m.Filter.Text = t, s => m.Sort.By = s, r => m.Selection.Current = r, () => m.Selection.Current);
    }

    private static async Task<List<string>> Run(
        IList<ClassSize.OrderRowViewModel> rows,
        IAsyncRelayCommand load,
        IAsyncRelayCommand delete,
        Action<string> filter,
        Action<ClassSize.OrderSort> sort,
        Action<ClassSize.OrderRowViewModel?> select,
        Func<ClassSize.OrderRowViewModel?> selected)
    {
        List<string> log = [];
        var told = 0;
        delete.CanExecuteChanged += (_, _) => told++;

        await load.ExecuteAsync(null);
        Note("load");
        sort(ClassSize.OrderSort.Total);
        Note("sort by total");
        select(rows[1]);
        Note("select the second");
        filter("a");
        Note("filter a");
        await delete.ExecuteAsync(null);
        Note("delete");
        filter("");
        Note("clear the filter");
        return log;

        void Note(string step) => log.Add($"{step}: {string.Join(", ", rows.Select(r => r.Customer))}; selected {selected()?.Customer ?? "nothing"}; can delete {delete.CanExecute(null)}; button told {told > 0}");
    }

    private sealed class Orders : ClassSize.IOrderService
    {
        public Task<IReadOnlyList<ClassSize.Order>> LoadAsync(CancellationToken cancellationToken) =>
            Task.FromResult<IReadOnlyList<ClassSize.Order>>([new(1, "Dana", 90), new(2, "Avery", 40), new(3, "Kim", 15)]);

        public Task DeleteAsync(int id) => Task.CompletedTask;
    }
}

static class SplitClassSteps
{
    public static Task<List<string>> Children()
    {
        var store = new Store();
        var m = new SplitClass.Children.OrdersViewModel(store, store);
        return Run(store, m.Rows, m.LoadCommand, r => m.Selected = r, () => m.Editor.Customer, t => m.Editor.Customer = t, m.Editor.SaveCommand, m.Export.ExportCommand);
    }

    public static Task<List<string>> Partial()
    {
        var store = new Store();
        var m = new SplitClass.Partial.OrdersViewModel(store, store);
        return Run(store, m.Rows, m.LoadCommand, r => m.Selected = r, () => m.EditedCustomer, t => m.EditedCustomer = t, m.SaveCommand, m.ExportCommand);
    }

    private static async Task<List<string>> Run(
        Store store,
        IList<SplitClass.OrderRowViewModel> rows,
        IAsyncRelayCommand load,
        Action<SplitClass.OrderRowViewModel?> select,
        Func<string> edited,
        Action<string> edit,
        IAsyncRelayCommand save,
        IAsyncRelayCommand<string> export)
    {
        List<string> log = [];
        await load.ExecuteAsync(null);
        log.Add($"load: {rows.Count} rows; can save {save.CanExecute(null)}");
        select(rows[0]);
        log.Add($"select: editing {edited()}; can save {save.CanExecute(null)}");
        edit("Robin");
        await save.ExecuteAsync(null);
        log.Add($"save: row is {rows[0].Customer}; stored {store.Log}");
        await export.ExecuteAsync("orders.csv");
        log.Add($"export: {store.Log}");
        select(null);
        log.Add($"select nothing: editing '{edited()}'; can save {save.CanExecute(null)}");
        return log;
    }

    private sealed class Store : SplitClass.IOrderStore, SplitClass.IFileWriter
    {
        public string Log { get; private set; } = "";

        public Task<IReadOnlyList<SplitClass.OrderRowViewModel>> LoadAsync(CancellationToken cancellationToken) =>
            Task.FromResult<IReadOnlyList<SplitClass.OrderRowViewModel>>([new(1) { Customer = "Dana" }, new(2) { Customer = "Kim" }]);

        public Task RenameAsync(int id, string customer)
        {
            Log = $"{id} as {customer}";
            return Task.CompletedTask;
        }

        public Task WriteAsync(string path, string text)
        {
            Log = $"{path} = {text.Replace("\n", " / ")}";
            return Task.CompletedTask;
        }
    }
}

static class ChildChangedSteps
{
    public static List<string> Direct()
    {
        var m = new ChildChanged.Direct.TabsViewModel();
        m.OpenCommand.Execute(null);
        m.OpenCommand.Execute(null);
        return Run(t => m.Tabs[0].Headers.Text = t, () => $"{m.Tabs[0].IsDirty}, {m.Tabs[1].IsDirty}", m.Tabs[0].SaveCommand);
    }

    public static List<string> Message()
    {
        var m = new ChildChanged.Message.TabsViewModel();
        m.OpenCommand.Execute(null);
        m.OpenCommand.Execute(null);
        return Run(t => m.Tabs[0].Headers.Text = t, () => $"{m.Tabs[0].IsDirty}, {m.Tabs[1].IsDirty}", m.Tabs[0].SaveCommand);
    }

    private static List<string> Run(Action<string> edit, Func<string> dirty, IRelayCommand save)
    {
        List<string> log = [$"open two tabs: unsaved {dirty()}"];
        edit("Accept: */*");
        log.Add($"edit the first: unsaved {dirty()}");
        save.Execute(null);
        log.Add($"save it: unsaved {dirty()}");
        return log;
    }
}

static class ChildAsksSteps
{
    public static List<string> Callback()
    {
        var m = new ChildAsks.Callback.TabsViewModel();
        return Run(m.OpenCommand, () => m.Tabs.Select(t => t.Title), () => m.Tabs[0].CloseCommand);
    }

    public static List<string> Message()
    {
        var m = new ChildAsks.Message.TabsViewModel(new WeakReferenceMessenger());
        return Run(m.OpenCommand, () => m.Tabs.Select(t => t.Title), () => m.Tabs[0].CloseCommand);
    }

    private static List<string> Run(IRelayCommand open, Func<IEnumerable<string>> titles, Func<IRelayCommand> closeFirst)
    {
        open.Execute("One");
        open.Execute("Two");
        List<string> log = [$"open two: {string.Join(", ", titles())}"];
        closeFirst().Execute(null);
        log.Add($"close the first: {string.Join(", ", titles())}");
        return log;
    }
}

static class CustomEventsSteps
{
    public static async Task<List<string>> Message()
    {
        var messenger = new WeakReferenceMessenger();
        var store = new CustomEvents.Message.DocumentStore(new Files(), messenger);
        var recent = new CustomEvents.Message.RecentFilesViewModel(messenger);
        var log = await Run(store.SaveAsync, recent.Paths);
        GC.KeepAlive(recent);   // the messenger only holds it weakly
        return log;
    }

    public static async Task<List<string>> Event()
    {
        var store = new CustomEvents.Event.DocumentStore(new Files());
        using var recent = new CustomEvents.Event.RecentFilesViewModel(store);
        return await Run(store.SaveAsync, recent.Paths);
    }

    private static async Task<List<string>> Run(Func<CustomEvents.Document, Task> save, IEnumerable<string> paths)
    {
        await save(new CustomEvents.Document("a.txt", "A"));
        await save(new CustomEvents.Document("b.txt", "B"));
        return [$"save two: {string.Join(", ", paths)}"];
    }

    private sealed class Files : CustomEvents.IFileWriter
    {
        public Task WriteAsync(string path, string text) => Task.CompletedTask;
    }
}

static class CrossFeatureSteps
{
    private static readonly CrossFeature.TestRow Row = new("Adds", "MathTests.cs", 12);

    public static async Task<List<string>> Service()
    {
        var editor = new CrossFeature.Service.EditorViewModel(new Files());
        await new CrossFeature.Service.TestsViewModel(editor).ShowSourceCommand.ExecuteAsync(Row);
        return [$"show source: {editor.Path} line {editor.Line}: {editor.Text}"];
    }

    public static async Task<List<string>> Message()
    {
        var messenger = new WeakReferenceMessenger();
        var editor = new CrossFeature.Message.EditorViewModel(new Files(), messenger);
        new CrossFeature.Message.TestsViewModel(messenger).ShowSourceCommand.Execute(Row);
        await Task.Yield();
        return [$"show source: {editor.Path} line {editor.Line}: {editor.Text}"];
    }

    private sealed class Files : CrossFeature.IFileReader
    {
        public Task<string> ReadAsync(string path) => Task.FromResult($"the text of {path}");
    }
}
