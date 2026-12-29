using System.Collections.ObjectModel;
using CommunityToolkit.Mvvm.ComponentModel;
using CommunityToolkit.Mvvm.Input;

namespace SplitClass.Partial;

public sealed partial class OrdersViewModel : ObservableObject
{
    private readonly IOrderStore _store;
    private readonly IFileWriter _files;

    public OrdersViewModel(IOrderStore store, IFileWriter files)
    {
        _store = store;
        _files = files;
    }

    public ObservableCollection<OrderRowViewModel> Rows { get; } = [];

    [ObservableProperty]
    [NotifyCanExecuteChangedFor(nameof(SaveCommand))]
    public partial OrderRowViewModel? Selected { get; set; }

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
