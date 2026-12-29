namespace SplitClass;

public interface IOrderStore
{
    Task<IReadOnlyList<OrderRowViewModel>> LoadAsync(
        CancellationToken cancellationToken);

    Task RenameAsync(int id, string customer);
}

public interface IFileWriter
{
    Task WriteAsync(string path, string text);
}
