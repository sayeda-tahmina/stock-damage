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
            if (item.GodownId <= 0)
            {
                return BadRequest(new { message = "Please select a valid warehouse" });
            }

            if (string.IsNullOrWhiteSpace(item.SubItemCode))
            {
                return BadRequest(new { message = "Please select a valid item" });
            }

            if (item.CurrencyId <= 0)
            {
                return BadRequest(new { message = "Please select a valid currency" });
            }

            if (item.EmployeeId <= 0)
            {
                return BadRequest(new { message = "Please select a valid employee" });
            }

            if (item.Quantity <= 0)
            {
                return BadRequest(new { message = $"Quantity must be greater than zero for item {item.SubItemCode}" });
            }

            if (item.Rate <= 0)
            {
                return BadRequest(new { message = $"Rate must be greater than zero for item {item.SubItemCode}" });
            }

            if (item.AmountIn <= 0)
            {
                return BadRequest(new { message = $"Amount must be greater than zero for item {item.SubItemCode}" });
            }

            if (item.ExchangeRate <= 0)
            {
                return BadRequest(new
                    { message = $"Exchange rate must be greater than zero for item {item.SubItemCode}" });
            }

            var currentStock = _service.GetAllStock().FirstOrDefault(s => s.SubItemCode == item.SubItemCode);
            if (currentStock == null)
            {
                return BadRequest(new { message = $"Stock not found for item {item.SubItemCode}" });
            }

            if (item.Quantity > currentStock.StockQty)
            {
                return BadRequest(new
                {
                    message =
                        $"Insufficient stock for item {item.SubItemCode}. Available: {currentStock.StockQty}, Requested: {item.Quantity}"
                });
            }

            item.VoucherNo = currentVoucherNo;
        }
        
        var groupedItems = models.GroupBy(m => m.SubItemCode);
        foreach (var group in groupedItems)
        {
            var totalQuantity = group.Sum(g => g.Quantity);
            var currentStock = _service.GetAllStock().FirstOrDefault(s => s.SubItemCode == group.Key);

            if (currentStock != null && totalQuantity > currentStock.StockQty)
            {
                return BadRequest(new
                {
                    message =
                        $"Total quantity ({totalQuantity}) exceeds available stock ({currentStock.StockQty}) for item {group.Key}"
                });
            }
        }

        foreach (var item in models)
        {
            _service.Save(item);
        }
        return Ok(new { message = "Stock damage saved successfully" });
    }
}