using CommunityToolkit.Mvvm.ComponentModel;
using CommunityToolkit.Mvvm.Input;

namespace ChildAsks.Callback;

public sealed partial class TabViewModel(
    string title,
    Action<TabViewModel> close) : ObservableObject
{
    public string Title => title;

    [RelayCommand]
    private void Close() => close(this);
}
