using System.Security.Cryptography;
using System.Text;
namespace Jellyfin.Plugin.Featured;
public static class DailySelection
{
    public static Guid[] Batch(IEnumerable<Guid> candidates)
    {
        var ids=candidates.Distinct().ToArray();
        Random.Shared.Shuffle(ids.AsSpan());
        return ids.Take(30).ToArray();
    }
    // Stable per UTC day and eligible library, independent of query ordering.
    public static Guid? Choose(IEnumerable<Guid> candidates, DateOnly day)
    {
        var ids = candidates.Distinct().OrderBy(x=>x).ToArray();
        if(ids.Length==0)return null;
        var offset = System.Buffers.Binary.BinaryPrimitives.ReadUInt32LittleEndian(SHA256.HashData(Encoding.UTF8.GetBytes(string.Join(",", ids))));
        return ids[(int)((offset+(long)day.DayNumber)%ids.Length)];
    }
}
