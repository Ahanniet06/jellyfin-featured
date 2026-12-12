using System.Runtime.InteropServices;
using MediaBrowser.Common.Plugins;
using MediaBrowser.Common.Configuration;
using MediaBrowser.Model.Plugins;
using MediaBrowser.Model.Serialization;
using MediaBrowser.Controller;
using MediaBrowser.Controller.Plugins;
using Microsoft.AspNetCore.Hosting;
using Microsoft.Extensions.DependencyInjection;
[assembly: Guid("8a743ec9-cd7e-4966-a9c2-3ed6a3d08b10")]
namespace Jellyfin.Plugin.Featured;
public sealed class Plugin : BasePlugin<PluginConfiguration>, IHasWebPages
{
    public static Plugin? Instance { get; private set; }
    public Plugin(IApplicationPaths paths, IXmlSerializer serializer) : base(paths, serializer)
    {
        var a = typeof(Plugin).Assembly;
        SetAttributes(a.Location, Path.GetDirectoryName(a.Location)!, a.GetName().Version!);
        Instance = this;
    }
    public override string Name => "Featured";
    public override string Description => "Rotating featured movie banner on Jellyfin Web.";
    public override Guid Id => new("8a743ec9-cd7e-4966-a9c2-3ed6a3d08b10");
    public IEnumerable<PluginPageInfo> GetPages() => new[]{new PluginPageInfo { Name="FeaturedSettings", DisplayName="Film à la une", EmbeddedResourcePath="Featured.settings.html" }};
}
public sealed class PluginConfiguration : BasePluginConfiguration
{
    public bool Enabled { get; set; } = true;
    public string Title { get; set; } = "Film à la une";
    public bool ShowSynopsis { get; set; } = true;
    public int Height { get; set; } = 420;
    public bool ShowLogo { get; set; } = true;
    public static PluginConfiguration Current => Plugin.Instance?.Configuration ?? new();
}
public sealed class Registrator : IPluginServiceRegistrator
{
    public void RegisterServices(IServiceCollection services, IServerApplicationHost applicationHost) => services.AddTransient<IStartupFilter, WebInjection>();
}
