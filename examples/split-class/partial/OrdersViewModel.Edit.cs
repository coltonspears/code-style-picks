using CommunityToolkit.Mvvm.ComponentModel;
using CommunityToolkit.Mvvm.Input;

namespace SplitClass.Partial;

public sealed partial class OrdersViewModel
{
    private bool CanSave => Selected is not null;

    [ObservableProperty]
    public partial string EditedCustomer { get; set; } = "";

    partial void OnSelectedChanged(OrderRowViewModel? value) =>
        EditedCustomer = value?.Customer ?? "";

    [RelayCommand(CanExecute = nameof(CanSave))]
    private async Task SaveAsync()
    {
        if (Selected is not { } row)
        {
            return;
        }

        await _store.RenameAsync(row.Id, EditedCustomer);
        row.Customer = EditedCustomer;
    }
}
