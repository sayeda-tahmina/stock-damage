using Microsoft.AspNetCore.Mvc;
using StockDamage.Models;
using StockDamage.Services;

namespace StockDamage.Controllers;

[Route("api/stock-damage")]
[ApiController]
public class StockDamageController : ControllerBase
{
    private readonly IStockDamageService _service;

    public StockDamageController(IStockDamageService service)
    {
        _service = service;
    }

    [HttpGet("godowns")]
    public IActionResult GetGodowns() => Ok(_service.GetGodowns());

    [HttpGet("items")]
    public IActionResult GetItems() => Ok(_service.GetItems());

    [HttpGet("stock/{subItemCode}")]
    public IActionResult GetStock(string subItemCode)
        => Ok(_service.GetStock(subItemCode));

    [HttpGet("currencies")]
    public IActionResult GetCurrencies() => Ok(_service.GetCurrencies());

    [HttpGet("employees")]
    public IActionResult GetEmployees() => Ok(_service.GetEmployees());

    [HttpPost("save")]
    public IActionResult Save([FromBody] List<StockDamageModel> models)
    {
        foreach (var item in models)
        {
            _service.Save(item);
        }
        return Ok(new { message = "Stock damage saved successfully" });
    }
}
