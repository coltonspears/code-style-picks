using CommunityToolkit.Mvvm.ComponentModel;

namespace ClassSize.Fine;

public sealed partial class OrderSelectionViewModel : ObservableObject
{
    [ObservableProperty]
    public partial OrderRowViewModel? Current { get; set; }
}
