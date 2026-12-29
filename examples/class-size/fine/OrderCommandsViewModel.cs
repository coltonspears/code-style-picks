using CommunityToolkit.Mvvm.ComponentModel;
using CommunityToolkit.Mvvm.Input;

namespace ClassSize.Fine;

public sealed partial class OrderCommandsViewModel : ObservableObject
{
    private readonly IOrderService _orders;
    private readonly List<OrderRowViewModel> _all;
    private readonly OrderSelectionViewModel _selection;
    private readonly Action _refresh;

    public OrderCommandsViewModel(
        IOrderService orders,
        List<OrderRowViewModel> all,
        OrderSelectionViewModel selection,
        Action refresh)
    {
        _orders = orders;
        _all = all;
        _selection = selection;
        _refresh = refresh;
        _selection.PropertyChanged +=
            (_, _) => DeleteCommand.NotifyCanExecuteChanged();
    }

    private bool CanDelete => _selection.Current is not null;

    [RelayCommand]
    private async Task LoadAsync(CancellationToken cancellationToken)
    {
        var loaded = await _orders.LoadAsync(cancellationToken);
        _all.Clear();
        _all.AddRange(loaded.Select(order => new OrderRowViewModel(order)));
        _refresh();
    }

    [RelayCommand(CanExecute = nameof(CanDelete))]
    private async Task DeleteAsync()
    {
        if (_selection.Current is not { } row)
        {
            return;
        }

        await _orders.DeleteAsync(row.Id);
        _all.Remove(row);
        _refresh();
    }
}
