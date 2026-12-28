using Microsoft.EntityFrameworkCore;
namespace Birthday;
public class Store(DbContextOptions<Store> options): DbContext(options), IStore {
    public DbSet<Party> Parties => Set<Party>();
    public DbSet<Wish> Wishes => Set<Wish>();
    public Task<Party> Load()=>Parties.SingleAsync();
    public async Task Save(Wish? wish=null) {
        if(wish!=null) Wishes.Add(wish);
        await SaveChangesAsync();
    }
    public Task<List<Wish>> Inbox()=>Wishes.AsNoTracking().OrderByDescending(x=>x.Id).ToListAsync();
}