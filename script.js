let holders = JSON.parse(localStorage.getItem("holders")) || [];
let payments = JSON.parse(localStorage.getItem("payments")) || [];
let renewals = JSON.parse(localStorage.getItem("renewals")) || [];
let claims = JSON.parse(localStorage.getItem("claims")) || [];

function saveData() {
    localStorage.setItem("holders", JSON.stringify(holders));
    localStorage.setItem("payments", JSON.stringify(payments));
    localStorage.setItem("renewals", JSON.stringify(renewals));
    localStorage.setItem("claims", JSON.stringify(claims));
}

function updateDashboard() {
    document.getElementById("totalHolders").textContent = holders.length;

    document.getElementById("activePolicies").textContent =
        holders.filter(h => h.status === "Active").length;

    let total = payments.reduce((sum, p) => sum + p.amount, 0);
    document.getElementById("totalPremium").textContent = "₹" + total;
}

function displayHolders(list = holders) {
    const table = document.getElementById("holderTable");
    table.innerHTML = "";

    list.forEach(holder => {
        const index = holders.indexOf(holder);
        const row = document.createElement("tr");

        [holder.name, holder.email, holder.policyNumber, holder.status]
            .forEach(value => {
                const cell = document.createElement("td");
                cell.textContent = value;
                row.appendChild(cell);
            });

        const actionCell = document.createElement("td");

        const viewButton = document.createElement("button");
        viewButton.textContent = "View";
        viewButton.onclick = () => showDetails(index);

        const deleteButton = document.createElement("button");
        deleteButton.textContent = "Delete";
        deleteButton.onclick = () => deleteHolder(index);

        actionCell.append(viewButton, deleteButton);
        row.appendChild(actionCell);
        table.appendChild(row);
    });
}

function showDetails(index) {
    const h = holders[index];

    document.getElementById("holderDetails").innerHTML = "";

    const details = [
        "Name: " + h.name,
        "Email: " + h.email,
        "Policy Number: " + h.policyNumber,
        "Phone: " + h.phone,
        "Registration Date: " + h.date,
        "Status: " + h.status,
        "Policy Type: " + (h.type || "Not issued"),
        "Premium Amount: ₹" + (h.premium || 0)
    ];

    details.forEach(item => {
        const p = document.createElement("p");
        p.textContent = item;
        document.getElementById("holderDetails").appendChild(p);
    });
}

function deleteHolder(index) {
    if (confirm("Are you sure you want to delete this holder?")) {
        holders.splice(index, 1);
        saveData();
        displayHolders();
        updateDashboard();

        document.getElementById("holderDetails").textContent =
            "Select a holder from the table to view details.";
    }
}

// Register Holder
document.getElementById("holderForm").addEventListener("submit", function(e) {
    e.preventDefault();

    const holder = {
        name: document.getElementById("holderName").value.trim(),
        email: document.getElementById("holderEmail").value.trim(),
        policyNumber: document.getElementById("policyNumber").value.trim(),
        phone: document.getElementById("holderPhone").value.trim(),
        date: document.getElementById("holderDate").value,
        status: "Registered",
        type: "",
        premium: 0
    };

    const duplicate = holders.some(h =>
        h.policyNumber.toLowerCase() === holder.policyNumber.toLowerCase()
    );

    if (duplicate) {
        alert("Policy Number already exists!");
        return;
    }

    holders.push(holder);
    saveData();
    displayHolders();
    updateDashboard();

    this.reset();
    alert("Holder Registered Successfully!");
});

// Issue Policy
document.getElementById("issueForm").addEventListener("submit", function(e) {
    e.preventDefault();

    const name = document.getElementById("issueHolder").value.trim();
    const type = document.getElementById("policyType").value.trim();
    const amount = Number(document.getElementById("policyAmount").value);

    const holder = holders.find(h =>
        h.name.toLowerCase() === name.toLowerCase()
    );

    if (!holder) {
        alert("Holder not found. Please register the holder first.");
        return;
    }

    if (amount <= 0) {
        alert("Enter a valid premium amount.");
        return;
    }

    holder.type = type;
    holder.premium = amount;
    holder.status = "Active";

    saveData();
    displayHolders();
    updateDashboard();
    this.reset();

    alert("Policy Issued Successfully!");
});

// Search Holders
document.getElementById("searchInput").addEventListener("input", function() {
    const search = this.value.toLowerCase();

    const filtered = holders.filter(h =>
        h.name.toLowerCase().includes(search) ||
        h.email.toLowerCase().includes(search) ||
        h.policyNumber.toLowerCase().includes(search)
    );

    displayHolders(filtered);
});

// Premium Collection
document.getElementById("premiumForm").addEventListener("submit", function(e) {
    e.preventDefault();

    const policy = document.getElementById("premiumPolicy").value.trim();
    const amount = Number(document.getElementById("premiumAmount").value);
    const date = document.getElementById("premiumDate").value;

    const holder = holders.find(h =>
        h.policyNumber.toLowerCase() === policy.toLowerCase()
    );

    if (!holder || holder.status !== "Active") {
        alert("Active policy not found!");
        return;
    }

    if (amount <= 0) {
        alert("Enter a valid amount.");
        return;
    }

    payments.push({ policy, amount, date });
    saveData();
    updateDashboard();
    this.reset();

    alert("Payment Recorded Successfully!");
});

// Renewals
document.getElementById("renewalForm").addEventListener("submit", function(e) {
    e.preventDefault();

    const policy = document.getElementById("renewalPolicy").value.trim();
    const date = document.getElementById("renewalDate").value;

    const holder = holders.find(h =>
        h.policyNumber.toLowerCase() === policy.toLowerCase()
    );

    if (!holder) {
        alert("Policy not found!");
        return;
    }

    holder.status = "Active";
    renewals.push({ policy, date });

    saveData();
    displayHolders();
    updateDashboard();
    displayRenewals();
    this.reset();

    alert("Policy Renewed Successfully!");
});

function displayRenewals() {
    const list = document.getElementById("renewalList");
    list.innerHTML = "";

    renewals.forEach(r => {
        const li = document.createElement("li");
        li.textContent = r.policy + " - " + r.date;
        list.appendChild(li);
    });
}

// Claims
document.getElementById("claimForm").addEventListener("submit", function(e) {
    e.preventDefault();

    const policy = document.getElementById("claimPolicy").value.trim();
    const reason = document.getElementById("claimReason").value.trim();

    const holder = holders.find(h =>
        h.policyNumber.toLowerCase() === policy.toLowerCase()
    );

    if (!holder) {
        alert("Policy not found!");
        return;
    }

    claims.push({ policy, reason, status: "Submitted" });

    saveData();
    displayClaims();
    this.reset();

    alert("Claim Submitted Successfully!");
});

function displayClaims() {
    const list = document.getElementById("claimList");
    list.innerHTML = "";

    claims.forEach(c => {
        const li = document.createElement("li");
        li.textContent = c.policy + " - " + c.reason + " - " + c.status;
        list.appendChild(li);
    });
}

// Reports
document.getElementById("reportButton").addEventListener("click", function() {
    const total = payments.reduce((sum, p) => sum + p.amount, 0);

    document.getElementById("reportSummary").textContent =
        "Total Holders: " + holders.length +
        " | Active Policies: " +
        holders.filter(h => h.status === "Active").length +
        " | Total Premium Collected: ₹" + total +
        " | Total Claims: " + claims.length;
});

// Initial Display
displayHolders();
updateDashboard();
displayRenewals();
displayClaims();