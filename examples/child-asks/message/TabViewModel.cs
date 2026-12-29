using CommunityToolkit.Mvvm.ComponentModel;
using CommunityToolkit.Mvvm.Input;
using CommunityToolkit.Mvvm.Messaging;

namespace ChildAsks.Message;

public sealed partial class TabViewModel(
    string title,
    IMessenger messenger) : ObservableObject
{
    public string Title => title;

    [RelayCommand]
    private void Close() => messenger.Send(new CloseTabMessage(this));
}
