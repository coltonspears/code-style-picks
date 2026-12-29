using System.Collections.ObjectModel;
using CommunityToolkit.Mvvm.ComponentModel;

namespace ClassSize.Fine;

public sealed class OrdersViewModel : ObservableObject
{
    private readonly List<OrderRowViewModel> _all = [];

    public OrdersViewModel(IOrderService orders)
    {
        Commands = new OrderCommandsViewModel(orders, _all, Selection, Refresh);
        Filter.PropertyChanged += (_, _) => Refresh();
        Sort.PropertyChanged += (_, _) => Refresh();
    }

    public ObservableCollection<OrderRowViewModel> Rows { get; } = [];

    public OrderFilterViewModel Filter { get; } = new();

    public OrderSortViewModel Sort { get; } = new();

    public OrderSelectionViewModel Selection { get; } = new();

    public OrderCommandsViewModel Commands { get; }

    private void Refresh()
    {
        var selected = Selection.Current;

        Rows.Clear();
        foreach (var row in Sort.Apply(_all.Where(Filter.Matches)))
        {
            Rows.Add(row);
        }

        Selection.Current = Rows.FirstOrDefault(row => row == selected);
    }
}
