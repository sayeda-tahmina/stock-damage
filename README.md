# Stock Damage Management System

A comprehensive ASP.NET Core MVC application for managing and tracking damaged stock inventory with multi-currency support, employee tracking, and real-time calculations.

## Table of Contents

- [Features](#features)
- [Technology Stack](#technology-stack)
- [Architecture](#architecture)
- [Prerequisites](#prerequisites)
- [Installation](#installation)
- [Database Setup](#database-setup)
- [Configuration](#configuration)
- [API Documentation](#api-documentation)
- [Project Structure](#project-structure)
- [Usage Guide](#usage-guide)
- [Best Practices](#best-practices)
- [Troubleshooting](#troubleshooting)
- [Contributing](#contributing)
- [License](#license)

## Features

### Core Functionality
- **Stock Damage Entry**: Record and track damaged inventory items
- **Multi-Warehouse Support**: Manage stock across multiple godown/warehouse locations
- **Multi-Currency Support**: Handle transactions in different currencies with automatic conversion
- **Real-time Calculations**: Automatic amount and exchange rate calculations
- **Voucher No**: Auto generated voucher no
- **Employee Attribution**: Associate damage entries with specific employees
- **Bulk Operations**: Add multiple damage entries before saving

### User Interface
- **Responsive Design**: Bootstrap 5-based responsive layout
- **Real-time Validation**: Inline form validation with error messages
- **Data Grid**: Dynamic table with edit and delete functionality
- **Date Picker**: Integrated Flatpickr for easy date selection
- **Loading Indicators**: Visual feedback during save operations
- **Grand Total Display**: Automatic calculation and display of total amounts

### Performance Optimizations
- **Resource API**: Single API call loads all reference data
- **Client-side Caching**: All lookup data cached in memory
- **Minimal Server Calls**: Only 2 API endpoints (resources + save)
- **Fast UI Response**: Instant stock lookup from cached data

## Technology Stack

### Backend
- **Framework**: ASP.NET Core 6.0+
- **Language**: C# 10+
- **Database**: Microsoft SQL Server
- **Data Access**: ADO.NET with SqlClient
- **Architecture**: Repository Pattern + Service Layer

### Frontend
- **UI Framework**: Bootstrap 5.3.2
- **JavaScript Library**: jQuery 3.7.1
- **Icons**: Font Awesome 6.4.0
- **Date Picker**: Flatpickr
- **CSS**: Custom CSS with responsive design

### Design Patterns
- Dependency Injection
- Repository Pattern
- Service Layer Pattern
- RESTful API Design

## Architecture

```
┌─────────────────────────────────────────────┐
│           Presentation Layer                │
│  (Views, JavaScript, CSS)                   │
└─────────────────┬───────────────────────────┘
                  │
┌─────────────────▼───────────────────────────┐
│           Controller Layer                  │
│  (StockDamageController)                    │
└─────────────────┬───────────────────────────┘
                  │
┌─────────────────▼───────────────────────────┐
│           Service Layer                     │
│  (IStockDamageService)                      │
└─────────────────┬───────────────────────────┘
                  │
┌─────────────────▼───────────────────────────┐
│           Repository Layer                  │
│  (IStockDamageRepository)                   │
└─────────────────┬───────────────────────────┘
                  │
┌─────────────────▼───────────────────────────┐
│           Data Access Layer                 │
│  (DbHelper, SqlConnection)                  │
└─────────────────┬───────────────────────────┘
                  │
┌─────────────────▼───────────────────────────┐
│           Database                          │
│  (SQL Server)                               │
└─────────────────────────────────────────────┘
```

## Prerequisites

- .NET SDK 6.0 or higher
- SQL Server 2016 or higher
- Visual Studio 2022 / VS Code / Rider
- Node.js (for npm packages - optional)

## Installation

### 1. Clone the Repository

```bash
git clone https://github.com/sayeda-tahmina/stock-damage.git
cd stock-damage-management
```

### 2. Restore NuGet Packages

```bash
dotnet restore
```

### 3. Update Connection String

Edit `appsettings.json`:

```json
{
  "ConnectionStrings": {
    "DefaultConnection": "Server=YOUR_SERVER;Database=StockDamageDB;Trusted_Connection=True;TrustServerCertificate=True;"
  }
}
```

### 4. Build the Project

```bash
dotnet build
```

### 5. Run the Application

```bash
dotnet run
```

## Database Setup

### Database Creation
```sql
CREATE DATABASE InventoryDB;
GO
USE InventoryDB;
GO
```

### Required Tables

#### 1. Godown Table
```sql
CREATE TABLE Godown (
    AutoSlNo INT IDENTITY(1,1) PRIMARY KEY,
    GodownNo NVARCHAR(50) NOT NULL,
    GodownName NVARCHAR(150) NOT NULL
);
```

#### 2. SubItemCode Table
```sql
CREATE TABLE SubItemCode (
    AutoSlNo INT IDENTITY(1,1) PRIMARY KEY,
    SubItemCode NVARCHAR(50) NOT NULL UNIQUE,
    SubItemName NVARCHAR(200) NOT NULL,
    Unit NVARCHAR(50) NOT NULL,
    Weight DECIMAL(10,2) NULL,
    IsActive BIT DEFAULT 1
);
```

#### 3. Stock Table
```sql
CREATE TABLE Stock (
    StockId INT IDENTITY(1,1) PRIMARY KEY,
    SubItemCode NVARCHAR(50) NOT NULL,
    StockQty DECIMAL(18,2) NOT NULL,
    FOREIGN KEY (SubItemCode) REFERENCES SubItemCode(SubItemCode)
);
```

#### 4. Currency Table
```sql
CREATE TABLE Currency (
    CurrencyId INT IDENTITY(1,1) PRIMARY KEY,
    CurrencyName NVARCHAR(50) NOT NULL,
    ConversionRate DECIMAL(18,6) NOT NULL
);
```

#### 5. Employee Table
```sql
CREATE TABLE Employee (
    EmployeeId INT IDENTITY(1,1) PRIMARY KEY,
    EmployeeName NVARCHAR(150) NOT NULL,
    Designation NVARCHAR(100) NULL,
    IsActive BIT DEFAULT 1
);
```

#### 6. Stock Damage Table
```sql
CREATE TABLE StockDamage (
    StockDamageId INT IDENTITY(1,1) PRIMARY KEY,
    VoucherNo INT NOT NULL,  
    DamageDate DATE NOT NULL DEFAULT GETDATE(),
    GodownId INT NOT NULL,
    SubItemCode NVARCHAR(50) NOT NULL,
    Unit NVARCHAR(50),
    StockQty DECIMAL(18,2),
    BatchNo NVARCHAR(50) DEFAULT 'NA',
    CurrencyId INT NOT NULL,
    ExchangeRate DECIMAL(18,6) NOT NULL,
    Quantity DECIMAL(18,2) NOT NULL,
    Rate DECIMAL(18,2) NOT NULL,
    AmountIn DECIMAL(18,2) NOT NULL,
    TotalAmount DECIMAL(18,2) NOT NULL,  
    DrAccountHead NVARCHAR(150) DEFAULT 'Stock Damage',
    EmployeeId INT NOT NULL,
    Comments NVARCHAR(500),
    CreatedDate DATETIME DEFAULT GETDATE(),
    FOREIGN KEY (GodownId) REFERENCES Godown(AutoSlNo),
    FOREIGN KEY (SubItemCode) REFERENCES SubItemCode(SubItemCode),
    FOREIGN KEY (CurrencyId) REFERENCES Currency(CurrencyId),
    FOREIGN KEY (EmployeeId) REFERENCES Employee(EmployeeId)
);
```

### Stored Procedure

```sql
CREATE PROCEDURE SP_StockDamage_Save
    @VoucherNo INT,  
    @DamageDate DATE, 
    @GodownId INT,
    @SubItemCode NVARCHAR(50),
    @Unit VARCHAR(50),
    @StockQty DECIMAL(18,2),
    @BatchNo NVARCHAR(50),
    @CurrencyId INT,
    @ExchangeRate DECIMAL(18,6),
    @Quantity DECIMAL(18,2),
    @Rate DECIMAL(18,2),
    @AmountIn DECIMAL(18,2),
    @TotalAmount DECIMAL(18,2), 
    @EmployeeId INT,
    @Comments NVARCHAR(500)
AS
BEGIN
    SET NOCOUNT ON;
    
    BEGIN TRY
        BEGIN TRANSACTION;
        
        INSERT INTO StockDamage
        (
            VoucherNo, 
            DamageDate,
            GodownId,
            SubItemCode,
            Unit,
            StockQty,
            BatchNo,
            CurrencyId,
            ExchangeRate,
            Quantity,
            Rate,
            AmountIn,
            TotalAmount,
            EmployeeId,
            Comments
        )
        VALUES
        (
            @VoucherNo,
            @DamageDate,  
            @GodownId,
            @SubItemCode,
            @Unit,
            @StockQty,
            ISNULL(@BatchNo, 'NA'),
            @CurrencyId,
            @ExchangeRate,
            @Quantity,
            @Rate,
            @AmountIn,
            @TotalAmount,  
            @EmployeeId,
            @Comments
        );
        
        UPDATE Stock 
        SET StockQty = StockQty - @Quantity 
        WHERE SubItemCode = @SubItemCode;
        
        COMMIT TRANSACTION;
    END TRY
    BEGIN CATCH
        ROLLBACK TRANSACTION;
        THROW;
    END CATCH
END;
GO



CREATE PROCEDURE SP_StockDamage_GetNextVoucherNo
AS
BEGIN
    SET NOCOUNT ON;
    
    DECLARE @NextVoucherNo INT;
    
    SELECT @NextVoucherNo = ISNULL(MAX(VoucherNo), 0) + 1
    FROM StockDamage;
    
    SELECT @NextVoucherNo AS NextVoucherNo;
END;
GO
```

### Sample Data

```sql
-- Insert sample godowns
INSERT INTO Godown (GodownNo, GodownName)
VALUES 
('GD-01', 'Main Warehouse'),
('GD-02', 'Secondary Warehouse');

-- Insert sample items
INSERT INTO SubItemCode (SubItemCode, SubItemName, Unit, Weight)
VALUES
('ITM001', 'Steel Rod', 'KG', 10.50),
('ITM002', 'Iron Sheet', 'KG', 15.75),
('ITM003', 'Plastic Pipe', 'PCS', 2.00);

-- Insert stock data
INSERT INTO Stock (SubItemCode, StockQty)
VALUES
('ITM001', 500.00),
('ITM002', 300.00),
('ITM003', 1000.00);

-- Insert currencies
INSERT INTO Currency (CurrencyName, ConversionRate)
VALUES 
('BDT', 1),
('USD', 110.50),
('EUR', 118.75);

-- Insert employees
INSERT INTO Employee (EmployeeName, Designation, IsActive)
VALUES
('Sayeda Tahmina', 'Software Engineer', 1),
('Samiha Jahan', 'Junior Software Engineer', 1),
('Al-Amin Bhuiyan', 'Software Engineer', 1);
```

## ⚙ Configuration

### Dependency Injection Setup

In `Program.cs` or `Startup.cs`:

```csharp
builder.Services.AddScoped<DbHelper>();
builder.Services.AddScoped<IStockDamageRepository, StockDamageRepository>();
builder.Services.AddScoped<IStockDamageService, StockDamageService>();
```

### DbHelper Configuration

```csharp
public class DbHelper
{
    private readonly string _connectionString;

    public DbHelper(IConfiguration configuration)
    {
        _connectionString = configuration.GetConnectionString("DefaultConnection");
    }

    public SqlConnection GetConnection()
    {
        return new SqlConnection(_connectionString);
    }
}
```

## 📡 API Documentation

### 1. Get All Resources

**Endpoint**: `GET /api/stock-damage/resources`

**Description**: Fetches all reference data needed for the stock damage form in a single call.

**Response**:
```json
{
  "godowns": [
    {
      "autoSlNo": 1,
      "godownNo": "GD-01",
      "godownName": "Main Warehouse"
    }
  ],
  "items": [
    {
      "autoSlNo": 1,
      "subItemCode": "ITM001",
      "subItemName": "Steel Rod",
      "unit": "KG",
      "weight": 10.50
    }
  ],
  "currencies": [
    {
      "currencyId": 1,
      "currencyName": "BDT",
      "conversionRate": 1.000000
    }
  ],
  "employees": [
    {
      "employeeId": 1,
      "employeeName": "Sayeda Tahmina"
    }
  ],
  "stock": [
    {
      "subItemCode": "ITM001",
      "stockQty": 500.00
    }
  ],
  "nextVoucherNo": 2
}
```

### 2. Save Stock Damage

**Endpoint**: `POST /api/stock-damage/save`

**Description**: Saves multiple stock damage entries in a single transaction.

**Request Body**:
```json
[
  {
    "damageDate": "2026-01-24",
    "godownId": 1,
    "godownName": "Main Warehouse",
    "subItemCode": "ITM001",
    "subItemName": "Iron Sheet",
    "itemCode": "ITM002",
    "unit": "KG",
    "stockQty": "298",
    "batchNo": "NA",
    "currencyId": "2",
    "currencyName": "USD",
    "exchangeRate": "110.5",
    "quantity": "10",
    "rate": "20",
    "amountIn": "2000",
    "totalAmount": "221000.00",
    "employeeId": "1",
    "employeeName": "Sayeda Tahmina", 
    "comments": "Damaged during transport"
  }
]
```

**Response**:
```json
{
  "message": "Saved successfully"
}
```

## Project Structure

```
StockDamage/
├── Controllers/
│   └── StockDamageController.cs      # API endpoints
├── Services/
│   ├── IStockDamageService.cs        # Service interface
│   └── StockDamageService.cs         # Business logic
├── Repositories/
│   ├── IStockDamageRepository.cs     # Repository interface
│   └── StockDamageRepository.cs      # Data access logic
├── Models/
│   ├── GodownModel.cs                # Warehouse model
│   ├── SubItemCodeModel.cs           # Item model
│   ├── StockModel.cs                 # Stock model
│   ├── CurrencyModel.cs              # Currency model
│   ├── EmployeeModel.cs              # Employee model
│   └── StockDamageModel.cs           # Main damage entry model
├── Data/
│   └── DbHelper.cs                   # Database connection helper
├── Views/
│   └── StockDamage/
│       └── Index.cshtml              # Main view
├── wwwroot/
│   ├── css/
│   │   └── stock-damage.css          # Custom styles
│   └── js/
│       └── stock-damage.js           # Client-side logic
└── appsettings.json                  # Configuration
```

## Usage Guide

### Adding a Stock Damage Entry

1. **Select Date**: Click the calendar icon to select the damage date
2. **Choose Warehouse**: Select the warehouse/godown from the dropdown
3. **Select Item**: Choose the damaged item from the item list
4. **View Stock**: Stock quantity will be automatically displayed
5. **Select Currency**: Choose the currency for the transaction
6. **Enter Quantity**: Input the quantity of damaged items
7. **Enter Rate**: Specify the rate per unit
8. **Enter Amount**: Input the amount in selected currency
9. **View Total**: Total amount in BDT will be automatically calculated
10. **Select Employee**: Choose the responsible employee
11. **Add Comments**: Add any additional notes (optional)
12. **Click Add**: Add the entry to the temporary table

### Editing an Entry

1. Click the **Edit** button (pencil icon) in the table row
2. The entry will be loaded back into the form
3. Make necessary changes
4. Click **Add** to update the entry

### Deleting an Entry

1. Click the **Delete** button (trash icon) in the table row
2. The entry will be removed from the temporary table
3. Grand total will be updated automatically

### Saving All Entries

1. Review all entries in the table
2. Check the grand total
3. Click the **Save** button
4. Wait for the confirmation message
5. All entries will be saved to the database

