using System.Collections.ObjectModel;
using CommunityToolkit.Mvvm.ComponentModel;
using CommunityToolkit.Mvvm.Input;

namespace ChildChanged.Direct;

public sealed partial class TabsViewModel : ObservableObject
{
    public ObservableCollection<RequestTabViewModel> Tabs { get; } = [];

    [RelayCommand]
    private void Open() => Tabs.Add(new RequestTabViewModel());
}
