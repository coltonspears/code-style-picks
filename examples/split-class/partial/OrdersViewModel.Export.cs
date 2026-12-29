using CommunityToolkit.Mvvm.Input;

namespace SplitClass.Partial;

public sealed partial class OrdersViewModel
{
    [RelayCommand]
    private Task ExportAsync(string path)
    {
        var lines = Rows.Select(row => $"{row.Id},{row.Customer}");
        return _files.WriteAsync(path, string.Join("\n", lines));
    }
}
