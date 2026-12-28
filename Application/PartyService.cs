namespace Birthday;
public interface IStore {
    Task<Party> Load();
    Task Save(Wish? wish = null);
    Task<List<Wish>> Inbox();
}
public class PartyService(IStore store) {
    public static bool Valid(string? text,int limit) => !string.IsNullOrWhiteSpace(text) && text.Length<=limit;
    public async Task<bool> Update(Party input) {
        if(!Valid(input.Name,40)||input.Age is <1 or >120||!Valid(input.Gift,300)
           || input.Cards is not {Count:<=20} || input.Cards.Any(x=>!Valid(x,600))) return false;
        var party=await store.Load();
        party.Name=input.Name.Trim();
        party.Age=input.Age;
        party.Gift=input.Gift.Trim();
        party.Cards=input.Cards;
        await store.Save();
        return true;
    }
    public async Task<bool> Send(string? text) {
        if(!Valid(text,800)) return false;
        await store.Save(new Wish {Text=text!.Trim()});
        return true;
    }
}