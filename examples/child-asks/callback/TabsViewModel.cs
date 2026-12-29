using System.Collections.ObjectModel;
using CommunityToolkit.Mvvm.ComponentModel;
using CommunityToolkit.Mvvm.Input;

namespace ChildAsks.Callback;

public sealed partial class TabsViewModel : ObservableObject
{
    public ObservableCollection<TabViewModel> Tabs { get; } = [];

    [RelayCommand]
    private void Open(string title) =>
        Tabs.Add(new TabViewModel(title, Close));

    private void Close(TabViewModel tab) => Tabs.Remove(tab);
}
