let tempData = [];

$(document).ready(function () {
    loadGodowns();
    loadItems();
    loadCurrencies();
    loadEmployees();
});

function loadGodowns() {
    $.get("/api/stock-damage/godowns", function (res) {
        $("#godownId").append(`<option value="">Select</option>`);
        res.forEach(x =>
            $("#godownId").append(`<option value="${x.autoSlNo}">${x.godownName}</option>`));
    });
}

function loadItems() {
    $.get("/api/stock-damage/items", function (res) {
        $("#subItemCode").append(`<option value="">Select</option>`);
        res.forEach(x =>
            $("#subItemCode").append(
                `<option value="${x.subItemCode}" data-unit="${x.unit}">
                        ${x.subItemName}
                     </option>`));
    });
}

$("#subItemCode").change(function () {
    let code = $(this).val();
    let unit = $(this).find(":selected").data("unit");

    $("#itemCode").val(code);
    $("#unit").val(unit);

    if (code) {
        $.get(`/api/stock-damage/stock/${code}`, function (res) {
            $("#stockQty").val(res.stockQty);
        });
    }
});

function loadCurrencies() {
    $.get("/api/stock-damage/currencies", function (res) {
        $("#currencyId").append(`<option value="">Select</option>`);
        res.forEach(x =>
            $("#currencyId").append(
                `<option value="${x.currencyId}" data-rate="${x.conversionRate}">
                        ${x.currencyName}
                     </option>`));
    });
}

$("#currencyId").change(function () {
    $("#exchangeRate").val($(this).find(":selected").data("rate"));
});

function loadEmployees() {
    $.get("/api/stock-damage/employees", function (res) {
        $("#employeeId").append(`<option value="">Select</option>`);
        res.forEach(x =>
            $("#employeeId").append(
                `<option value="${x.employeeId}">
                        ${x.employeeName}
                     </option>`));
    });
}

$("#btnAdd").click(function () {

    let item = {
        godownId: $("#godownId").val(),
        subItemCode: $("#subItemCode").val(),
        batchNo: $("#batchNo").val(),
        currencyId: $("#currencyId").val(),
        exchangeRate: $("#exchangeRate").val(),
        quantity: $("#quantity").val(),
        rate: $("#rate").val(),
        amountIn: $("#amountIn").val(),
        employeeId: $("#employeeId").val(),
        comments: $("#comments").val()
    };

    tempData.push(item);

    $("#tempTable").append(`
            <tr>
                <td>${item.subItemCode}</td>
                <td>${item.quantity}</td>
                <td>${item.rate}</td>
                <td>${item.amountIn}</td>
                <td>${$("#employeeId option:selected").text()}</td>
                <td><button class="btn btn-sm btn-danger" onclick="removeRow(this)">X</button></td>
            </tr>
        `);

    clearEntry();
});

function removeRow(btn) {
    let index = $(btn).closest("tr").index();
    tempData.splice(index, 1);
    $(btn).closest("tr").remove();
}

$("#btnSave").click(function () {
    if (tempData.length === 0) {
        alert("No data to save");
        return;
    }

    $.ajax({
        url: "/api/stock-damage/save",
        method: "POST",
        contentType: "application/json",
        data: JSON.stringify(tempData),
        success: function () {
            alert("Saved successfully");
            tempData = [];
            $("#tempTable").empty();
        }
    });
});

function clearEntry() {
    $("#subItemCode").val("");
    $("#itemCode").val("");
    $("#unit").val("");
    $("#stockQty").val("");
    $("#quantity").val("");
    $("#rate").val("");
    $("#amountIn").val("");
    $("#comments").val("");
}

