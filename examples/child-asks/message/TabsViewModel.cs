using System.Collections.ObjectModel;
using CommunityToolkit.Mvvm.ComponentModel;
using CommunityToolkit.Mvvm.Input;
using CommunityToolkit.Mvvm.Messaging;

namespace ChildAsks.Message;

public sealed partial class TabsViewModel : ObservableObject
{
    private readonly IMessenger _messenger;

    public TabsViewModel(IMessenger messenger)
    {
        _messenger = messenger;
        _messenger.Register<TabsViewModel, CloseTabMessage>(
            this,
            static (tabs, message) => tabs.Tabs.Remove(message.Tab));
    }

    public ObservableCollection<TabViewModel> Tabs { get; } = [];

    [RelayCommand]
    private void Open(string title) =>
        Tabs.Add(new TabViewModel(title, _messenger));
}
