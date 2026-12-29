using CommunityToolkit.Mvvm.ComponentModel;

namespace ChildChanged.Direct;

public sealed partial class HeadersViewModel : ObservableObject
{
    [ObservableProperty]
    public partial string Text { get; set; } = "";
}
