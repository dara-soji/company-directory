var personnelData = [];
var departmentData = [];
var locationData = [];
var personnelFilters = {
    departmentID: "",
    locationID: ""
};
var modalContext = {};
var deleteTarget = null;

$(document).ready(function () {
    storeDefaultFeedbackMessages();
    updateToolbarForActiveTab();
    loadPersonnelTable();
});

function showModal(id) {
    bootstrap.Modal.getOrCreateInstance(document.getElementById(id), {
        backdrop: false
    }).show();
}

function hideModal(id) {
    bootstrap.Modal.getOrCreateInstance(document.getElementById(id)).hide();
}

function getStatusDescription(result, fallback) {
    if (result && result.status && result.status.description) {
        return result.status.description;
    }

    return fallback;
}

function clearElement(element) {
    while (element.firstChild) {
        element.removeChild(element.firstChild);
    }
}

function appendText(element, text) {
    element.appendChild(document.createTextNode(text === null || text === undefined ? "" : String(text)));
}

function createCell(className, text) {
    var cell = document.createElement("td");
    cell.className = className;
    appendText(cell, text);
    return cell;
}

function showTableMessage(tableBodyId, colspan, message) {
    var tableBody = document.getElementById(tableBodyId);
    var row = document.createElement("tr");
    var cell = createCell("align-middle text-nowrap", message);

    cell.setAttribute("colspan", colspan);
    row.appendChild(cell);
    clearElement(tableBody);
    tableBody.appendChild(row);
}

function showTableLoader(tableBodyId, colspan) {
    var tableBody = document.getElementById(tableBodyId);
    var row = document.createElement("tr");
    var cell = document.createElement("td");
    var spinner = document.createElement("span");
    var text = document.createElement("span");

    cell.className = "align-middle text-center table-loader-cell";
    cell.setAttribute("colspan", colspan);

    spinner.className = "spinner-border spinner-border-sm text-primary me-2";
    spinner.setAttribute("role", "status");
    spinner.setAttribute("aria-hidden", "true");

    appendText(text, "Loading...");

    cell.appendChild(spinner);
    cell.appendChild(text);
    row.appendChild(cell);
    clearElement(tableBody);
    tableBody.appendChild(row);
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

function updateToolbarForActiveTab() {
    $("#filterBtn").prop("disabled", getActiveTable() !== "personnel");
}

function getSearchTerm() {
    return ($("#searchInp").val() || "").toLowerCase();
}

function textIncludes(value, term) {
    return String(value || "").toLowerCase().indexOf(term) !== -1;
}

function storeDefaultFeedbackMessages() {
    $(".invalid-feedback").each(function () {
        $(this).data("defaultFeedback", $(this).text());
    });
}

function getFieldFeedback(field) {
    return $(field).closest(".form-floating").find(".invalid-feedback");
}

function resetFieldFeedback(field) {
    var feedback = getFieldFeedback(field);
    var defaultFeedback = feedback.data("defaultFeedback");

    if (defaultFeedback) {
        feedback.text(defaultFeedback);
    }
}

function setFieldError(fieldSelector, message) {
    var field = $(fieldSelector);
    var feedback = getFieldFeedback(field);

    feedback.text(message);
    field.addClass("is-invalid");
}

function validateNameField(field) {
    var namePattern = /^[A-Za-z]+(?:[A-Za-z .'-]*[A-Za-z])?$/;
    var value = $.trim($(field).val());
    var isValid = namePattern.test(value);

    resetFieldFeedback(field);
    $(field).toggleClass("is-invalid", !isValid);

    return isValid;
}

function validateNameFields(form) {
    var isValid = true;

    $(form).find("[data-name-field]").each(function () {
        if (!validateNameField(this)) {
            isValid = false;
        }
    });

    return isValid;
}

function clearFormValidation(form) {
    $(form).find(".is-invalid").each(function () {
        resetFieldFeedback(this);
        $(this).removeClass("is-invalid");
    });
}

function fetchDepartments(successCallback, errorCallback) {
    $.ajax({
        url: "libs/php/getAllDepartments.php",
        type: "GET",
        dataType: "json",
        success: function (result) {
            if (result.status.code == 200) {
                successCallback(result.data);
                return;
            }

            if (errorCallback) {
                errorCallback(result);
            }
        },
        error: function () {
            if (errorCallback) {
                errorCallback(null);
            }
        }
    });
}

function fetchLocations(successCallback, errorCallback) {
    $.ajax({
        url: "libs/php/getAllLocations.php",
        type: "GET",
        dataType: "json",
        success: function (result) {
            if (result.status.code == 200) {
                successCallback(result.data);
                return;
            }

            if (errorCallback) {
                errorCallback(result);
            }
        },
        error: function () {
            if (errorCallback) {
                errorCallback(null);
            }
        }
    });
}

function fillDepartmentSelect(select, departments, includeAll, selectedValue) {
    select.empty();

    if (includeAll) {
        select.append($("<option>", {
            value: "",
            text: "All departments"
        }));
    }

    $.each(departments, function () {
        select.append($("<option>", {
            value: this.id,
            text: this.name
        }));
    });

    if (selectedValue !== undefined && selectedValue !== null) {
        select.val(String(selectedValue));
    }
}

function fillLocationSelect(select, locations, includeAll, selectedValue) {
    select.empty();

    if (includeAll) {
        select.append($("<option>", {
            value: "",
            text: "All locations"
        }));
    }

    $.each(locations, function () {
        select.append($("<option>", {
            value: this.id,
            text: this.name
        }));
    });

    if (selectedValue !== undefined && selectedValue !== null) {
        select.val(String(selectedValue));
    }
}

function createIconButton(buttonClass, iconClass, id, title, name) {
    var button = document.createElement("button");
    var icon = document.createElement("i");

    button.type = "button";
    button.className = buttonClass;
    button.setAttribute("data-id", id);
    button.setAttribute("title", title);
    button.setAttribute("aria-label", title);

    if (name !== undefined) {
        button.setAttribute("data-name", name);
    }

    icon.className = iconClass;
    button.appendChild(icon);

    return button;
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
    var tableBody = document.getElementById("personnelTableBody");
    var term = getSearchTerm();
    var rows = [];
    var frag = document.createDocumentFragment();

    clearElement(tableBody);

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
        var row = document.createElement("tr");
        var actions = document.createElement("td");
        var fullName = this.firstName + " " + this.lastName;

        actions.className = "text-end text-nowrap";

        row.appendChild(createCell("align-middle text-nowrap", this.lastName + ", " + this.firstName));
        row.appendChild(createCell("align-middle text-nowrap d-none d-md-table-cell", this.department));
        row.appendChild(createCell("align-middle text-nowrap d-none d-md-table-cell", this.location));
        row.appendChild(createCell("align-middle text-nowrap d-none d-md-table-cell", this.email));

        actions.appendChild(createIconButton("btn btn-primary btn-sm me-1 editPersonnelBtn", "fa-solid fa-pencil fa-fw", this.id, "Edit employee"));
        actions.appendChild(createIconButton("btn btn-primary btn-sm deletePersonnelBtn", "fa-solid fa-trash fa-fw", this.id, "Delete employee", fullName));
        row.appendChild(actions);

        frag.appendChild(row);
    });

    tableBody.appendChild(frag);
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
    var tableBody = document.getElementById("departmentTableBody");
    var term = getSearchTerm();
    var rows = [];
    var frag = document.createDocumentFragment();

    clearElement(tableBody);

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
        var row = document.createElement("tr");
        var actions = document.createElement("td");

        actions.className = "align-middle text-end text-nowrap";

        row.appendChild(createCell("align-middle text-nowrap", this.name));
        row.appendChild(createCell("align-middle text-nowrap d-none d-md-table-cell", this.location));

        actions.appendChild(createIconButton("btn btn-primary btn-sm me-1 editDepartmentBtn", "fa-solid fa-pencil fa-fw", this.id, "Edit department"));
        actions.appendChild(createIconButton("btn btn-primary btn-sm deleteDepartmentBtn", "fa-solid fa-trash fa-fw", this.id, "Delete department", this.name));
        row.appendChild(actions);

        frag.appendChild(row);
    });

    tableBody.appendChild(frag);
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
    var tableBody = document.getElementById("locationTableBody");
    var term = getSearchTerm();
    var rows = [];
    var frag = document.createDocumentFragment();

    clearElement(tableBody);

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
        var row = document.createElement("tr");
        var actions = document.createElement("td");
        var departmentCount = Number(this.departmentCount) || 0;

        actions.className = "align-middle text-end text-nowrap";

        row.appendChild(createCell("align-middle text-nowrap", this.name));
        row.appendChild(createCell("align-middle text-nowrap d-none d-md-table-cell", departmentCount + (departmentCount === 1 ? " department" : " departments")));

        actions.appendChild(createIconButton("btn btn-primary btn-sm me-1 editLocationBtn", "fa-solid fa-pencil fa-fw", this.id, "Edit location"));
        actions.appendChild(createIconButton("btn btn-primary btn-sm deleteLocationBtn", "fa-solid fa-trash fa-fw", this.id, "Delete location", this.name));
        row.appendChild(actions);

        frag.appendChild(row);
    });

    tableBody.appendChild(frag);
}

function preparePersonnelModal() {
    var context = modalContext.personnel || {
        mode: "add"
    };

    clearFormValidation("#editPersonnelForm");
    $("#editPersonnelForm")[0].reset();
    $("#editPersonnelEmployeeID").val("");
    $("#editPersonnelDepartment").empty();
    $("#personnelModalTitle").text(context.mode === "edit" ? "Edit employee" : "Add employee");

    if (context.mode !== "edit") {
        fetchDepartments(function (departments) {
            fillDepartmentSelect($("#editPersonnelDepartment"), departments, false);
        }, function () {
            setFieldError("#editPersonnelDepartment", "Error retrieving departments");
        });
        return;
    }

    $.ajax({
        url: "libs/php/getPersonnelByID.php",
        type: "POST",
        dataType: "json",
        data: {
            id: context.id
        },
        success: function (result) {
            if (result.status.code != 200 || result.data.personnel.length === 0) {
                setFieldError("#editPersonnelFirstName", "Error retrieving employee");
                return;
            }

            var employee = result.data.personnel[0];

            fillDepartmentSelect($("#editPersonnelDepartment"), result.data.department, false, employee.departmentID);
            $("#editPersonnelEmployeeID").val(employee.id);
            $("#editPersonnelFirstName").val(employee.firstName);
            $("#editPersonnelLastName").val(employee.lastName);
            $("#editPersonnelJobTitle").val(employee.jobTitle);
            $("#editPersonnelEmailAddress").val(employee.email);
        },
        error: function () {
            setFieldError("#editPersonnelFirstName", "Error retrieving employee");
        }
    });
}

function prepareDepartmentModal() {
    var context = modalContext.department || {
        mode: "add"
    };

    clearFormValidation("#departmentForm");
    $("#departmentForm")[0].reset();
    $("#departmentID").val("");
    $("#departmentLocation").empty();
    $("#departmentModalTitle").text(context.mode === "edit" ? "Edit department" : "Add department");

    if (context.mode !== "edit") {
        fetchLocations(function (locations) {
            fillLocationSelect($("#departmentLocation"), locations, false);
        }, function () {
            setFieldError("#departmentLocation", "Error retrieving locations");
        });
        return;
    }

    var locationList = null;
    var department = null;

    function maybePopulateDepartment() {
        if (locationList === null || department === null) {
            return;
        }

        fillLocationSelect($("#departmentLocation"), locationList, false, department.locationID);
        $("#departmentID").val(department.id);
        $("#departmentName").val(department.name);
    }

    fetchLocations(function (locations) {
        locationList = locations;
        maybePopulateDepartment();
    }, function () {
        setFieldError("#departmentLocation", "Error retrieving locations");
    });

    $.ajax({
        url: "libs/php/getDepartmentByID.php",
        type: "POST",
        dataType: "json",
        data: {
            id: context.id
        },
        success: function (result) {
            if (result.status.code != 200 || result.data.length === 0) {
                setFieldError("#departmentName", "Error retrieving department");
                return;
            }

            department = result.data[0];
            maybePopulateDepartment();
        },
        error: function () {
            setFieldError("#departmentName", "Error retrieving department");
        }
    });
}

function openAddLocationModal() {
    modalContext.location = {
        mode: "add"
    };

    clearFormValidation("#locationForm");
    $("#locationForm")[0].reset();
    $("#locationID").val("");
    $("#locationModalTitle").text("Add location");
    showModal("locationModal");
}

function prepareLocationModal() {
    var context = modalContext.location || {
        mode: "add"
    };

    if (context.mode !== "edit") {
        return;
    }

    clearFormValidation("#locationForm");
    $("#locationForm")[0].reset();
    $("#locationID").val("");
    $("#locationModalTitle").text("Edit location");

    $.ajax({
        url: "libs/php/getLocationByID.php",
        type: "POST",
        dataType: "json",
        data: {
            id: context.id
        },
        success: function (result) {
            if (result.status.code != 200 || result.data.length === 0) {
                setFieldError("#locationName", "Error retrieving location");
                return;
            }

            $("#locationID").val(result.data[0].id);
            $("#locationName").val(result.data[0].name);
        },
        error: function () {
            setFieldError("#locationName", "Error retrieving location");
        }
    });
}

function prepareFilterModal() {
    clearFormValidation("#filterForm");

    fetchDepartments(function (departments) {
        fillDepartmentSelect($("#filterDepartment"), departments, true, personnelFilters.departmentID);
        $("#filterDepartment").val(personnelFilters.departmentID);
    }, function () {
        setFieldError("#filterDepartment", "Error retrieving departments");
    });

    fetchLocations(function (locations) {
        fillLocationSelect($("#filterLocation"), locations, true, personnelFilters.locationID);
        $("#filterLocation").val(personnelFilters.locationID);
    }, function () {
        setFieldError("#filterLocation", "Error retrieving locations");
    });
}

function showDuplicateRecordModal(sourceModalId, message) {
    hideModal(sourceModalId);
    $("#duplicateRecordTitle").text("Duplicate record");
    $("#duplicateRecordText").text(message);
    showModal("duplicateRecordModal");
}

function openDeleteModal(type, id, name) {
    deleteTarget = {
        type: type,
        id: id
    };

    $("#deleteConfirmTitle").text("Delete");
    $("#deleteConfirmText").text("Delete " + name + "?");
    $("#deleteConfirmYesBtn").removeClass("d-none");
    $("#deleteConfirmYesBtn").text("YES");
    $("#deleteConfirmNoBtn").text("NO");
    showModal("deleteConfirmModal");
}

function showDeleteMessage(title, message) {
    deleteTarget = null;
    $("#deleteConfirmTitle").text(title);
    $("#deleteConfirmText").text(message);
    $("#deleteConfirmYesBtn").addClass("d-none");
    $("#deleteConfirmNoBtn").text("CLOSE");
    showModal("deleteConfirmModal");
}

function checkDepartmentBeforeDelete(id, name) {
    $.ajax({
        url: "libs/php/checkDepartmentUse.php",
        type: "POST",
        dataType: "json",
        data: {
            id: id
        },
        success: function (result) {
            var count = result.data && result.data.length > 0 ? Number(result.data[0].personnelCount) : 0;

            if (result.status.code != 200) {
                showDeleteMessage("Error", getStatusDescription(result, "Error checking department usage"));
                return;
            }

            if (count > 0) {
                showDeleteMessage("Cannot delete", name + " is assigned to " + count + (count === 1 ? " employee." : " employees."));
                return;
            }

            openDeleteModal("department", id, name);
        },
        error: function () {
            showDeleteMessage("Error", "Error checking department usage");
        }
    });
}

function checkLocationBeforeDelete(id, name) {
    $.ajax({
        url: "libs/php/checkLocationUse.php",
        type: "POST",
        dataType: "json",
        data: {
            id: id
        },
        success: function (result) {
            var count = result.data && result.data.length > 0 ? Number(result.data[0].departmentCount) : 0;

            if (result.status.code != 200) {
                showDeleteMessage("Error", getStatusDescription(result, "Error checking location usage"));
                return;
            }

            if (count > 0) {
                showDeleteMessage("Cannot delete", name + " is assigned to " + count + (count === 1 ? " department." : " departments."));
                return;
            }

            openDeleteModal("location", id, name);
        },
        error: function () {
            showDeleteMessage("Error", "Error checking location usage");
        }
    });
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
                showDeleteMessage("Delete failed", getStatusDescription(result, "Delete failed"));
                return;
            }

            hideModal("deleteConfirmModal");
            refreshActiveTable();
            deleteTarget = null;
        },
        error: function () {
            showDeleteMessage("Delete failed", "Delete failed");
        }
    });
}

function savePersonnel() {
    var id = $("#editPersonnelEmployeeID").val();
    var endpoint = id ? "libs/php/updatePersonnelByID.php" : "libs/php/insertPersonnel.php";
    var payload = {
        firstName: $.trim($("#editPersonnelFirstName").val()),
        lastName: $.trim($("#editPersonnelLastName").val()),
        jobTitle: $.trim($("#editPersonnelJobTitle").val()),
        email: $.trim($("#editPersonnelEmailAddress").val()),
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
                setFieldError("#editPersonnelEmailAddress", getStatusDescription(result, "Save failed"));
                return;
            }

            hideModal("editPersonnelModal");
            loadPersonnelTable();
        },
        error: function () {
            setFieldError("#editPersonnelEmailAddress", "Save failed");
        }
    });
}

function saveDepartment() {
    var id = $("#departmentID").val();
    var endpoint = id ? "libs/php/updateDepartmentByID.php" : "libs/php/insertDepartment.php";
    var payload = {
        name: $.trim($("#departmentName").val()),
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
                if (result.status.code == 409) {
                    showDuplicateRecordModal("departmentModal", getStatusDescription(result, "A department with that name already exists."));
                    return;
                }

                setFieldError("#departmentName", getStatusDescription(result, "Save failed"));
                return;
            }

            hideModal("departmentModal");
            refreshActiveTable();
        },
        error: function () {
            setFieldError("#departmentName", "Save failed");
        }
    });
}

function saveLocation() {
    var id = $("#locationID").val();
    var endpoint = id ? "libs/php/updateLocationByID.php" : "libs/php/insertLocation.php";
    var payload = {
        name: $.trim($("#locationName").val())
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
                if (result.status.code == 409) {
                    showDuplicateRecordModal("locationModal", getStatusDescription(result, "A location with that name already exists."));
                    return;
                }

                setFieldError("#locationName", getStatusDescription(result, "Save failed"));
                return;
            }

            hideModal("locationModal");
            refreshActiveTable();
        },
        error: function () {
            setFieldError("#locationName", "Save failed");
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
    if (getActiveTable() !== "personnel") {
        return;
    }

    showModal("filterModal");
});

$("#addBtn").click(function () {
    if (getActiveTable() === "departments") {
        modalContext.department = {
            mode: "add"
        };
        showModal("departmentModal");
    } else if (getActiveTable() === "locations") {
        openAddLocationModal();
    } else {
        modalContext.personnel = {
            mode: "add"
        };
        showModal("editPersonnelModal");
    }
});



$('button[data-bs-toggle="tab"]').on("shown.bs.tab", function () {
    updateToolbarForActiveTab();
    refreshActiveTable();
});

$("#editPersonnelModal").on("show.bs.modal", function () {
   preparePersonnelModal();
});

$('button[data-bs-toggle="tab"]').on("click", function () {
    refreshActiveTable();
}); 

$("#departmentModal").on("show.bs.modal", function () {
    prepareDepartmentModal();
});

$("#locationModal").on("show.bs.modal", function () {
    prepareLocationModal();
});

$("#filterModal").on("show.bs.modal", function () {
    prepareFilterModal();
});

$("#filterDepartment, #filterLocation").on("change", function () {
    personnelFilters.departmentID = $("#filterDepartment").val();
    personnelFilters.locationID = $("#filterLocation").val();

    bootstrap.Tab.getOrCreateInstance(document.getElementById("personnelBtn")).show();
    loadPersonnelTable();
});

$("#clearFilterBtn").click(function () {
    personnelFilters.departmentID = "";
    personnelFilters.locationID = "";

    $("#filterDepartment").val("");
    $("#filterLocation").val("");
    bootstrap.Tab.getOrCreateInstance(document.getElementById("personnelBtn")).show();
    loadPersonnelTable();
});

$(document).on("input", "[data-name-field]", function () {
    validateNameField(this);
});

$(document).on("input change", "input:not([data-name-field]).is-invalid, select.is-invalid", function () {
    resetFieldFeedback(this);
    $(this).removeClass("is-invalid");
});

$("#editPersonnelForm").on("submit", function (e) {
    e.preventDefault();

    if (!validateNameFields(this)) {
        return;
    }

    savePersonnel();
});

$("#departmentForm").on("submit", function (e) {
    e.preventDefault();

    if (!validateNameFields(this)) {
        return;
    }

    saveDepartment();
});

$("#locationForm").on("submit", function (e) {
    e.preventDefault();

    if (!validateNameFields(this)) {
        return;
    }

    saveLocation();
});

$("#deleteConfirmForm").on("submit", function (e) {
    e.preventDefault();
    runDelete();
});

$(document).on("click", ".editPersonnelBtn", function () {
    modalContext.personnel = {
        mode: "edit",
        id: $(this).data("id")
    };
    showModal("editPersonnelModal");
});

$(document).on("click", ".deletePersonnelBtn", function () {
    openDeleteModal("personnel", $(this).data("id"), $(this).data("name") || "employee");
});

$(document).on("click", ".editDepartmentBtn", function () {
    modalContext.department = {
        mode: "edit",
        id: $(this).data("id")
    };
    showModal("departmentModal");
});

$(document).on("click", ".deleteDepartmentBtn", function () {
    checkDepartmentBeforeDelete($(this).data("id"), $(this).data("name") || "department");
});

$(document).on("click", ".editLocationBtn", function () {
    modalContext.location = {
        mode: "edit",
        id: $(this).data("id")
    };
    showModal("locationModal");
});

$(document).on("click", ".deleteLocationBtn", function () {
    checkLocationBeforeDelete($(this).data("id"), $(this).data("name") || "location");
});
