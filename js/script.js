$(document).ready(function () {
    loadPersonnelTable();
});

function showPersonnelMessage(message) {
    $("#personnelTableBody").empty().append(
        $("<tr>").append(
            $("<td>", {
                class: "align-middle text-nowrap",
                colspan: 5,
                text: message
            })
        )
    );
}

function loadPersonnelTable() {
    $.ajax({
        url: "libs/php/getAll.php",
        type: "GET",
        dataType: "json",
        success: function (result) {
            if (result.status.code != 200) {
                showPersonnelMessage("Error retrieving personnel");
                return;
            }

            var tableBody = $("#personnelTableBody");

            tableBody.empty();

            if (result.data.length === 0) {
                showPersonnelMessage("No personnel found");
                return;
            }

            $.each(result.data, function () {
                var row = $("<tr>");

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

                $("<td>", {
                    class: "text-end text-nowrap"
                }).append(
                    $("<button>", {
                        type: "button",
                        class: "btn btn-primary btn-sm",
                        "data-bs-toggle": "modal",
                        "data-bs-target": "#editPersonnelModal",
                        "data-id": this.id
                    }).append($("<i>", {
                        class: "fa-solid fa-pencil fa-fw"
                    })),
                    " ",
                    $("<button>", {
                        type: "button",
                        class: "btn btn-primary btn-sm",
                        "data-id": this.id
                    }).append($("<i>", {
                        class: "fa-solid fa-trash fa-fw"
                    }))
                ).appendTo(row);

                tableBody.append(row);
            });
        },
        error: function () {
            showPersonnelMessage("Error retrieving personnel");
        }
    });
}

$("#searchInp").on("keyup", function () {

    // your code

});

$("#refreshBtn").click(function () {

    if ($("#personnelBtn").hasClass("active")) {

        // Refresh personnel table
        loadPersonnelTable();

    } else {

        if ($("#departmentsBtn").hasClass("active")) {

            // Refresh department table

        } else {

            // Refresh location table

        }

    }

});

$("#filterBtn").click(function () {

    // Open a modal of your own design that allows the user to apply a filter to the personnel table on either department or location

});

$("#addBtn").click(function () {

    // Replicate the logic of the refresh button click to open the add modal for the table that is currently on display

});

$("#personnelBtn").click(function () {

    // Call function to refresh personnel table
    loadPersonnelTable();
});

$("#departmentsBtn").click(function () {

    // Call function to refresh department table

});

$("#locationsBtn").click(function () {

    // Call function to refresh location table

});

$("#editPersonnelModal").on("show.bs.modal", function (e) {

    $.ajax({
        url:
            "https://resources.itcareerswitch.co.uk/companydirectory/libs/php/getPersonnelByID.php",
        type: "POST",
        dataType: "json",
        data: {
            // Retrieve the data-id attribute from the calling button
            // see https://getbootstrap.com/docs/5.0/components/modal/#varying-modal-content
            // for the non-jQuery JavaScript alternative
            id: $(e.relatedTarget).attr("data-id")
        },
        success: function (result) {
            var resultCode = result.status.code;

            if (resultCode == 200) {

                // Update the hidden input with the employee id so that
                // it can be referenced when the form is submitted

                $("#editPersonnelEmployeeID").val(result.data.personnel[0].id);

                $("#editPersonnelFirstName").val(result.data.personnel[0].firstName);
                $("#editPersonnelLastName").val(result.data.personnel[0].lastName);
                $("#editPersonnelJobTitle").val(result.data.personnel[0].jobTitle);
                $("#editPersonnelEmailAddress").val(result.data.personnel[0].email);

                $("#editPersonnelDepartment").html("");

                $.each(result.data.department, function () {
                    $("#editPersonnelDepartment").append(
                        $("<option>", {
                            value: this.id,
                            text: this.name
                        })
                    );
                });

                $("#editPersonnelDepartment").val(result.data.personnel[0].departmentID);

            } else {
                $("#editPersonnelModal .modal-title").replaceWith(
                    "Error retrieving data"
                );
            }
        },
        error: function (jqXHR, textStatus, errorThrown) {
            $("#editPersonnelModal .modal-title").replaceWith(
                "Error retrieving data"
            );
        }
    });
});

// Executes when the form button with type="submit" is clicked

$("#editPersonnelForm").on("submit", function (e) {

    // Executes when the form button with type="submit" is clicked
    // stop the default browser behviour

    e.preventDefault();

    // AJAX call to save form data

});
