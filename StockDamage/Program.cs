using StockDamage.Data;
using StockDamage.Repositories;
using StockDamage.Services;

var builder = WebApplication.CreateBuilder(args);

builder.Services.AddControllersWithViews();
builder.Services.AddScoped<DbHelper>();
builder.Services.AddScoped<IStockDamageRepository, StockDamageRepository>();
builder.Services.AddScoped<IStockDamageService, StockDamageService>();

var app = builder.Build();

if (!app.Environment.IsDevelopment())
{
    app.UseExceptionHandler("/Home/Error");
}

app.UseHttpsRedirection();
app.UseStaticFiles();

app.UseRouting();

app.UseAuthorization();

app.MapControllerRoute(
    name: "default",
    pattern: "{controller=StockDamagePage}/{action=Index}/{id?}");

app.Run();