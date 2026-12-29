using CommunityToolkit.Mvvm.ComponentModel;

namespace ClassSize.Fine;

public sealed partial class OrderFilterViewModel : ObservableObject
{
    [ObservableProperty]
    public partial string Text { get; set; } = "";

    public bool Matches(OrderRowViewModel row) =>
        row.Customer.Contains(Text, StringComparison.OrdinalIgnoreCase);
}
