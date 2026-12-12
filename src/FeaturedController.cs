using Jellyfin.Data.Enums;
using MediaBrowser.Common.Api;
using MediaBrowser.Controller.Dto;
using MediaBrowser.Controller.Entities;
using MediaBrowser.Controller.Library;
using MediaBrowser.Model.Querying;
using MediaBrowser.Model.Entities;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
namespace Jellyfin.Plugin.Featured;
[ApiController]
[Route("Featured")]
public sealed class FeaturedController(IUserManager users, ILibraryManager library, IDtoService dto) : ControllerBase
{
    [Authorize]
    [HttpGet("Today")]
    [HttpGet("Batch")]
    [ResponseCache(NoStore=true,Location=ResponseCacheLocation.None)]
    public IActionResult Today()
    {
        if(!Guid.TryParse(User.FindFirst("Jellyfin-UserId")?.Value,out var id)||id==Guid.Empty)return Forbid();
        var user=users.GetUserById(id);if(user is null)return Forbid();
        var cfg=PluginConfiguration.Current;
        if(!cfg.Enabled)return Ok(new {Enabled=false});
        var options=new DtoOptions { Fields=new[]{ItemFields.Overview} };
        var allowed=library.GetUserRootFolder().GetItems(new InternalItemsQuery(user){Recursive=true,IncludeItemTypes=new[]{BaseItemKind.Movie},CollapseBoxSetItems=false,GroupByPresentationUniqueKey=false,DtoOptions=options}).Items.Where(i=>i.IsVisible(user)&&i.HasImage(ImageType.Backdrop)).DistinctBy(i=>i.Id).ToDictionary(i=>i.Id);
        var day=DateOnly.FromDateTime(DateTime.UtcNow);
        var selected=DailySelection.Batch(allowed.Keys).Select(i=>allowed[i]).ToArray();
        var items=dto.GetBaseItemDtos(selected,options,user);
        return Ok(new {Enabled=true,Day=day.ToString("yyyy-MM-dd"),Items=items,Title=cfg.Title,ShowSynopsis=cfg.ShowSynopsis,ShowLogo=cfg.ShowLogo,Height=Math.Clamp(cfg.Height,280,650)});
    }
    [Authorize(Policy=Policies.RequiresElevation)]
    [HttpGet("Settings")]
    [ResponseCache(NoStore=true,Location=ResponseCacheLocation.None)]
    public IActionResult Settings()=>Ok(PluginConfiguration.Current);
    [Authorize(Policy=Policies.RequiresElevation)]
    [HttpPost("Settings")]
    public IActionResult Save([FromBody] PluginConfiguration config)
    {
        if(config.Height<280||config.Height>650||(config.Title?.Length??0)>100)return BadRequest("Invalid settings");
        if(Plugin.Instance is not { } plugin)return StatusCode(503);
        config.Title=config.Title?.Trim()??"";plugin.UpdateConfiguration(config);return Ok(plugin.Configuration);
    }
    [AllowAnonymous]
    [HttpGet("HomeScript")]
    [ResponseCache(NoStore=true,Location=ResponseCacheLocation.None)]
    public IActionResult HomeScript(){using var s=typeof(FeaturedController).Assembly.GetManifestResourceStream("Featured.home.js")!;using var r=new StreamReader(s);return Content(r.ReadToEnd(),"application/javascript; charset=utf-8");}
}
