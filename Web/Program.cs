using Birthday;
using Microsoft.EntityFrameworkCore;
using Microsoft.AspNetCore.Authentication;
using Microsoft.AspNetCore.Authentication.Cookies;
using System.Security.Claims;
using System.Security.Cryptography;
using System.Text;
using System.Threading.RateLimiting;

var builder=WebApplication.CreateBuilder(args);
var path=Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData),"BirthdayMatcha");
Directory.CreateDirectory(path);
var file=builder.Configuration["BirthdayDb"]??Path.Combine(path,"party.db");
builder.Services.AddDbContext<Store>(o=>o.UseSqlite(new Microsoft.Data.Sqlite.SqliteConnectionStringBuilder{DataSource=file}.ToString()));
builder.Services.AddScoped<IStore>(p=>p.GetRequiredService<Store>());
builder.Services.AddScoped<PartyService>();
builder.WebHost.ConfigureKestrel(o=>o.Limits.MaxRequestBodySize=100000);
var password=builder.Configuration["BirthdayPassword"];
var key=RandomNumberGenerator.GetBytes(32);
builder.Services.AddAuthentication("owner").AddCookie("owner",o=>{
    o.Cookie.Name="matcha.owner";
    o.Cookie.SameSite=SameSiteMode.Strict;
    o.ExpireTimeSpan=TimeSpan.FromMinutes(30);
    o.Events.OnRedirectToLogin=c=>{c.Response.StatusCode=401;return Task.CompletedTask;};
    o.Events.OnValidatePrincipal=c=>{
        if(c.Principal?.Identity?.Name!=Convert.ToHexString(key)) c.RejectPrincipal();
        return Task.CompletedTask;
    };
});
builder.Services.AddAuthorization();
builder.Services.AddRateLimiter(o=>{
    o.RejectionStatusCode=429;
    o.AddPolicy("limit",c=>RateLimitPartition.GetFixedWindowLimiter(
        (c.Connection.RemoteIpAddress,c.Request.Path.Value),_=>new FixedWindowRateLimiterOptions{
            PermitLimit=5,Window=TimeSpan.FromMinutes(1)}));
});
var app=builder.Build();
using(var scope=app.Services.CreateScope()){
    var db=scope.ServiceProvider.GetRequiredService<Store>();
    await db.Database.EnsureCreatedAsync();
    await db.Database.ExecuteSqlRawAsync("CREATE TABLE IF NOT EXISTS GiftChoice (Id INTEGER PRIMARY KEY, Box INTEGER NOT NULL, Gift TEXT NOT NULL, ChosenUtc TEXT NOT NULL)");
    if(!await db.Parties.AnyAsync()){db.Parties.Add(new Party());await db.SaveChangesAsync();}
}
app.Use(async(c,next)=>{
    c.Response.Headers.CacheControl="no-store";
    c.Response.Headers["X-Frame-Options"]="DENY";
    if(c.Request.Method!="GET" && c.Request.Headers["X-Party"]!="1"){c.Response.StatusCode=403;return;}
    await next();
});
app.UseDefaultFiles();
app.UseStaticFiles();
app.UseRouting();
app.UseRateLimiter();
app.UseAuthentication();
app.UseAuthorization();
var contentFile = Path.GetFullPath(builder.Configuration["BirthdayContent"]
    ?? Path.Combine(app.Environment.ContentRootPath, "..", "NoiDungSinhNhat.json"));
var content = new RoomContent(contentFile, app.Logger);
using (var scope = app.Services.CreateScope())
    content.Initialize(await scope.ServiceProvider.GetRequiredService<Store>().Load());
app.MapGet("/api/room", () => {
    var p = content.Read();
    return new {name=p.TenNguoiNhan, age=p.Tuoi, cards=p.LoiChuc, title=p.TieuDeThiep};
});
app.MapPost("/api/gift", async (GiftRequest request, Store db) => {
    if (request.Box is <1 or >3) return Results.BadRequest();
    var gift = content.Read().QuaBiMat;
    await db.Database.ExecuteSqlInterpolatedAsync(
        $"INSERT INTO GiftChoice(Id,Box,Gift,ChosenUtc) VALUES (1,{request.Box},{gift},CURRENT_TIMESTAMP) ON CONFLICT(Id) DO NOTHING");
    return Results.NoContent();
}).RequireRateLimiting("limit");
app.MapPost("/api/wishes",async(Message m,PartyService s)=>await s.Send(m.Text)?Results.NoContent():Results.BadRequest()).RequireRateLimiting("limit");
app.MapPost("/api/login",async(Message m,HttpContext c)=>{
    if(password is not {Length:>=16} || m.Text==null ||
        !CryptographicOperations.FixedTimeEquals(SHA256.HashData(Encoding.UTF8.GetBytes(password)),SHA256.HashData(Encoding.UTF8.GetBytes(m.Text)))) return Results.Unauthorized();
    await c.SignInAsync("owner",new ClaimsPrincipal(new ClaimsIdentity([new Claim(ClaimTypes.Name,Convert.ToHexString(key))],"owner")));
    return Results.NoContent();
}).RequireRateLimiting("limit");
var admin=app.MapGroup("/api/admin").RequireAuthorization();
admin.MapGet("/",async(IStore db)=>new {wishes=await db.Inbox()});
admin.MapPost("/logout",async(HttpContext c)=>await c.SignOutAsync("owner"));
app.Run();
record Message(string? Text);
record GiftRequest(int Box);
