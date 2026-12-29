using CommunityToolkit.Mvvm.ComponentModel;
using CommunityToolkit.Mvvm.Messaging;

namespace CrossFeature.Message;

public sealed partial class EditorViewModel : ObservableObject
{
    private readonly IFileReader _files;

    public EditorViewModel(IFileReader files, IMessenger messenger)
    {
        _files = files;
        messenger.Register<EditorViewModel, OpenDocumentMessage>(
            this,
            static (editor, message) =>
                _ = editor.OpenAsync(message.Path, message.Line));
    }

    [ObservableProperty]
    public partial string Path { get; set; } = "";

    [ObservableProperty]
    public partial string Text { get; set; } = "";

    [ObservableProperty]
    public partial int Line { get; set; }

    private async Task OpenAsync(string path, int line)
    {
        Text = await _files.ReadAsync(path);
        Path = path;
        Line = line;
    }
}
