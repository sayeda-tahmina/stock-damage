using StockDamage.Models;

namespace StockDamage.Services;

public interface IStockDamageService
{
    List<GodownModel> GetGodowns();
    List<SubItemCodeModel> GetItems();
    List<StockModel> GetAllStock();
    List<CurrencyModel> GetCurrencies();
    List<EmployeeModel> GetEmployees();
    int GetNextVoucherNo();
    void Save(StockDamageModel model);
}