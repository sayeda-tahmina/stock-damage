using Microsoft.AspNetCore.Mvc;

namespace StockDamage.Controllers;

public class StockDamagePageController : Controller
{
    public IActionResult Index()
    {
        return View();
    }
}
