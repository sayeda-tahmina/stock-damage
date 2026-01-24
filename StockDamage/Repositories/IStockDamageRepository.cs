using StockDamage.Models;

namespace StockDamage.Repositories;

public interface IStockDamageRepository
{
    List<GodownModel> GetGodowns();
    List<SubItemCodeModel> GetItems();
    List<StockModel> GetAllStock();
    List<CurrencyModel> GetCurrencies();
    List<EmployeeModel> GetEmployees();
    int GetNextVoucherNo();
    void SaveStockDamage(StockDamageModel model);
}
