using CommunityToolkit.Mvvm.ComponentModel;

namespace CrossFeature.Service;

public sealed partial class EditorViewModel(IFileReader files)
    : ObservableObject, IDocumentOpener
{
    [ObservableProperty]
    public partial string Path { get; set; } = "";

    [ObservableProperty]
    public partial string Text { get; set; } = "";

    [ObservableProperty]
    public partial int Line { get; set; }

    public async Task OpenAsync(string path, int line)
    {
        Text = await files.ReadAsync(path);
        Path = path;
        Line = line;
    }
}
