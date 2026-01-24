using StockDamage.Models;
using StockDamage.Repositories;

namespace StockDamage.Services;

public class StockDamageService : IStockDamageService
{
    private readonly IStockDamageRepository _repo;

    public StockDamageService(IStockDamageRepository repo)
    {
        _repo = repo;
    }

    public List<GodownModel> GetGodowns() => _repo.GetGodowns();
    public List<SubItemCodeModel> GetItems() => _repo.GetItems();
    public List<StockModel> GetAllStock() => _repo.GetAllStock();
    public List<CurrencyModel> GetCurrencies() => _repo.GetCurrencies();
    public List<EmployeeModel> GetEmployees() => _repo.GetEmployees();
    public int GetNextVoucherNo() => _repo.GetNextVoucherNo();
    public void Save(StockDamageModel model) => _repo.SaveStockDamage(model);
}
