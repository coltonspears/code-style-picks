using CommunityToolkit.Mvvm.ComponentModel;
using CommunityToolkit.Mvvm.Input;

namespace CrossFeature.Service;

public sealed partial class TestsViewModel(IDocumentOpener documents)
    : ObservableObject
{
    [RelayCommand]
    private Task ShowSourceAsync(TestRow row) =>
        documents.OpenAsync(row.Path, row.Line);
}
