using System.Collections.ObjectModel;
using CommunityToolkit.Mvvm.ComponentModel;
using CommunityToolkit.Mvvm.Input;

namespace ClassSize.Medium;

public sealed partial class OrdersViewModel(IOrderService orders)
    : ObservableObject
{
    private readonly List<OrderRowViewModel> _all = [];

    public ObservableCollection<OrderRowViewModel> Rows { get; } = [];

    [ObservableProperty]
    public partial string FilterText { get; set; } = "";

    [ObservableProperty]
    public partial OrderSort SortBy { get; set; }

    [ObservableProperty]
    [NotifyCanExecuteChangedFor(nameof(DeleteCommand))]
    public partial OrderRowViewModel? Selected { get; set; }

    private bool CanDelete => Selected is not null;

    partial void OnFilterTextChanged(string value) => Refresh();

    partial void OnSortByChanged(OrderSort value) => Refresh();

    [RelayCommand]
    private async Task LoadAsync(CancellationToken cancellationToken)
    {
        var loaded = await orders.LoadAsync(cancellationToken);
        _all.Clear();
        _all.AddRange(loaded.Select(order => new OrderRowViewModel(order)));
        Refresh();
    }

    [RelayCommand(CanExecute = nameof(CanDelete))]
    private async Task DeleteAsync()
    {
        if (Selected is not { } row)
        {
            return;
        }

        await orders.DeleteAsync(row.Id);
        _all.Remove(row);
        Refresh();
    }

    private void Refresh()
    {
        var selected = Selected;
        var matching = _all.Where(row => row.Customer.Contains(
            FilterText,
            StringComparison.OrdinalIgnoreCase));
        var sorted = SortBy == OrderSort.Total
            ? matching.OrderBy(row => row.Total)
            : matching.OrderBy(row => row.Customer);

        Rows.Clear();
        foreach (var row in sorted)
        {
            Rows.Add(row);
        }

        Selected = Rows.FirstOrDefault(row => row == selected);
    }
}
