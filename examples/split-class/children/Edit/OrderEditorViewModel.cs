using CommunityToolkit.Mvvm.ComponentModel;
using CommunityToolkit.Mvvm.Input;

namespace SplitClass.Children;

public sealed partial class OrderEditorViewModel(IOrderStore store)
    : ObservableObject
{
    private OrderRowViewModel? _row;

    private bool CanSave => _row is not null;

    [ObservableProperty]
    public partial string Customer { get; set; } = "";

    public void Open(OrderRowViewModel? row)
    {
        _row = row;
        Customer = row?.Customer ?? "";
        SaveCommand.NotifyCanExecuteChanged();
    }

    [RelayCommand(CanExecute = nameof(CanSave))]
    private async Task SaveAsync()
    {
        if (_row is not { } row)
        {
            return;
        }

        await store.RenameAsync(row.Id, Customer);
        row.Customer = Customer;
    }
}
