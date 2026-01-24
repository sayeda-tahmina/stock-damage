namespace StockDamage.Models;

public class StockDamageModel
{
    public int VoucherNo { get; set; }
    public DateTime DamageDate { get; set; }
    public int GodownId { get; set; }
    public string SubItemCode { get; set; }
    public string Unit { get; set; }
    public decimal StockQty { get; set; }
    public string BatchNo { get; set; } = "NA";
    public int CurrencyId { get; set; }
    public decimal ExchangeRate { get; set; }
    public decimal Quantity { get; set; }
    public decimal Rate { get; set; }
    public decimal AmountIn { get; set; }
    public decimal TotalAmount { get; set; }
    public int EmployeeId { get; set; }
    public string Comments { get; set; }
}
