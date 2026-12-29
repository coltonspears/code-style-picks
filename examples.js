// Made by check.js from the examples folder. Don't edit it by hand.
const EXAMPLES = {
 "child-asks": {
  "about": "Tabs with their own Close button. The parent holds the list they're removed from.",
  "compare": [
   {
    "what": "What the tab is given",
    "callback": "A method to call.",
    "message": "A messenger."
   },
   {
    "what": "Who can react",
    "callback": "Only whoever passed the method in.",
    "message": "Anyone who registers for the message."
   },
   {
    "what": "Finding what happens on Close",
    "callback": "Look where the tab is created.",
    "message": "Search for who registers for `CloseTabMessage`."
   },
   {
    "what": "Asking from deeper down",
    "callback": "Each level passes the method on.",
    "message": "Any level can send the message."
   },
   {
    "what": "Testing the tab",
    "callback": "Pass a lambda and check that it ran.",
    "message": "Register for the message and check that it came."
   }
  ],
  "files": {
   "callback": [
    {
     "name": "TabViewModel.cs",
     "code": "public sealed partial class TabViewModel(\n    string title,\n    Action<TabViewModel> close) : ObservableObject\n{\n    public string Title => title;\n\n    [RelayCommand]\n    private void Close() => close(this);\n}"
    },
    {
     "name": "TabsViewModel.cs",
     "code": "public sealed partial class TabsViewModel : ObservableObject\n{\n    public ObservableCollection<TabViewModel> Tabs { get; } = [];\n\n    [RelayCommand]\n    private void Open(string title) =>\n        Tabs.Add(new TabViewModel(title, Close));\n\n    private void Close(TabViewModel tab) => Tabs.Remove(tab);\n}"
    }
   ],
   "message": [
    {
     "name": "TabViewModel.cs",
     "code": "public sealed partial class TabViewModel(\n    string title,\n    IMessenger messenger) : ObservableObject\n{\n    public string Title => title;\n\n    [RelayCommand]\n    private void Close() => messenger.Send(new CloseTabMessage(this));\n}"
    },
    {
     "name": "CloseTabMessage.cs",
     "code": "public sealed record CloseTabMessage(TabViewModel Tab);"
    },
    {
     "name": "TabsViewModel.cs",
     "code": "public sealed partial class TabsViewModel : ObservableObject\n{\n    private readonly IMessenger _messenger;\n\n    public TabsViewModel(IMessenger messenger)\n    {\n        _messenger = messenger;\n        _messenger.Register<TabsViewModel, CloseTabMessage>(\n            this,\n            static (tabs, message) => tabs.Tabs.Remove(message.Tab));\n    }\n\n    public ObservableCollection<TabViewModel> Tabs { get; } = [];\n\n    [RelayCommand]\n    private void Open(string title) =>\n        Tabs.Add(new TabViewModel(title, _messenger));\n}"
    }
   ]
  },
  "shared": []
 },
 "child-changed": {
  "about": "Tabs with a headers editor. Editing the headers marks that tab, and only that tab, as unsaved.",
  "compare": [
   {
    "what": "What the editor knows",
    "direct": "Nothing about the tab. It raises `PropertyChanged` like any observable object.",
    "message": "That it has to announce edits, and on which messenger."
   },
   {
    "what": "Keeping two tabs apart",
    "direct": "Each tab only hears the editor it created.",
    "message": "Each tab needs a messenger of its own."
   },
   {
    "what": "Adding a second editor",
    "direct": "One more subscription in the tab.",
    "message": "The tab stays as it is. The new editor sends the same message."
   },
   {
    "what": "What counts as an edit",
    "direct": "Any property, unless the handler checks which one.",
    "message": "Only what the editor chooses to announce."
   }
  ],
  "files": {
   "direct": [
    {
     "name": "RequestTabViewModel.cs",
     "code": "public sealed partial class RequestTabViewModel : ObservableObject\n{\n    public RequestTabViewModel()\n    {\n        Headers = new HeadersViewModel();\n        Headers.PropertyChanged += (_, _) => IsDirty = true;\n    }\n\n    public HeadersViewModel Headers { get; }\n\n    [ObservableProperty]\n    public partial bool IsDirty { get; set; }\n\n    [RelayCommand]\n    private void Save() => IsDirty = false;\n}"
    },
    {
     "name": "HeadersViewModel.cs",
     "code": "public sealed partial class HeadersViewModel : ObservableObject\n{\n    [ObservableProperty]\n    public partial string Text { get; set; } = \"\";\n}"
    },
    {
     "name": "TabsViewModel.cs",
     "code": "public sealed partial class TabsViewModel : ObservableObject\n{\n    public ObservableCollection<RequestTabViewModel> Tabs { get; } = [];\n\n    [RelayCommand]\n    private void Open() => Tabs.Add(new RequestTabViewModel());\n}"
    }
   ],
   "message": [
    {
     "name": "RequestTabViewModel.cs",
     "code": "public sealed partial class RequestTabViewModel : ObservableObject\n{\n    public RequestTabViewModel(IMessenger tabMessenger)\n    {\n        Headers = new HeadersViewModel(tabMessenger);\n        tabMessenger.Register<RequestTabViewModel, RequestEditedMessage>(\n            this,\n            static (tab, _) => tab.IsDirty = true);\n    }\n\n    public HeadersViewModel Headers { get; }\n\n    [ObservableProperty]\n    public partial bool IsDirty { get; set; }\n\n    [RelayCommand]\n    private void Save() => IsDirty = false;\n}"
    },
    {
     "name": "HeadersViewModel.cs",
     "code": "public sealed partial class HeadersViewModel(IMessenger tabMessenger)\n    : ObservableObject\n{\n    [ObservableProperty]\n    public partial string Text { get; set; } = \"\";\n\n    partial void OnTextChanged(string value) =>\n        tabMessenger.Send(new RequestEditedMessage());\n}"
    },
    {
     "name": "RequestEditedMessage.cs",
     "code": "public sealed record RequestEditedMessage;"
    },
    {
     "name": "TabsViewModel.cs",
     "code": "public sealed partial class TabsViewModel : ObservableObject\n{\n    public ObservableCollection<RequestTabViewModel> Tabs { get; } = [];\n\n    // A messenger for each tab, so that an edit only reaches its own tab.\n    [RelayCommand]\n    private void Open() =>\n        Tabs.Add(new RequestTabViewModel(new WeakReferenceMessenger()));\n}"
    }
   ]
  },
  "shared": []
 },
 "class-size": {
  "about": "A list of orders you can load, filter, sort, select and delete.",
  "compare": [
   {
    "what": "Binding in XAML",
    "medium": "`{Binding FilterText}`",
    "fine": "`{Binding Filter.Text}`"
   },
   {
    "what": "Typing in the filter",
    "medium": "The generated `OnFilterTextChanged` calls `Refresh`.",
    "fine": "The parent hears the filter's `PropertyChanged` and calls `Refresh`."
   },
   {
    "what": "Turning Delete on and off",
    "medium": "One attribute on `Selected`.",
    "fine": "A hand-written handler, because the attribute only works inside one class."
   },
   {
    "what": "Testing the filter",
    "medium": "Create the screen, load fake orders and look at `Rows`.",
    "fine": "Create the filter and call `Matches`."
   },
   {
    "what": "Reusing the filter",
    "medium": "Copy it out.",
    "fine": "It's already a class of its own."
   }
  ],
  "files": {
   "fine": [
    {
     "name": "OrdersViewModel.cs",
     "code": "public sealed class OrdersViewModel : ObservableObject\n{\n    private readonly List<OrderRowViewModel> _all = [];\n\n    public OrdersViewModel(IOrderService orders)\n    {\n        Commands = new OrderCommandsViewModel(orders, _all, Selection, Refresh);\n        Filter.PropertyChanged += (_, _) => Refresh();\n        Sort.PropertyChanged += (_, _) => Refresh();\n    }\n\n    public ObservableCollection<OrderRowViewModel> Rows { get; } = [];\n\n    public OrderFilterViewModel Filter { get; } = new();\n\n    public OrderSortViewModel Sort { get; } = new();\n\n    public OrderSelectionViewModel Selection { get; } = new();\n\n    public OrderCommandsViewModel Commands { get; }\n\n    private void Refresh()\n    {\n        var selected = Selection.Current;\n\n        Rows.Clear();\n        foreach (var row in Sort.Apply(_all.Where(Filter.Matches)))\n        {\n            Rows.Add(row);\n        }\n\n        Selection.Current = Rows.FirstOrDefault(row => row == selected);\n    }\n}"
    },
    {
     "name": "OrderCommandsViewModel.cs",
     "code": "public sealed partial class OrderCommandsViewModel : ObservableObject\n{\n    private readonly IOrderService _orders;\n    private readonly List<OrderRowViewModel> _all;\n    private readonly OrderSelectionViewModel _selection;\n    private readonly Action _refresh;\n\n    public OrderCommandsViewModel(\n        IOrderService orders,\n        List<OrderRowViewModel> all,\n        OrderSelectionViewModel selection,\n        Action refresh)\n    {\n        _orders = orders;\n        _all = all;\n        _selection = selection;\n        _refresh = refresh;\n        _selection.PropertyChanged +=\n            (_, _) => DeleteCommand.NotifyCanExecuteChanged();\n    }\n\n    private bool CanDelete => _selection.Current is not null;\n\n    [RelayCommand]\n    private async Task LoadAsync(CancellationToken cancellationToken)\n    {\n        var loaded = await _orders.LoadAsync(cancellationToken);\n        _all.Clear();\n        _all.AddRange(loaded.Select(order => new OrderRowViewModel(order)));\n        _refresh();\n    }\n\n    [RelayCommand(CanExecute = nameof(CanDelete))]\n    private async Task DeleteAsync()\n    {\n        if (_selection.Current is not { } row)\n        {\n            return;\n        }\n\n        await _orders.DeleteAsync(row.Id);\n        _all.Remove(row);\n        _refresh();\n    }\n}"
    },
    {
     "name": "OrderFilterViewModel.cs",
     "code": "public sealed partial class OrderFilterViewModel : ObservableObject\n{\n    [ObservableProperty]\n    public partial string Text { get; set; } = \"\";\n\n    public bool Matches(OrderRowViewModel row) =>\n        row.Customer.Contains(Text, StringComparison.OrdinalIgnoreCase);\n}"
    },
    {
     "name": "OrderSelectionViewModel.cs",
     "code": "public sealed partial class OrderSelectionViewModel : ObservableObject\n{\n    [ObservableProperty]\n    public partial OrderRowViewModel? Current { get; set; }\n}"
    },
    {
     "name": "OrderSortViewModel.cs",
     "code": "public sealed partial class OrderSortViewModel : ObservableObject\n{\n    [ObservableProperty]\n    public partial OrderSort By { get; set; }\n\n    public IEnumerable<OrderRowViewModel> Apply(\n        IEnumerable<OrderRowViewModel> rows) =>\n        By == OrderSort.Total\n            ? rows.OrderBy(row => row.Total)\n            : rows.OrderBy(row => row.Customer);\n}"
    }
   ],
   "medium": [
    {
     "name": "OrdersViewModel.cs",
     "code": "public sealed partial class OrdersViewModel(IOrderService orders)\n    : ObservableObject\n{\n    private readonly List<OrderRowViewModel> _all = [];\n\n    public ObservableCollection<OrderRowViewModel> Rows { get; } = [];\n\n    [ObservableProperty]\n    public partial string FilterText { get; set; } = \"\";\n\n    [ObservableProperty]\n    public partial OrderSort SortBy { get; set; }\n\n    [ObservableProperty]\n    [NotifyCanExecuteChangedFor(nameof(DeleteCommand))]\n    public partial OrderRowViewModel? Selected { get; set; }\n\n    private bool CanDelete => Selected is not null;\n\n    partial void OnFilterTextChanged(string value) => Refresh();\n\n    partial void OnSortByChanged(OrderSort value) => Refresh();\n\n    [RelayCommand]\n    private async Task LoadAsync(CancellationToken cancellationToken)\n    {\n        var loaded = await orders.LoadAsync(cancellationToken);\n        _all.Clear();\n        _all.AddRange(loaded.Select(order => new OrderRowViewModel(order)));\n        Refresh();\n    }\n\n    [RelayCommand(CanExecute = nameof(CanDelete))]\n    private async Task DeleteAsync()\n    {\n        if (Selected is not { } row)\n        {\n            return;\n        }\n\n        await orders.DeleteAsync(row.Id);\n        _all.Remove(row);\n        Refresh();\n    }\n\n    private void Refresh()\n    {\n        var selected = Selected;\n        var matching = _all.Where(row => row.Customer.Contains(\n            FilterText,\n            StringComparison.OrdinalIgnoreCase));\n        var sorted = SortBy == OrderSort.Total\n            ? matching.OrderBy(row => row.Total)\n            : matching.OrderBy(row => row.Customer);\n\n        Rows.Clear();\n        foreach (var row in sorted)\n        {\n            Rows.Add(row);\n        }\n\n        Selected = Rows.FirstOrDefault(row => row == selected);\n    }\n}"
    }
   ]
  },
  "shared": [
   {
    "name": "IOrderService.cs",
    "code": "public interface IOrderService\n{\n    Task<IReadOnlyList<Order>> LoadAsync(CancellationToken cancellationToken);\n\n    Task DeleteAsync(int id);\n}\n\npublic sealed record Order(int Id, string Customer, decimal Total);\n\npublic enum OrderSort\n{\n    Customer,\n    Total,\n}"
   },
   {
    "name": "OrderRowViewModel.cs",
    "code": "public sealed class OrderRowViewModel(Order order) : ObservableObject\n{\n    public int Id => order.Id;\n\n    public string Customer => order.Customer;\n\n    public decimal Total => order.Total;\n}"
   }
  ]
 },
 "cross-feature": {
  "about": "Showing a test's source opens its file in the editor at the right line.",
  "compare": [
   {
    "what": "What the tests pane knows",
    "service": "An interface with one method.",
    "message": "Only the message."
   },
   {
    "what": "Waiting for the file to open",
    "service": "The command awaits it, and an error comes back to the command.",
    "message": "The command is done once the message is sent. An error stays in the editor."
   },
   {
    "what": "If nothing can open files",
    "service": "The pane can't be created without an `IDocumentOpener`.",
    "message": "Nothing happens, and nothing says so."
   },
   {
    "what": "Finding what happens",
    "service": "Go to the implementation of `OpenAsync`.",
    "message": "Search for who registers for `OpenDocumentMessage`."
   }
  ],
  "files": {
   "service": [
    {
     "name": "TestsViewModel.cs",
     "code": "public sealed partial class TestsViewModel(IDocumentOpener documents)\n    : ObservableObject\n{\n    [RelayCommand]\n    private Task ShowSourceAsync(TestRow row) =>\n        documents.OpenAsync(row.Path, row.Line);\n}"
    },
    {
     "name": "EditorViewModel.cs",
     "code": "public sealed partial class EditorViewModel(IFileReader files)\n    : ObservableObject, IDocumentOpener\n{\n    [ObservableProperty]\n    public partial string Path { get; set; } = \"\";\n\n    [ObservableProperty]\n    public partial string Text { get; set; } = \"\";\n\n    [ObservableProperty]\n    public partial int Line { get; set; }\n\n    public async Task OpenAsync(string path, int line)\n    {\n        Text = await files.ReadAsync(path);\n        Path = path;\n        Line = line;\n    }\n}"
    },
    {
     "name": "IDocumentOpener.cs",
     "code": "public interface IDocumentOpener\n{\n    Task OpenAsync(string path, int line);\n}"
    }
   ],
   "message": [
    {
     "name": "TestsViewModel.cs",
     "code": "public sealed partial class TestsViewModel(IMessenger messenger)\n    : ObservableObject\n{\n    [RelayCommand]\n    private void ShowSource(TestRow row) =>\n        messenger.Send(new OpenDocumentMessage(row.Path, row.Line));\n}"
    },
    {
     "name": "EditorViewModel.cs",
     "code": "public sealed partial class EditorViewModel : ObservableObject\n{\n    private readonly IFileReader _files;\n\n    public EditorViewModel(IFileReader files, IMessenger messenger)\n    {\n        _files = files;\n        messenger.Register<EditorViewModel, OpenDocumentMessage>(\n            this,\n            static (editor, message) =>\n                _ = editor.OpenAsync(message.Path, message.Line));\n    }\n\n    [ObservableProperty]\n    public partial string Path { get; set; } = \"\";\n\n    [ObservableProperty]\n    public partial string Text { get; set; } = \"\";\n\n    [ObservableProperty]\n    public partial int Line { get; set; }\n\n    private async Task OpenAsync(string path, int line)\n    {\n        Text = await _files.ReadAsync(path);\n        Path = path;\n        Line = line;\n    }\n}"
    },
    {
     "name": "OpenDocumentMessage.cs",
     "code": "public sealed record OpenDocumentMessage(string Path, int Line);"
    }
   ]
  },
  "shared": [
   {
    "name": "TestRow.cs",
    "code": "public sealed record TestRow(string Name, string Path, int Line);\n\npublic interface IFileReader\n{\n    Task<string> ReadAsync(string path);\n}"
   }
  ]
 },
 "custom-events": {
  "about": "Saving a document adds it to the list of recent files.",
  "compare": [
   {
    "what": "What the listener is given",
    "message": "The messenger. It never sees `DocumentStore`.",
    "event": "The `DocumentStore` itself."
   },
   {
    "what": "When the listener closes",
    "message": "Nothing is needed with a `WeakReferenceMessenger`.",
    "event": "It has to unsubscribe, or the store keeps it in memory."
   },
   {
    "what": "Finding the listeners",
    "message": "Search for who registers for `DocumentSavedMessage`.",
    "event": "Find all references to `DocumentSaved`."
   },
   {
    "what": "The same news from a second class",
    "message": "It sends the same message.",
    "event": "Listeners subscribe to that class as well."
   }
  ],
  "files": {
   "message": [
    {
     "name": "DocumentStore.cs",
     "code": "public sealed class DocumentStore(IFileWriter files, IMessenger messenger)\n{\n    public async Task SaveAsync(Document document)\n    {\n        await files.WriteAsync(document.Path, document.Text);\n        messenger.Send(new DocumentSavedMessage(document.Path));\n    }\n}"
    },
    {
     "name": "DocumentSavedMessage.cs",
     "code": "public sealed record DocumentSavedMessage(string Path);"
    },
    {
     "name": "RecentFilesViewModel.cs",
     "code": "public sealed class RecentFilesViewModel : ObservableObject\n{\n    public RecentFilesViewModel(IMessenger messenger) =>\n        messenger.Register<RecentFilesViewModel, DocumentSavedMessage>(\n            this,\n            static (recent, message) => recent.Paths.Insert(0, message.Path));\n\n    public ObservableCollection<string> Paths { get; } = [];\n}"
    }
   ],
   "event": [
    {
     "name": "DocumentStore.cs",
     "code": "public sealed class DocumentStore(IFileWriter files)\n{\n    public event EventHandler<DocumentSavedEventArgs>? DocumentSaved;\n\n    public async Task SaveAsync(Document document)\n    {\n        await files.WriteAsync(document.Path, document.Text);\n        DocumentSaved?.Invoke(this, new DocumentSavedEventArgs(document.Path));\n    }\n}"
    },
    {
     "name": "DocumentSavedEventArgs.cs",
     "code": "public sealed class DocumentSavedEventArgs(string path) : EventArgs\n{\n    public string Path => path;\n}"
    },
    {
     "name": "RecentFilesViewModel.cs",
     "code": "public sealed class RecentFilesViewModel : ObservableObject, IDisposable\n{\n    private readonly DocumentStore _documents;\n\n    public RecentFilesViewModel(DocumentStore documents)\n    {\n        _documents = documents;\n        _documents.DocumentSaved += OnDocumentSaved;\n    }\n\n    public ObservableCollection<string> Paths { get; } = [];\n\n    public void Dispose() => _documents.DocumentSaved -= OnDocumentSaved;\n\n    private void OnDocumentSaved(object? sender, DocumentSavedEventArgs e) =>\n        Paths.Insert(0, e.Path);\n}"
    }
   ]
  },
  "shared": [
   {
    "name": "IFileWriter.cs",
    "code": "public interface IFileWriter\n{\n    Task WriteAsync(string path, string text);\n}\n\npublic sealed record Document(string Path, string Text);"
   }
  ]
 },
 "split-class": {
  "about": "The same screen with a list, an editor and an export. Imagine each part ten times as long.",
  "compare": [
   {
    "what": "Binding in XAML",
    "children": "`{Binding Export.ExportCommand}`",
    "partial": "`{Binding ExportCommand}`"
   },
   {
    "what": "Who can reach the rows",
    "children": "Only the classes that are given them.",
    "partial": "Every file, because all of them are one class with the same private members."
   },
   {
    "what": "Selecting an order",
    "children": "The parent passes it on with `Editor.Open`.",
    "partial": "The edit file reacts to `Selected` directly."
   },
   {
    "what": "Testing the export",
    "children": "Create `OrderExportViewModel` with a few rows.",
    "partial": "Create the whole view model with everything it needs."
   },
   {
    "what": "Adding another part",
    "children": "A new class, and a property for it on the parent.",
    "partial": "A new file. The class and its constructor grow."
   }
  ],
  "files": {
   "children": [
    {
     "name": "OrdersViewModel.cs",
     "code": "public sealed partial class OrdersViewModel : ObservableObject\n{\n    private readonly IOrderStore _store;\n\n    public OrdersViewModel(IOrderStore store, IFileWriter files)\n    {\n        _store = store;\n        Editor = new OrderEditorViewModel(store);\n        Export = new OrderExportViewModel(Rows, files);\n    }\n\n    public ObservableCollection<OrderRowViewModel> Rows { get; } = [];\n\n    public OrderEditorViewModel Editor { get; }\n\n    public OrderExportViewModel Export { get; }\n\n    [ObservableProperty]\n    public partial OrderRowViewModel? Selected { get; set; }\n\n    partial void OnSelectedChanged(OrderRowViewModel? value) =>\n        Editor.Open(value);\n\n    [RelayCommand]\n    private async Task LoadAsync(CancellationToken cancellationToken)\n    {\n        Rows.Clear();\n        foreach (var row in await _store.LoadAsync(cancellationToken))\n        {\n            Rows.Add(row);\n        }\n    }\n}"
    },
    {
     "name": "Edit/OrderEditorViewModel.cs",
     "code": "public sealed partial class OrderEditorViewModel(IOrderStore store)\n    : ObservableObject\n{\n    private OrderRowViewModel? _row;\n\n    private bool CanSave => _row is not null;\n\n    [ObservableProperty]\n    public partial string Customer { get; set; } = \"\";\n\n    public void Open(OrderRowViewModel? row)\n    {\n        _row = row;\n        Customer = row?.Customer ?? \"\";\n        SaveCommand.NotifyCanExecuteChanged();\n    }\n\n    [RelayCommand(CanExecute = nameof(CanSave))]\n    private async Task SaveAsync()\n    {\n        if (_row is not { } row)\n        {\n            return;\n        }\n\n        await store.RenameAsync(row.Id, Customer);\n        row.Customer = Customer;\n    }\n}"
    },
    {
     "name": "Export/OrderExportViewModel.cs",
     "code": "public sealed partial class OrderExportViewModel(\n    IReadOnlyCollection<OrderRowViewModel> rows,\n    IFileWriter files) : ObservableObject\n{\n    [RelayCommand]\n    private Task ExportAsync(string path)\n    {\n        var lines = rows.Select(row => $\"{row.Id},{row.Customer}\");\n        return files.WriteAsync(path, string.Join(\"\\n\", lines));\n    }\n}"
    }
   ],
   "partial": [
    {
     "name": "OrdersViewModel.cs",
     "code": "public sealed partial class OrdersViewModel : ObservableObject\n{\n    private readonly IOrderStore _store;\n    private readonly IFileWriter _files;\n\n    public OrdersViewModel(IOrderStore store, IFileWriter files)\n    {\n        _store = store;\n        _files = files;\n    }\n\n    public ObservableCollection<OrderRowViewModel> Rows { get; } = [];\n\n    [ObservableProperty]\n    [NotifyCanExecuteChangedFor(nameof(SaveCommand))]\n    public partial OrderRowViewModel? Selected { get; set; }\n\n    [RelayCommand]\n    private async Task LoadAsync(CancellationToken cancellationToken)\n    {\n        Rows.Clear();\n        foreach (var row in await _store.LoadAsync(cancellationToken))\n        {\n            Rows.Add(row);\n        }\n    }\n}"
    },
    {
     "name": "OrdersViewModel.Edit.cs",
     "code": "public sealed partial class OrdersViewModel\n{\n    private bool CanSave => Selected is not null;\n\n    [ObservableProperty]\n    public partial string EditedCustomer { get; set; } = \"\";\n\n    partial void OnSelectedChanged(OrderRowViewModel? value) =>\n        EditedCustomer = value?.Customer ?? \"\";\n\n    [RelayCommand(CanExecute = nameof(CanSave))]\n    private async Task SaveAsync()\n    {\n        if (Selected is not { } row)\n        {\n            return;\n        }\n\n        await _store.RenameAsync(row.Id, EditedCustomer);\n        row.Customer = EditedCustomer;\n    }\n}"
    },
    {
     "name": "OrdersViewModel.Export.cs",
     "code": "public sealed partial class OrdersViewModel\n{\n    [RelayCommand]\n    private Task ExportAsync(string path)\n    {\n        var lines = Rows.Select(row => $\"{row.Id},{row.Customer}\");\n        return _files.WriteAsync(path, string.Join(\"\\n\", lines));\n    }\n}"
    }
   ]
  },
  "shared": [
   {
    "name": "OrderRowViewModel.cs",
    "code": "public sealed partial class OrderRowViewModel(int id) : ObservableObject\n{\n    public int Id => id;\n\n    [ObservableProperty]\n    public partial string Customer { get; set; } = \"\";\n}"
   },
   {
    "name": "Services.cs",
    "code": "public interface IOrderStore\n{\n    Task<IReadOnlyList<OrderRowViewModel>> LoadAsync(\n        CancellationToken cancellationToken);\n\n    Task RenameAsync(int id, string customer);\n}\n\npublic interface IFileWriter\n{\n    Task WriteAsync(string path, string text);\n}"
   }
  ]
 },
 "view-size": {
  "about": "A pane with an address, a body and a response. The view model is the same for both.",
  "compare": [
   {
    "what": "Bindings",
    "controls": "Unchanged, because each control inherits the pane's data context.",
    "single": "Written directly in the pane."
   },
   {
    "what": "Finding a section",
    "controls": "Open the file named after it.",
    "single": "Scroll to it, or collapse the others."
   },
   {
    "what": "Names given with `x:Name`",
    "controls": "Only visible inside their own control.",
    "single": "Visible to the whole pane."
   },
   {
    "what": "Two people changing two sections",
    "controls": "Each edits a different file.",
    "single": "Both edit the same file."
   },
   {
    "what": "Using a section somewhere else",
    "controls": "Place the control there.",
    "single": "Copy its XAML."
   }
  ],
  "files": {
   "controls": [
    {
     "name": "ApiPane.xaml",
     "code": "<UserControl>\n    <Grid Margin=\"12\">\n        <Grid.RowDefinitions>\n            <RowDefinition Height=\"Auto\" />\n            <RowDefinition Height=\"*\" />\n            <RowDefinition Height=\"*\" />\n        </Grid.RowDefinitions>\n\n        <local:AddressBar />\n        <local:BodyEditor Grid.Row=\"1\" Margin=\"0,12\" />\n        <local:ResponseView Grid.Row=\"2\" />\n    </Grid>\n</UserControl>"
    },
    {
     "name": "AddressBar.xaml",
     "code": "<UserControl>\n    <DockPanel>\n        <Button\n            DockPanel.Dock=\"Right\"\n            Command=\"{Binding SendCommand}\"\n            Content=\"Send\" />\n        <TextBox Text=\"{Binding Url, UpdateSourceTrigger=PropertyChanged}\" />\n    </DockPanel>\n</UserControl>"
    },
    {
     "name": "BodyEditor.xaml",
     "code": "<UserControl>\n    <DockPanel>\n        <TextBlock DockPanel.Dock=\"Top\" Text=\"Body\" />\n        <TextBox\n            AcceptsReturn=\"True\"\n            Text=\"{Binding Body, UpdateSourceTrigger=PropertyChanged}\" />\n    </DockPanel>\n</UserControl>"
    },
    {
     "name": "ResponseView.xaml",
     "code": "<UserControl>\n    <DockPanel>\n        <TextBlock DockPanel.Dock=\"Top\" Text=\"{Binding Status}\" />\n        <TextBox IsReadOnly=\"True\" Text=\"{Binding Response, Mode=OneWay}\" />\n    </DockPanel>\n</UserControl>"
    }
   ],
   "single": [
    {
     "name": "ApiPane.xaml",
     "code": "<UserControl>\n    <Grid Margin=\"12\">\n        <Grid.RowDefinitions>\n            <RowDefinition Height=\"Auto\" />\n            <RowDefinition Height=\"*\" />\n            <RowDefinition Height=\"*\" />\n        </Grid.RowDefinitions>\n\n        <!-- Address -->\n        <DockPanel>\n            <Button\n                DockPanel.Dock=\"Right\"\n                Command=\"{Binding SendCommand}\"\n                Content=\"Send\" />\n            <TextBox\n                Text=\"{Binding Url, UpdateSourceTrigger=PropertyChanged}\" />\n        </DockPanel>\n\n        <!-- Body -->\n        <DockPanel Grid.Row=\"1\" Margin=\"0,12\">\n            <TextBlock DockPanel.Dock=\"Top\" Text=\"Body\" />\n            <TextBox\n                AcceptsReturn=\"True\"\n                Text=\"{Binding Body, UpdateSourceTrigger=PropertyChanged}\" />\n        </DockPanel>\n\n        <!-- Response -->\n        <DockPanel Grid.Row=\"2\">\n            <TextBlock DockPanel.Dock=\"Top\" Text=\"{Binding Status}\" />\n            <TextBox IsReadOnly=\"True\" Text=\"{Binding Response, Mode=OneWay}\" />\n        </DockPanel>\n    </Grid>\n</UserControl>"
    }
   ]
  },
  "shared": [
   {
    "name": "ApiViewModel.cs",
    "code": "public sealed partial class ApiViewModel : ObservableObject\n{\n    [ObservableProperty]\n    public partial string Url { get; set; } = \"\";\n\n    [ObservableProperty]\n    public partial string Body { get; set; } = \"\";\n\n    [ObservableProperty]\n    public partial string Status { get; set; } = \"Not sent\";\n\n    [ObservableProperty]\n    public partial string Response { get; set; } = \"\";\n\n    [RelayCommand]\n    private void Send()\n    {\n        Status = \"200 OK\";\n        Response = $\"You sent {Body.Length} characters to {Url}\";\n    }\n}"
   }
  ]
 }
};
