using System.Collections.ObjectModel;
using CommunityToolkit.Mvvm.ComponentModel;
using CommunityToolkit.Mvvm.Input;
using CommunityToolkit.Mvvm.Messaging;

namespace ChildChanged.Message;

public sealed partial class TabsViewModel : ObservableObject
{
    public ObservableCollection<RequestTabViewModel> Tabs { get; } = [];

    // A messenger for each tab, so that an edit only reaches its own tab.
    [RelayCommand]
    private void Open() =>
        Tabs.Add(new RequestTabViewModel(new WeakReferenceMessenger()));
}
