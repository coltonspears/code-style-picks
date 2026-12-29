namespace CustomEvents.Event;

public sealed class DocumentSavedEventArgs(string path) : EventArgs
{
    public string Path => path;
}
