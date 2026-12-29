namespace CustomEvents;

public interface IFileWriter
{
    Task WriteAsync(string path, string text);
}

public sealed record Document(string Path, string Text);
