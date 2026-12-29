using CommunityToolkit.Mvvm.Messaging;

namespace CustomEvents.Message;

public sealed class DocumentStore(IFileWriter files, IMessenger messenger)
{
    public async Task SaveAsync(Document document)
    {
        await files.WriteAsync(document.Path, document.Text);
        messenger.Send(new DocumentSavedMessage(document.Path));
    }
}
