using System.Data;
using Microsoft.Data.SqlClient;
using StockDamage.Data;
using StockDamage.Models;

namespace StockDamage.Repositories;

public class StockDamageRepository : IStockDamageRepository
{
    private readonly DbHelper _db;

    public StockDamageRepository(DbHelper db)
    {
        _db = db;
    }

    public List<GodownModel> GetGodowns()
    {
        var list = new List<GodownModel>();

        using var con = _db.GetConnection();
        using var cmd = new SqlCommand("SELECT AutoSlNo, GodownNo, GodownName FROM Godown", con);

        con.Open();
        using var reader = cmd.ExecuteReader();

        while (reader.Read())
        {
            list.Add(new GodownModel
            {
                AutoSlNo = reader.GetInt32(0),
                GodownNo = reader.GetString(1),
                GodownName = reader.GetString(2)
            });
        }
        return list;
    }

    public List<SubItemCodeModel> GetItems()
    {
        var list = new List<SubItemCodeModel>();

        using var con = _db.GetConnection();
        using var cmd = new SqlCommand(
            "SELECT AutoSlNo, SubItemCode, SubItemName, Unit, Weight FROM SubItemCode WHERE IsActive = 1",
            con);

        con.Open();
        using var reader = cmd.ExecuteReader();

        while (reader.Read())
        {
            list.Add(new SubItemCodeModel
            {
                AutoSlNo = reader.GetInt32(0),
                SubItemCode = reader.GetString(1),
                SubItemName = reader.GetString(2),
                Unit = reader.GetString(3),
                Weight = reader.IsDBNull(4) ? null : reader.GetDecimal(4)
            });
        }
        return list;
    }

    public List<StockModel> GetAllStock()
    {
        var list = new List<StockModel>();

        using var con = _db.GetConnection();
        using var cmd = new SqlCommand(
            "SELECT SubItemCode, StockQty FROM Stock", con);

        con.Open();
        using var reader = cmd.ExecuteReader();

        while (reader.Read())
        {
            list.Add(new StockModel
            {
                SubItemCode = reader.GetString(0),
                StockQty = reader.GetDecimal(1)
            });
        }
        return list;
    }

    public List<CurrencyModel> GetCurrencies()
    {
        var list = new List<CurrencyModel>();

        using var con = _db.GetConnection();
        using var cmd = new SqlCommand("SELECT CurrencyId, CurrencyName, ConversionRate FROM Currency", con);

        con.Open();
        using var reader = cmd.ExecuteReader();

        while (reader.Read())
        {
            list.Add(new CurrencyModel
            {
                CurrencyId = reader.GetInt32(0),
                CurrencyName = reader.GetString(1),
                ConversionRate = reader.GetDecimal(2)
            });
        }
        return list;
    }

    public List<EmployeeModel> GetEmployees()
    {
        var list = new List<EmployeeModel>();

        using var con = _db.GetConnection();
        using var cmd = new SqlCommand(
            "SELECT EmployeeId, EmployeeName FROM Employee WHERE IsActive = 1", con);

        con.Open();
        using var reader = cmd.ExecuteReader();

        while (reader.Read())
        {
            list.Add(new EmployeeModel
            {
                EmployeeId = reader.GetInt32(0),
                EmployeeName = reader.GetString(1)
            });
        }
        return list;
    }
    
    public int GetNextVoucherNo()
    {
        using var con = _db.GetConnection();
        using var cmd = new SqlCommand("SP_StockDamage_GetNextVoucherNo", con);
        
        cmd.CommandType = CommandType.StoredProcedure;

        con.Open();
        var result = cmd.ExecuteScalar();

        return result != null ? Convert.ToInt32(result) : 1;
    }

    public void SaveStockDamage(StockDamageModel model)
    {
        using var con = _db.GetConnection();
        using var cmd = new SqlCommand("SP_StockDamage_Save", con);

        cmd.CommandType = CommandType.StoredProcedure;

        cmd.Parameters.AddWithValue("@VoucherNo", model.VoucherNo);
        cmd.Parameters.AddWithValue("@DamageDate", model.DamageDate);
        cmd.Parameters.AddWithValue("@GodownId", model.GodownId);
        cmd.Parameters.AddWithValue("@SubItemCode", model.SubItemCode);
        cmd.Parameters.AddWithValue("@StockQty", model.StockQty);
        cmd.Parameters.AddWithValue("@Unit", model.Unit);
        cmd.Parameters.AddWithValue("@BatchNo", model.BatchNo);
        cmd.Parameters.AddWithValue("@CurrencyId", model.CurrencyId);
        cmd.Parameters.AddWithValue("@ExchangeRate", model.ExchangeRate);
        cmd.Parameters.AddWithValue("@Quantity", model.Quantity);
        cmd.Parameters.AddWithValue("@Rate", model.Rate);
        cmd.Parameters.AddWithValue("@AmountIn", model.AmountIn);
        cmd.Parameters.AddWithValue("@TotalAmount", model.TotalAmount);
        cmd.Parameters.AddWithValue("@EmployeeId", model.EmployeeId);
        cmd.Parameters.AddWithValue("@Comments", model.Comments ?? "");

        con.Open();
        cmd.ExecuteNonQuery();
    }
}