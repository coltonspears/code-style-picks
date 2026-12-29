namespace CustomEvents.Event;

public sealed class DocumentStore(IFileWriter files)
{
    public event EventHandler<DocumentSavedEventArgs>? DocumentSaved;

    public async Task SaveAsync(Document document)
    {
        await files.WriteAsync(document.Path, document.Text);
        DocumentSaved?.Invoke(this, new DocumentSavedEventArgs(document.Path));
    }
}
