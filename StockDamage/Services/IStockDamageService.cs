using StockDamage.Models;

namespace StockDamage.Services;

public interface IStockDamageService
{
    List<GodownModel> GetGodowns();
    List<SubItemCodeModel> GetItems();
    StockModel GetStock(string subItemCode);
    List<CurrencyModel> GetCurrencies();
    List<EmployeeModel> GetEmployees();
    void Save(StockDamageModel model);
}