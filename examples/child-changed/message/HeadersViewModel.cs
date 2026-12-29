using CommunityToolkit.Mvvm.ComponentModel;
using CommunityToolkit.Mvvm.Messaging;

namespace ChildChanged.Message;

public sealed partial class HeadersViewModel(IMessenger tabMessenger)
    : ObservableObject
{
    [ObservableProperty]
    public partial string Text { get; set; } = "";

    partial void OnTextChanged(string value) =>
        tabMessenger.Send(new RequestEditedMessage());
}
