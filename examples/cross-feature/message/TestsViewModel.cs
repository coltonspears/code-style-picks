using CommunityToolkit.Mvvm.ComponentModel;
using CommunityToolkit.Mvvm.Input;
using CommunityToolkit.Mvvm.Messaging;

namespace CrossFeature.Message;

public sealed partial class TestsViewModel(IMessenger messenger)
    : ObservableObject
{
    [RelayCommand]
    private void ShowSource(TestRow row) =>
        messenger.Send(new OpenDocumentMessage(row.Path, row.Line));
}
