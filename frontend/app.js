
// ==========================================
// 1. DASHBOARD NAVIGATION
// ==========================================

const navButtons = document.querySelectorAll("[data-view]");
const views = document.querySelectorAll(".view");
const breadcrumb = document.getElementById("breadcrumb-current");

function showView(name) {
    views.forEach((view) => {
        view.classList.toggle(
            "active-view",
            view.id === name + "-view"
        );
    });

    navButtons.forEach((button) => {
        button.classList.toggle(
            "active",
            button.dataset.view === name
        );
    });

    breadcrumb.textContent =
        name === "overview"
            ? "Overview"
            : name === "analyzer"
            ? "Form analyzer"
            : "Scan history";

    window.scrollTo({
        top: 0,
        behavior: "smooth"
    });
}

navButtons.forEach((button) => {
    button.addEventListener("click", () => {
        showView(button.dataset.view);
    });
});

document.querySelectorAll("[data-go]").forEach((button) => {
    button.addEventListener("click", () => {
        showView(button.dataset.go);
    });
});


// ==========================================
// 2. ADD AND REMOVE FORM FIELDS
// ==========================================

const fieldList = document.querySelector(".analyzer-form");
const addFieldButton = document.getElementById("add-field");

function createFieldRow(value = "") {

    const wrapper = document.createElement("div");
    wrapper.className = "field-entry";

    const row = document.createElement("div");
    row.className = "field-input-row";

    const input = document.createElement("input");

    input.className = "field-name";
    input.type = "text";
    input.placeholder = "e.g. Phone number";
    input.value = value;
    input.setAttribute("aria-label", "Field name");

    const select = document.createElement("select");

    select.className = "field-required";
    select.setAttribute("aria-label", "Is field required?");

    select.innerHTML = `
        <option value="yes">Required</option>
        <option value="no" selected>Optional</option>
    `;

    const remove = document.createElement("button");

    remove.className = "remove-field";
    remove.type = "button";
    remove.setAttribute("aria-label", "Remove field");
    remove.textContent = "×";

    row.append(input, select, remove);
    wrapper.append(row);

    return wrapper;
}


// Add new field

addFieldButton.addEventListener("click", () => {

    const entries = fieldList.querySelectorAll(".field-entry");

    if (entries.length >= 20) {
        alert("Please add no more than 20 fields.");
        return;
    }

    const newRow = createFieldRow();

    fieldList.insertBefore(newRow, addFieldButton);

    newRow.querySelector("input").focus();
});


// Remove field

fieldList.addEventListener("click", (event) => {

    const removeButton = event.target.closest(".remove-field");

    if (!removeButton) return;

    const entries = fieldList.querySelectorAll(".field-entry");

    if (entries.length <= 1) {
        alert("Keep at least one field.");
        return;
    }

    removeButton.closest(".field-entry").remove();
});


// ==========================================
// 3. DETECT FIELD TYPE
// ==========================================

function detectFieldType(fieldName) {

    const name = fieldName.toLowerCase();

    if (name.includes("email")) return "email";

    if (
        name.includes("phone") ||
        name.includes("mobile")
    ) return "tel";

    if (
        name.includes("birth") ||
        name.includes("date")
    ) return "date";

    if (name.includes("age")) return "number";

    return "text";
}


// ==========================================
// 4. CONNECT FRONTEND TO FASTAPI
// ==========================================

const analyzeButton = document.getElementById("preview-analysis");

analyzeButton.addEventListener("click", async () => {

    // Get service name

    const serviceName =
        document.getElementById("site-name").value.trim()
        || "Unnamed service";


    // Get service purpose

    const purpose =
        document.getElementById("service-purpose").value.trim();


    // Get form fields

    const fields = Array.from(
        document.querySelectorAll(".field-entry")
    ).map((entry) => {

        const fieldName =
            entry.querySelector(".field-name").value.trim();

        const required =
            entry.querySelector(".field-required").value === "yes";

        return {
            name: fieldName,
            field_type: detectFieldType(fieldName),
            required: required
        };

    }).filter((field) => field.name);


    // Validate information

    if (!purpose) {
        alert("Please enter the service purpose.");
        return;
    }

    if (fields.length === 0) {
        alert("Please add at least one field.");
        return;
    }


    // Get result containers

    const results =
        document.getElementById("analysis-results");

    const resultFields =
        document.getElementById("result-fields");

    const resultSummary =
        document.getElementById("result-summary");


    // Show loading message

    results.classList.remove("hidden");

    resultFields.replaceChildren();

    resultSummary.textContent =
        "Connecting to ConsentGuard backend...";

    const originalButtonHTML = analyzeButton.innerHTML;

    analyzeButton.disabled = true;
    analyzeButton.textContent = "Analyzing...";


    // Prepare request data

    const requestData = {
        service_name: serviceName,
        purpose: purpose,
        fields: fields
    };


    try {

        // Send data to Python backend

        const response = await fetch(
            "http://127.0.0.1:8000/analyze",
            {
                method: "POST",

                headers: {
                    "Content-Type": "application/json"
                },

                body: JSON.stringify(requestData)
            }
        );


        // Check response

        if (!response.ok) {
            throw new Error(
                "Backend error: " + response.status
            );
        }


        // Receive backend response

        const data = await response.json();

        console.log("ConsentGuard backend response:", data);


        // Display summary

        resultSummary.textContent =
            data.service_name +
            " · " +
            data.total_fields +
            " fields received by backend";


        // Display returned fields

        data.results.forEach((field) => {

            const row = document.createElement("div");

            row.className = "result-field";

            const details = document.createElement("div");

            const name = document.createElement("strong");

            name.textContent = field.field_name;

            const explanation = document.createElement("small");

            explanation.textContent = field.explanation;

            details.append(
                name,
                document.createElement("br"),
                explanation
            );

            const status = document.createElement("small");

            status.textContent =
                field.required ? "Required" : "Optional";

            row.append(details, status);

            resultFields.append(row);

        });


        // Success message in console

        console.log("Data successfully received!");


    } catch (error) {

        // Handle connection errors

        console.error("Connection failed:", error);

        resultSummary.textContent =
            "Could not connect to ConsentGuard backend.";

        const errorMessage = document.createElement("p");

        errorMessage.textContent =
            "Make sure your Python backend is running on port 8000.";

        resultFields.append(errorMessage);

    } finally {

        // Restore button

        analyzeButton.disabled = false;

        analyzeButton.innerHTML = originalButtonHTML;

    }

});
