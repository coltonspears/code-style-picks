using CommunityToolkit.Mvvm.ComponentModel;

namespace SplitClass;

public sealed partial class OrderRowViewModel(int id) : ObservableObject
{
    public int Id => id;

    [ObservableProperty]
    public partial string Customer { get; set; } = "";
}
