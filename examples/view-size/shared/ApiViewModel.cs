using CommunityToolkit.Mvvm.ComponentModel;
using CommunityToolkit.Mvvm.Input;

namespace ViewSize;

public sealed partial class ApiViewModel : ObservableObject
{
    [ObservableProperty]
    public partial string Url { get; set; } = "";

    [ObservableProperty]
    public partial string Body { get; set; } = "";

    [ObservableProperty]
    public partial string Status { get; set; } = "Not sent";

    [ObservableProperty]
    public partial string Response { get; set; } = "";

    [RelayCommand]
    private void Send()
    {
        Status = "200 OK";
        Response = $"You sent {Body.Length} characters to {Url}";
    }
}
