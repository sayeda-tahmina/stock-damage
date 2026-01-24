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

    [HttpGet("resources")]
    public IActionResult GetResources()
    {
        var resources = new
        {
            godowns = _service.GetGodowns(),
            items = _service.GetItems(),
            currencies = _service.GetCurrencies(),
            employees = _service.GetEmployees(),
            stock = _service.GetAllStock(),
            nextVoucherNo = _service.GetNextVoucherNo()
        };
        return Ok(resources);
    }

    [HttpPost("save")]
    public IActionResult Save([FromBody] List<StockDamageModel> models)
    {
        int currentVoucherNo = _service.GetNextVoucherNo();
        
        foreach (var item in models)
        {
            item.VoucherNo = currentVoucherNo;
            _service.Save(item);
        }
        return Ok(new { message = "Stock damage saved successfully" });
    }
}
