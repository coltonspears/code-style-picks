namespace CrossFeature;

public sealed record TestRow(string Name, string Path, int Line);

public interface IFileReader
{
    Task<string> ReadAsync(string path);
}
