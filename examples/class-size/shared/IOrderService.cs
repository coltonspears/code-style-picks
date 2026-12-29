namespace ClassSize;

public interface IOrderService
{
    Task<IReadOnlyList<Order>> LoadAsync(CancellationToken cancellationToken);

    Task DeleteAsync(int id);
}

public sealed record Order(int Id, string Customer, decimal Total);

public enum OrderSort
{
    Customer,
    Total,
}
