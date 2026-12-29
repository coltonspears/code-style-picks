namespace CrossFeature.Service;

public interface IDocumentOpener
{
    Task OpenAsync(string path, int line);
}
