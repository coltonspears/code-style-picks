using System.Collections.ObjectModel;
using CommunityToolkit.Mvvm.ComponentModel;

namespace CustomEvents.Event;

public sealed class RecentFilesViewModel : ObservableObject, IDisposable
{
    private readonly DocumentStore _documents;

    public RecentFilesViewModel(DocumentStore documents)
    {
        _documents = documents;
        _documents.DocumentSaved += OnDocumentSaved;
    }

    public ObservableCollection<string> Paths { get; } = [];

    public void Dispose() => _documents.DocumentSaved -= OnDocumentSaved;

    private void OnDocumentSaved(object? sender, DocumentSavedEventArgs e) =>
        Paths.Insert(0, e.Path);
}
