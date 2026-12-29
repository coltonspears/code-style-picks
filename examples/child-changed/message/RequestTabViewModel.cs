using CommunityToolkit.Mvvm.ComponentModel;
using CommunityToolkit.Mvvm.Input;
using CommunityToolkit.Mvvm.Messaging;

namespace ChildChanged.Message;

public sealed partial class RequestTabViewModel : ObservableObject
{
    public RequestTabViewModel(IMessenger tabMessenger)
    {
        Headers = new HeadersViewModel(tabMessenger);
        tabMessenger.Register<RequestTabViewModel, RequestEditedMessage>(
            this,
            static (tab, _) => tab.IsDirty = true);
    }

    public HeadersViewModel Headers { get; }

    [ObservableProperty]
    public partial bool IsDirty { get; set; }

    [RelayCommand]
    private void Save() => IsDirty = false;
}
