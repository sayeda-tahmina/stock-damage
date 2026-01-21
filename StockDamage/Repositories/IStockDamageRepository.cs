using StockDamage.Models;

namespace StockDamage.Repositories;

public interface IStockDamageRepository
{
    List<GodownModel> GetGodowns();
    List<SubItemCodeModel> GetItems();
    StockModel GetStockByItem(string subItemCode);
    List<CurrencyModel> GetCurrencies();
    List<EmployeeModel> GetEmployees();
    void SaveStockDamage(StockDamageModel model);
}
