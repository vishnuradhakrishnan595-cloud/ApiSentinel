
function formatDate(date) {
    if (!date) return "Never";

    return new Date(date).toLocaleString();
}

function formatResponseTime(time) {
    if (time === null || time === undefined) return "--";

    return `${Number(time).toFixed(2)} ms`;
}

function statusBadge(status) {
    const classes = {
        UP: "status-up",
        DOWN: "status-down",
        UNKNOWN: "status-unknown"
    };

    return `
        <span class="status-badge ${classes[status] || "status-unknown"}">
            <span class="status-dot"></span>
            ${status || "UNKNOWN"}
        </span>
    `;
}

function showToast(message, type = "success") {
    const toast = document.getElementById("toast");

    if (!toast) {
        alert(message);
        return;
    }

    toast.textContent = message;
    toast.className = `toast toast-${type} show`;

    setTimeout(() => {
        toast.classList.remove("show");
    }, 3000);
}

function setActiveNavigation() {
    const currentPage = location.pathname.split("/").pop();

    document.querySelectorAll(".nav-link").forEach(link => {
        if (link.getAttribute("href") === currentPage) {
            link.classList.add("active");
        }
    });
}

document.addEventListener("DOMContentLoaded", setActiveNavigation);
