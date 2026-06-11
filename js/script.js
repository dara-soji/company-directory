var personnelData = [];
var departmentData = [];
var locationData = [];
var personnelFilters = {
    departmentID: "",
    locationID: ""
};
var deleteTarget = null;

$(document).ready(function () {
    loadReferenceData(function () {
        loadPersonnelTable();
    });
});

function showModal(id) {
    bootstrap.Modal.getOrCreateInstance(document.getElementById(id)).show();
}

function hideModal(id) {
    bootstrap.Modal.getOrCreateInstance(document.getElementById(id)).hide();
}

function showTableMessage(tableBodyId, colspan, message) {
    $("#" + tableBodyId).empty().append(
        $("<tr>").append(
            $("<td>", {
                class: "align-middle text-nowrap",
                colspan: colspan,
                text: message
            })
        )
    );
}

function showTableLoader(tableBodyId, colspan) {
    $("#" + tableBodyId).empty().append(
        $("<tr>").append(
            $("<td>", {
                class: "align-middle text-center table-loader-cell",
                colspan: colspan
            }).append(
                $("<span>", {
                    class: "spinner-border spinner-border-sm text-primary me-2",
                    role: "status",
                    "aria-hidden": "true"
                }),
                $("<span>", {
                    text: "Loading..."
                })
            )
        )
    );
}

function getActiveTable() {
    if ($("#departmentsBtn").hasClass("active")) {
        return "departments";
    }

    if ($("#locationsBtn").hasClass("active")) {
        return "locations";
    }

    return "personnel";
}

function getSearchTerm() {
    return ($("#searchInp").val() || "").toLowerCase();
}

function textIncludes(value, term) {
    return String(value || "").toLowerCase().indexOf(term) !== -1;
}

function loadReferenceData(callback) {
    var pending = 2;

    function done() {
        pending--;

        if (pending === 0 && callback) {
            callback();
        }
    }

    $.ajax({
        url: "libs/php/getAllDepartments.php",
        type: "GET",
        dataType: "json",
        success: function (result) {
            departmentData = result.status.code == 200 ? result.data : [];
        },
        error: function () {
            departmentData = [];
        },
        complete: done
    });

    $.ajax({
        url: "libs/php/getAllLocations.php",
        type: "GET",
        dataType: "json",
        success: function (result) {
            locationData = result.status.code == 200 ? result.data : [];
        },
        error: function () {
            locationData = [];
        },
        complete: done
    });
}

function refreshActiveTable() {
    if (getActiveTable() === "departments") {
        loadDepartmentTable();
        return;
    }

    if (getActiveTable() === "locations") {
        loadLocationTable();
        return;
    }

    loadPersonnelTable();
}

function fillDepartmentSelect(select, includeAll, selectedValue) {
    select.empty();

    if (includeAll) {
        select.append($("<option>", {
            value: "",
            text: "All departments"
        }));
    }

    $.each(departmentData, function () {
        select.append($("<option>", {
            value: this.id,
            text: this.name
        }));
    });

    if (selectedValue !== undefined && selectedValue !== null) {
        select.val(String(selectedValue));
    }
}

function fillLocationSelect(select, includeAll, selectedValue) {
    select.empty();

    if (includeAll) {
        select.append($("<option>", {
            value: "",
            text: "All locations"
        }));
    }

    $.each(locationData, function () {
        select.append($("<option>", {
            value: this.id,
            text: this.name
        }));
    });

    if (selectedValue !== undefined && selectedValue !== null) {
        select.val(String(selectedValue));
    }
}

function createIconButton(buttonClass, iconClass, id, title) {
    return $("<button>", {
        type: "button",
        class: buttonClass,
        "data-id": id,
        title: title,
        "aria-label": title
    }).append(
        $("<i>", {
            class: iconClass
        })
    );
}

function loadPersonnelTable() {
    showTableLoader("personnelTableBody", 5);

    $.ajax({
        url: "libs/php/getAll.php",
        type: "GET",
        dataType: "json",
        success: function (result) {
            if (result.status.code != 200) {
                showTableMessage("personnelTableBody", 5, "Error retrieving personnel");
                return;
            }

            personnelData = result.data;
            renderPersonnelTable();
        },
        error: function () {
            showTableMessage("personnelTableBody", 5, "Error retrieving personnel");
        }
    });
}

function renderPersonnelTable() {
    var tableBody = $("#personnelTableBody");
    var term = getSearchTerm();
    var rows = [];

    tableBody.empty();

    $.each(personnelData, function () {
        var fullName = this.lastName + ", " + this.firstName;
        var matchesSearch = !term ||
            textIncludes(fullName, term) ||
            textIncludes(this.department, term) ||
            textIncludes(this.location, term) ||
            textIncludes(this.email, term);
        var matchesDepartment = !personnelFilters.departmentID || String(this.departmentID) === personnelFilters.departmentID;
        var matchesLocation = !personnelFilters.locationID || String(this.locationID) === personnelFilters.locationID;

        if (matchesSearch && matchesDepartment && matchesLocation) {
            rows.push(this);
        }
    });

    if (rows.length === 0) {
        showTableMessage("personnelTableBody", 5, "No personnel found");
        return;
    }

    $.each(rows, function () {
        var row = $("<tr>");
        var actions = $("<td>", {
            class: "text-end text-nowrap"
        });

        $("<td>", {
            class: "align-middle text-nowrap",
            text: this.lastName + ", " + this.firstName
        }).appendTo(row);

        $("<td>", {
            class: "align-middle text-nowrap d-none d-md-table-cell",
            text: this.department
        }).appendTo(row);

        $("<td>", {
            class: "align-middle text-nowrap d-none d-md-table-cell",
            text: this.location
        }).appendTo(row);

        $("<td>", {
            class: "align-middle text-nowrap d-none d-md-table-cell",
            text: this.email
        }).appendTo(row);

        actions.append(
            createIconButton("btn btn-primary btn-sm me-1 editPersonnelBtn", "fa-solid fa-pencil fa-fw", this.id, "Edit employee"),
            createIconButton("btn btn-primary btn-sm deletePersonnelBtn", "fa-solid fa-trash fa-fw", this.id, "Delete employee")
        ).appendTo(row);

        tableBody.append(row);
    });
}

function loadDepartmentTable() {
    showTableLoader("departmentTableBody", 3);

    $.ajax({
        url: "libs/php/getAllDepartments.php",
        type: "GET",
        dataType: "json",
        success: function (result) {
            if (result.status.code != 200) {
                showTableMessage("departmentTableBody", 3, "Error retrieving departments");
                return;
            }

            departmentData = result.data;
            renderDepartmentTable();
        },
        error: function () {
            showTableMessage("departmentTableBody", 3, "Error retrieving departments");
        }
    });
}

function renderDepartmentTable() {
    var tableBody = $("#departmentTableBody");
    var term = getSearchTerm();
    var rows = [];

    tableBody.empty();

    $.each(departmentData, function () {
        if (!term || textIncludes(this.name, term) || textIncludes(this.location, term)) {
            rows.push(this);
        }
    });

    if (rows.length === 0) {
        showTableMessage("departmentTableBody", 3, "No departments found");
        return;
    }

    $.each(rows, function () {
        var row = $("<tr>");
        var actions = $("<td>", {
            class: "align-middle text-end text-nowrap"
        });

        $("<td>", {
            class: "align-middle text-nowrap",
            text: this.name
        }).appendTo(row);

        $("<td>", {
            class: "align-middle text-nowrap d-none d-md-table-cell",
            text: this.location
        }).appendTo(row);

        actions.append(
            createIconButton("btn btn-primary btn-sm me-1 editDepartmentBtn", "fa-solid fa-pencil fa-fw", this.id, "Edit department"),
            createIconButton("btn btn-primary btn-sm deleteDepartmentBtn", "fa-solid fa-trash fa-fw", this.id, "Delete department")
        ).appendTo(row);

        tableBody.append(row);
    });
}

function loadLocationTable() {
    showTableLoader("locationTableBody", 3);

    $.ajax({
        url: "libs/php/getAllLocations.php",
        type: "GET",
        dataType: "json",
        success: function (result) {
            if (result.status.code != 200) {
                showTableMessage("locationTableBody", 3, "Error retrieving locations");
                return;
            }

            locationData = result.data;
            renderLocationTable();
        },
        error: function () {
            showTableMessage("locationTableBody", 3, "Error retrieving locations");
        }
    });
}

function renderLocationTable() {
    var tableBody = $("#locationTableBody");
    var term = getSearchTerm();
    var rows = [];

    tableBody.empty();

    $.each(locationData, function () {
        if (!term || textIncludes(this.name, term)) {
            rows.push(this);
        }
    });

    if (rows.length === 0) {
        showTableMessage("locationTableBody", 3, "No locations found");
        return;
    }

    $.each(rows, function () {
        var row = $("<tr>");
        var actions = $("<td>", {
            class: "align-middle text-end text-nowrap"
        });

        $("<td>", {
            class: "align-middle text-nowrap",
            text: this.name
        }).appendTo(row);

        $("<td>", {
            class: "align-middle text-nowrap d-none d-md-table-cell",
            text: this.departmentCount + " departments"
        }).appendTo(row);

        actions.append(
            createIconButton("btn btn-primary btn-sm me-1 editLocationBtn", "fa-solid fa-pencil fa-fw", this.id, "Edit location"),
            createIconButton("btn btn-primary btn-sm deleteLocationBtn", "fa-solid fa-trash fa-fw", this.id, "Delete location")
        ).appendTo(row);

        tableBody.append(row);
    });
}

function openAddPersonnelModal() {
    $("#editPersonnelForm")[0].reset();
    $("#editPersonnelEmployeeID").val("");
    $("#personnelModalTitle").text("Add employee");
    fillDepartmentSelect($("#editPersonnelDepartment"), false);
    showModal("editPersonnelModal");
}

function openEditPersonnelModal(id) {
    fillDepartmentSelect($("#editPersonnelDepartment"), false);

    $.ajax({
        url: "libs/php/getPersonnelByID.php",
        type: "POST",
        dataType: "json",
        data: {
            id: id
        },
        success: function (result) {
            if (result.status.code != 200 || result.data.personnel.length === 0) {
                alert("Error retrieving employee");
                return;
            }

            var employee = result.data.personnel[0];

            $("#personnelModalTitle").text("Edit employee");
            $("#editPersonnelEmployeeID").val(employee.id);
            $("#editPersonnelFirstName").val(employee.firstName);
            $("#editPersonnelLastName").val(employee.lastName);
            $("#editPersonnelJobTitle").val(employee.jobTitle);
            $("#editPersonnelEmailAddress").val(employee.email);
            $("#editPersonnelDepartment").val(employee.departmentID);

            showModal("editPersonnelModal");
        },
        error: function () {
            alert("Error retrieving employee");
        }
    });
}

function openAddDepartmentModal() {
    $("#departmentForm")[0].reset();
    $("#departmentID").val("");
    $("#departmentModalTitle").text("Add department");
    fillLocationSelect($("#departmentLocation"), false);
    showModal("departmentModal");
}

function openEditDepartmentModal(id) {
    fillLocationSelect($("#departmentLocation"), false);

    $.ajax({
        url: "libs/php/getDepartmentByID.php",
        type: "POST",
        dataType: "json",
        data: {
            id: id
        },
        success: function (result) {
            if (result.status.code != 200 || result.data.length === 0) {
                alert("Error retrieving department");
                return;
            }

            var department = result.data[0];

            $("#departmentModalTitle").text("Edit department");
            $("#departmentID").val(department.id);
            $("#departmentName").val(department.name);
            $("#departmentLocation").val(department.locationID);

            showModal("departmentModal");
        },
        error: function () {
            alert("Error retrieving department");
        }
    });
}

function openAddLocationModal() {
    $("#locationForm")[0].reset();
    $("#locationID").val("");
    $("#locationModalTitle").text("Add location");
    showModal("locationModal");
}

function openEditLocationModal(id) {
    $.ajax({
        url: "libs/php/getLocationByID.php",
        type: "POST",
        dataType: "json",
        data: {
            id: id
        },
        success: function (result) {
            if (result.status.code != 200 || result.data.length === 0) {
                alert("Error retrieving location");
                return;
            }

            var location = result.data[0];

            $("#locationModalTitle").text("Edit location");
            $("#locationID").val(location.id);
            $("#locationName").val(location.name);

            showModal("locationModal");
        },
        error: function () {
            alert("Error retrieving location");
        }
    });
}

function openDeleteModal(type, id, name) {
    deleteTarget = {
        type: type,
        id: id
    };

    $("#deleteConfirmText").text("Delete " + name + "?");
    showModal("deleteConfirmModal");
}

function runDelete() {
    var endpoint;

    if (!deleteTarget) {
        return;
    }

    if (deleteTarget.type === "personnel") {
        endpoint = "libs/php/deletePersonnelByID.php";
    } else if (deleteTarget.type === "department") {
        endpoint = "libs/php/deleteDepartmentByID.php";
    } else {
        endpoint = "libs/php/deleteLocationByID.php";
    }

    $.ajax({
        url: endpoint,
        type: "POST",
        dataType: "json",
        data: {
            id: deleteTarget.id
        },
        success: function (result) {
            if (result.status.code != 200) {
                alert(result.status.description || "Delete failed");
                return;
            }

            hideModal("deleteConfirmModal");

            if (deleteTarget.type === "personnel") {
                loadPersonnelTable();
            } else {
                loadReferenceData(refreshActiveTable);
            }

            deleteTarget = null;
        },
        error: function () {
            alert("Delete failed");
        }
    });
}

function savePersonnel() {
    var id = $("#editPersonnelEmployeeID").val();
    var endpoint = id ? "libs/php/updatePersonnelByID.php" : "libs/php/insertPersonnel.php";
    var payload = {
        firstName: $("#editPersonnelFirstName").val(),
        lastName: $("#editPersonnelLastName").val(),
        jobTitle: $("#editPersonnelJobTitle").val(),
        email: $("#editPersonnelEmailAddress").val(),
        departmentID: $("#editPersonnelDepartment").val()
    };

    if (id) {
        payload.id = id;
    }

    $.ajax({
        url: endpoint,
        type: "POST",
        dataType: "json",
        data: payload,
        success: function (result) {
            if (result.status.code != 200) {
                alert(result.status.description || "Save failed");
                return;
            }

            hideModal("editPersonnelModal");
            loadPersonnelTable();
        },
        error: function () {
            alert("Save failed");
        }
    });
}

function saveDepartment() {
    var id = $("#departmentID").val();
    var endpoint = id ? "libs/php/updateDepartmentByID.php" : "libs/php/insertDepartment.php";
    var payload = {
        name: $("#departmentName").val(),
        locationID: $("#departmentLocation").val()
    };

    if (id) {
        payload.id = id;
    }

    $.ajax({
        url: endpoint,
        type: "POST",
        dataType: "json",
        data: payload,
        success: function (result) {
            if (result.status.code != 200) {
                alert(result.status.description || "Save failed");
                return;
            }

            hideModal("departmentModal");
            loadReferenceData(refreshActiveTable);
        },
        error: function () {
            alert("Save failed");
        }
    });
}

function saveLocation() {
    var id = $("#locationID").val();
    var endpoint = id ? "libs/php/updateLocationByID.php" : "libs/php/insertLocation.php";
    var payload = {
        name: $("#locationName").val()
    };

    if (id) {
        payload.id = id;
    }

    $.ajax({
        url: endpoint,
        type: "POST",
        dataType: "json",
        data: payload,
        success: function (result) {
            if (result.status.code != 200) {
                alert(result.status.description || "Save failed");
                return;
            }

            hideModal("locationModal");
            loadReferenceData(refreshActiveTable);
        },
        error: function () {
            alert("Save failed");
        }
    });
}

$("#searchInp").on("keyup", function () {
    if (getActiveTable() === "departments") {
        renderDepartmentTable();
    } else if (getActiveTable() === "locations") {
        renderLocationTable();
    } else {
        renderPersonnelTable();
    }
});

$("#refreshBtn").click(function () {
    refreshActiveTable();
});

$("#filterBtn").click(function () {
    fillDepartmentSelect($("#filterDepartment"), true, personnelFilters.departmentID);
    fillLocationSelect($("#filterLocation"), true, personnelFilters.locationID);
    showModal("filterModal");
});

$("#addBtn").click(function () {
    loadReferenceData(function () {
        if (getActiveTable() === "departments") {
            openAddDepartmentModal();
        } else if (getActiveTable() === "locations") {
            openAddLocationModal();
        } else {
            openAddPersonnelModal();
        }
    });
});

$("#personnelBtn").click(function () {
    loadPersonnelTable();
});

$("#departmentsBtn").click(function () {
    loadReferenceData(loadDepartmentTable);
});

$("#locationsBtn").click(function () {
    loadLocationTable();
});

$("#filterForm").on("submit", function (e) {
    e.preventDefault();

    personnelFilters.departmentID = $("#filterDepartment").val();
    personnelFilters.locationID = $("#filterLocation").val();

    hideModal("filterModal");
    bootstrap.Tab.getOrCreateInstance(document.getElementById("personnelBtn")).show();
    renderPersonnelTable();
});

$("#clearFilterBtn").click(function () {
    personnelFilters.departmentID = "";
    personnelFilters.locationID = "";

    $("#filterDepartment").val("");
    $("#filterLocation").val("");
    hideModal("filterModal");
    renderPersonnelTable();
});

$("#editPersonnelForm").on("submit", function (e) {
    e.preventDefault();
    savePersonnel();
});

$("#departmentForm").on("submit", function (e) {
    e.preventDefault();
    saveDepartment();
});

$("#locationForm").on("submit", function (e) {
    e.preventDefault();
    saveLocation();
});

$("#confirmDeleteBtn").click(function () {
    runDelete();
});

$(document).on("click", ".editPersonnelBtn", function () {
    openEditPersonnelModal($(this).data("id"));
});

$(document).on("click", ".deletePersonnelBtn", function () {
    var id = $(this).data("id");
    var employee = personnelData.find(function (person) {
        return String(person.id) === String(id);
    });
    var name = employee ? employee.firstName + " " + employee.lastName : "employee";

    openDeleteModal("personnel", id, name);
});

$(document).on("click", ".editDepartmentBtn", function () {
    openEditDepartmentModal($(this).data("id"));
});

$(document).on("click", ".deleteDepartmentBtn", function () {
    var id = $(this).data("id");
    var department = departmentData.find(function (item) {
        return String(item.id) === String(id);
    });
    var name = department ? department.name : "department";

    openDeleteModal("department", id, name);
});

$(document).on("click", ".editLocationBtn", function () {
    openEditLocationModal($(this).data("id"));
});

$(document).on("click", ".deleteLocationBtn", function () {
    var id = $(this).data("id");
    var location = locationData.find(function (item) {
        return String(item.id) === String(id);
    });
    var name = location ? location.name : "location";

    openDeleteModal("location", id, name);
});
