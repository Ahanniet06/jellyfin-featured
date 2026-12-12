using Jellyfin.Plugin.Featured;
var ids=Enumerable.Range(0,50).Select(_=>Guid.NewGuid()).ToArray();var day=new DateOnly(2026,12,12);
void Check(bool ok,string msg){if(!ok)throw new Exception(msg);}
Check(DailySelection.Choose(Array.Empty<Guid>(),day)==null,"Empty library");
Check(DailySelection.Choose(ids,day)==DailySelection.Choose(ids.Reverse(),day),"Stable ordering");
Check(DailySelection.Choose(ids,day)==DailySelection.Choose(ids.Concat(ids),day),"Duplicates");
Check(DailySelection.Choose(ids,day)!=DailySelection.Choose(ids,day.AddDays(1)),"Daily rotation");
Check(Enumerable.Range(0,50).Select(i=>DailySelection.Choose(ids,day.AddDays(i))).Distinct().Count()==50,"Full rotation");
Check(DailySelection.Choose(ids.Take(1),day)==ids[0],"Single eligible movie");
Console.WriteLine("PASS: daily rotation, stable selection and empty library");
