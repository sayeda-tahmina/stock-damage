let tempData = [];
let resources = {
    godowns: [],
    items: [],
    currencies: [],
    employees: [],
    stock: [],
    nextVoucherNo: 1
};

$(document).ready(function () {
    loadResources();

    $("#amountIn").on("input", function () {
        calculateTotalAmount();
    });

    $("#exchangeRate").on("change", function () {
        calculateTotalAmount();
    });

    $("#godownId, #subItemCode, #currencyId, #employeeId").on("change", function() {
        $(this).removeClass("is-invalid");
        $(this).next(".invalid-feedback").remove();
    });

    $("#quantity").on("input", function() {
        validateNumberField($(this), "quantity");
        updateStockDisplay();
    });

    $("#rate").on("input", function() {
        validateNumberField($(this), "rate");
    });

    $("#amountIn").on("input", function() {
        validateNumberField($(this), "amount");
    });
});

function loadResources() {
    $.get("/api/stock-damage/resources", function (data) {
        resources = data;

        $("#voucherNo").val(data.nextVoucherNo);
        
        populateGodowns(data.godowns);
        populateItems(data.items);
        populateCurrencies(data.currencies);
        populateEmployees(data.employees);
    }).fail(function(error) {
        console.error("Error loading resources:", error);
        alert("Failed to load resources. Please refresh the page.");
    });
}

function populateGodowns(godowns) {
    $("#godownId").append(`<option value="">Select</option>`);
    godowns.forEach(x =>
        $("#godownId").append(`<option value="${x.autoSlNo}">${x.godownName}</option>`));
}

function populateItems(items) {
    $("#subItemCode").append(`<option value="">Select</option>`);
    items.forEach(x =>
        $("#subItemCode").append(
            `<option value="${x.subItemCode}" data-unit="${x.unit}">
                    ${x.subItemName}
                 </option>`));
}

function populateCurrencies(currencies) {
    $("#currencyId").append(`<option value="">Select</option>`);
    currencies.forEach(x =>
        $("#currencyId").append(
            `<option value="${x.currencyId}" data-rate="${x.conversionRate}">
                    ${x.currencyName}
                 </option>`));
}

function populateEmployees(employees) {
    $("#employeeId").append(`<option value="">Select</option>`);
    employees.forEach(x =>
        $("#employeeId").append(
            `<option value="${x.employeeId}">
                    ${x.employeeName}
                 </option>`));
}

function validateNumberField($field, fieldName) {
    let value = parseFloat($field.val());

    $field.removeClass("is-invalid");
    $field.next(".invalid-feedback").remove();

    if ($field.val() !== "") {
        if (isNaN(value) || value <= 0) {
            $field.addClass("is-invalid");
            $field.after(`<div class="invalid-feedback">Please enter a positive ${fieldName}</div>`);
        }
    }
}

function calculateTotalAmount() {
    let amountIn = parseFloat($("#amountIn").val()) || 0;
    let exchangeRate = parseFloat($("#exchangeRate").val()) || 0;

    let totalAmount = amountIn * exchangeRate;

    $("#totalAmount").val(totalAmount.toFixed(2));
}

function convertDateToISO(dateString) {
    if (!dateString) return new Date().toISOString().split('T')[0];
    
    const parts = dateString.split('/');
    if (parts.length === 3) {
        const day = parts[0].padStart(2, '0');
        const month = parts[1].padStart(2, '0');
        const year = parts[2];
        return `${year}-${month}-${day}`;
    }
    
    return dateString;
}

$("#subItemCode").change(function () {
    let code = $(this).val();
    let unit = $(this).find(":selected").data("unit");

    $("#itemCode").val(code);
    $("#unit").val(unit);

    if (code) {
        let availableStock = getAvailableStock(code);
        $("#stockQty").val(availableStock);
    } else {
        $("#stockQty").val("");
    }
});

function getAvailableStock(subItemCode) {
    let stockItem = resources.stock.find(s => s.subItemCode === subItemCode);
    let originalStock = stockItem ? stockItem.stockQty : 0;
    
    let tempTableQty = 0;
    tempData.forEach(item => {
        if (item.subItemCode === subItemCode) {
            tempTableQty += parseFloat(item.quantity || 0);
        }
    });

    return originalStock - tempTableQty;
}

function updateStockDisplay() {
    let code = $("#subItemCode").val();
    if (code) {
        let availableStock = getAvailableStock(code);
        let currentQuantity = parseFloat($("#quantity").val()) || 0;
        let remainingStock = availableStock - currentQuantity;

        $("#stockQty").val(availableStock);
    }
}

$("#currencyId").change(function () {
    $("#exchangeRate").val($(this).find(":selected").data("rate"));

    calculateTotalAmount();
});

function validateFields() {
    let isValid = true;

    $(".is-invalid").removeClass("is-invalid");
    $(".invalid-feedback").remove();

    if (!$("#godownId").val()) {
        $("#godownId").addClass("is-invalid");
        $("#godownId").parent().append('<div class="invalid-feedback">Please select a warehouse</div>');
        isValid = false;
    }

    if (!$("#subItemCode").val()) {
        $("#subItemCode").addClass("is-invalid");
        $("#subItemCode").parent().append('<div class="invalid-feedback">Please select an item</div>');
        isValid = false;
    }

    if (!$("#currencyId").val()) {
        $("#currencyId").addClass("is-invalid");
        $("#currencyId").parent().append('<div class="invalid-feedback">Please select a currency</div>');
        isValid = false;
    }
    
    if (!$("#employeeId").val()) {
        $("#employeeId").addClass("is-invalid");
        $("#employeeId").parent().append('<div class="invalid-feedback">Please select an employee</div>');
        isValid = false;
    }

    let quantity = parseFloat($("#quantity").val());
    if (!$("#quantity").val() || isNaN(quantity) || quantity <= 0) {
        $("#quantity").addClass("is-invalid");
        $("#quantity").after('<div class="invalid-feedback">Please enter a positive quantity</div>');
        isValid = false;
    }

    if ($("#subItemCode").val() && quantity > 0) {
        let availableStock = getAvailableStock($("#subItemCode").val());
        if (quantity > availableStock) {
            $("#quantity").addClass("is-invalid");
            $("#quantity").after(`<div class="invalid-feedback">Quantity cannot exceed available stock (${availableStock})</div>`);
            isValid = false;
        }
    }

    let rate = parseFloat($("#rate").val());
    if (!$("#rate").val() || isNaN(rate) || rate <= 0) {
        $("#rate").addClass("is-invalid");
        $("#rate").after('<div class="invalid-feedback">Please enter a positive rate</div>');
        isValid = false;
    }
    
    let amountIn = parseFloat($("#amountIn").val());
    if (!$("#amountIn").val() || isNaN(amountIn) || amountIn <= 0) {
        $("#amountIn").addClass("is-invalid");
        $("#amountIn").after('<div class="invalid-feedback">Please enter a positive amount</div>');
        isValid = false;
    }
    
    return isValid;
}

$("#btnAdd").click(function () {

    if (!validateFields()) {
        return;
    }
    
    let item = {
        damageDate: convertDateToISO($("#date").val()),
        godownId: $("#godownId").val(),
        godownName: $("#godownId option:selected").text(),
        subItemCode: $("#subItemCode").val(),
        subItemName: $("#subItemCode option:selected").text(),
        itemCode: $("#itemCode").val(),
        unit: $("#unit").val(),
        stockQty: $("#stockQty").val(),
        batchNo: $("#batchNo").val(),
        currencyId: $("#currencyId").val(),
        currencyName: $("#currencyId option:selected").text(),
        exchangeRate: $("#exchangeRate").val(),
        quantity: $("#quantity").val(),
        rate: $("#rate").val(),
        amountIn: $("#amountIn").val(),
        totalAmount: $("#totalAmount").val(),
        employeeId: $("#employeeId").val(),
        employeeName: $("#employeeId option:selected").text(),
        comments: $("#comments").val()
    };

    tempData.push(item);
    
    if (tempData.length === 1) {
        $("#tempTable").empty();
    }
    
    let rowIndex = tempData.length;

    $("#tempTable").append(`
            <tr>
                <td>${rowIndex}</td>
            <td>${item.godownName}</td>
            <td>${item.subItemName}</td>
            <td>${item.itemCode}</td>
            <td>${item.batchNo}</td>
            <td>${item.currencyName}</td>
            <td>${item.quantity}</td>
            <td>${item.rate}</td>
            <td>${item.amountIn}</td>
            <td>${item.exchangeRate}</td>
            <td>${item.totalAmount}</td>
            <td><button class="btn btn-sm btn-warning" onclick="editRow(this)"><i class="fas fa-edit"></i></button></td>
            <td><button class="btn btn-sm btn-danger" onclick="removeRow(this)"><i class="fas fa-trash"></i></button></td>
            </tr>
        `);

    updateGrandTotal();
    clearEntry();
});

function removeRow(btn) {
    let index = $(btn).closest("tr").index();
    tempData.splice(index, 1);
    $(btn).closest("tr").remove();

    if (tempData.length === 0) {
        $("#tempTable").html(`
            <tr>
                <td colspan="13" class="text-center">No matching records found</td>
            </tr>
        `);
    } else {
        updateSerialNumbers();
    }
    
    updateGrandTotal();

    updateStockDisplay();
}

function updateSerialNumbers() {
    $("#tempTable tr").each(function (index) {
        if ($(this).find("td").length > 1) {
            $(this).find("td:first").text(index + 1);
        }
    });
}

function updateGrandTotal() {
    let total = 0;
    tempData.forEach(item => {
        total += parseFloat(item.totalAmount || 0);
    });
    $("#grandTotal").text(total.toFixed(2));
}

function editRow(btn) {
    let index = $(btn).closest("tr").index();
    let item = tempData[index];

    $("#godownId").val(item.godownId);
    $("#subItemCode").val(item.subItemCode).trigger('change');
    $("#itemCode").val(item.itemCode);
    $("#unit").val(item.unit);
    $("#stockQty").val(item.stockQty); 
    $("#batchNo").val(item.batchNo);
    $("#currencyId").val(item.currencyId).trigger('change');
    $("#exchangeRate").val(item.exchangeRate);
    $("#quantity").val(item.quantity);
    $("#rate").val(item.rate);
    $("#amountIn").val(item.amountIn);
    $("#totalAmount").val(item.totalAmount);
    $("#employeeId").val(item.employeeId);
    $("#comments").val(item.comments);

    removeRow(btn);
}

$("#btnSave").click(function () {
    if (tempData.length === 0) {
        alert("No data to save");
        return;
    }

    $("#loaderOverlay").addClass("active");
    
    $("#btnSave").prop("disabled", true);

    const currentVoucherNo = parseInt($("#voucherNo").val());

    $.ajax({
        url: "/api/stock-damage/save",
        method: "POST",
        contentType: "application/json",
        data: JSON.stringify(tempData),
        success: function () {
            $("#loaderOverlay").removeClass("active");

            setTimeout(function() {
                alert("Saved successfully");
                location.reload();
            }, 100);

            resources.nextVoucherNo = currentVoucherNo + 1;
            $("#voucherNo").val(resources.nextVoucherNo);
            
            tempData = [];
            $("#tempTable").html(`
                <tr>
                    <td colspan="13" class="text-center">No matching records found</td>
                </tr>
            `);
            $("#grandTotal").text("0.00");

            $("#btnSave").prop("disabled", false);
        },
        error: function(xhr, status, error) {
            $("#loaderOverlay").removeClass("active");

            setTimeout(function() {
                alert("Error saving data: " + error);
            }, 100);
            
            $("#btnSave").prop("disabled", false);
        }
    });
});

function clearEntry() {
    $("#godownId").val("");
    $("#subItemCode").val("");
    $("#itemCode").val("");
    $("#unit").val("");
    $("#stockQty").val("");
    $("#batchNo").val("NA");
    $("#currencyId").val("");
    $("#quantity").val("");
    $("#rate").val("");
    $("#exchangeRate").val("");
    $("#amountIn").val("");
    $("#totalAmount").val("0.00");
    $("#employeeId").val("");
    $("#comments").val("");
}

