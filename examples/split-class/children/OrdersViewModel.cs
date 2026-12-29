using System.Collections.ObjectModel;
using CommunityToolkit.Mvvm.ComponentModel;
using CommunityToolkit.Mvvm.Input;

namespace SplitClass.Children;

public sealed partial class OrdersViewModel : ObservableObject
{
    private readonly IOrderStore _store;

    public OrdersViewModel(IOrderStore store, IFileWriter files)
    {
        _store = store;
        Editor = new OrderEditorViewModel(store);
        Export = new OrderExportViewModel(Rows, files);
    }

    public ObservableCollection<OrderRowViewModel> Rows { get; } = [];

    public OrderEditorViewModel Editor { get; }

    public OrderExportViewModel Export { get; }

    [ObservableProperty]
    public partial OrderRowViewModel? Selected { get; set; }

    partial void OnSelectedChanged(OrderRowViewModel? value) =>
        Editor.Open(value);

    [RelayCommand]
    private async Task LoadAsync(CancellationToken cancellationToken)
    {
        Rows.Clear();
        foreach (var row in await _store.LoadAsync(cancellationToken))
        {
            Rows.Add(row);
        }
    }
}
