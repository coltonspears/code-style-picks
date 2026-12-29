using CommunityToolkit.Mvvm.ComponentModel;
using CommunityToolkit.Mvvm.Input;

namespace ChildChanged.Direct;

public sealed partial class RequestTabViewModel : ObservableObject
{
    public RequestTabViewModel()
    {
        Headers = new HeadersViewModel();
        Headers.PropertyChanged += (_, _) => IsDirty = true;
    }

    public HeadersViewModel Headers { get; }

    [ObservableProperty]
    public partial bool IsDirty { get; set; }

    [RelayCommand]
    private void Save() => IsDirty = false;
}
