using System.Collections.ObjectModel;
using CommunityToolkit.Mvvm.ComponentModel;
using CommunityToolkit.Mvvm.Messaging;

namespace CustomEvents.Message;

public sealed class RecentFilesViewModel : ObservableObject
{
    public RecentFilesViewModel(IMessenger messenger) =>
        messenger.Register<RecentFilesViewModel, DocumentSavedMessage>(
            this,
            static (recent, message) => recent.Paths.Insert(0, message.Path));

    public ObservableCollection<string> Paths { get; } = [];
}
