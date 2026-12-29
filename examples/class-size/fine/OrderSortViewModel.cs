using CommunityToolkit.Mvvm.ComponentModel;

namespace ClassSize.Fine;

public sealed partial class OrderSortViewModel : ObservableObject
{
    [ObservableProperty]
    public partial OrderSort By { get; set; }

    public IEnumerable<OrderRowViewModel> Apply(
        IEnumerable<OrderRowViewModel> rows) =>
        By == OrderSort.Total
            ? rows.OrderBy(row => row.Total)
            : rows.OrderBy(row => row.Customer);
}
