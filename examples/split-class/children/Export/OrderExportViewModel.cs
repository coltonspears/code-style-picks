using CommunityToolkit.Mvvm.ComponentModel;
using CommunityToolkit.Mvvm.Input;

namespace SplitClass.Children;

public sealed partial class OrderExportViewModel(
    IReadOnlyCollection<OrderRowViewModel> rows,
    IFileWriter files) : ObservableObject
{
    [RelayCommand]
    private Task ExportAsync(string path)
    {
        var lines = rows.Select(row => $"{row.Id},{row.Customer}");
        return files.WriteAsync(path, string.Join("\n", lines));
    }
}
