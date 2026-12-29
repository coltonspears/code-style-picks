using CommunityToolkit.Mvvm.ComponentModel;

namespace ClassSize;

public sealed class OrderRowViewModel(Order order) : ObservableObject
{
    public int Id => order.Id;

    public string Customer => order.Customer;

    public decimal Total => order.Total;
}
