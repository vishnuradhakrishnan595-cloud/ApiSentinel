
let statusChart;

async function loadDashboard() {
    try {
        const [stats, endpoints] = await Promise.all([
            ApiService.getDashboardStats(),
            ApiService.getEndpoints()
        ]);

        document.getElementById("connectionText").textContent =
            "Backend Connected";

        document.getElementById("connectionDot").style.background =
            "#16A36A";

        document.getElementById("totalEndpoints").textContent = stats.total;
        document.getElementById("upEndpoints").textContent = stats.up;
        document.getElementById("downEndpoints").textContent = stats.down;

        document.getElementById("unknownEndpoints").textContent =
            stats.unknown;

        document.getElementById("averageResponse").textContent =
            formatResponseTime(stats.averageResponseTime);

        const percentage = stats.total
            ? ((stats.up / stats.total) * 100).toFixed(1)
            : 0;

        document.getElementById("healthyPercent").textContent =
            `${percentage}%`;

        document.getElementById("lastRefresh").textContent =
            new Date().toLocaleTimeString();

        renderStatusChart(stats);
        renderEndpointTable(endpoints);

    } catch (error) {
        document.getElementById("connectionText").textContent =
            "Backend Disconnected";

        document.getElementById("connectionDot").style.background =
            "#E44D5B";

        showToast(error.message, "error");
    }
}

function renderStatusChart(stats) {
    const canvas = document.getElementById("statusChart");

    if (statusChart) {
        statusChart.destroy();
    }

    statusChart = new Chart(canvas, {
        type: "doughnut",

        data: {
            labels: ["Operational", "Down", "Unknown"],

            datasets: [{
                data: [stats.up, stats.down, stats.unknown],
                backgroundColor: ["#16A36A", "#E44D5B", "#B8BECC"],
                borderWidth: 0,
                hoverOffset: 5
            }]
        },

        options: {
            responsive: true,
            maintainAspectRatio: false,

            plugins: {
                legend: {
                    position: "bottom"
                }
            },

            cutout: "70%"
        }
    });
}

function renderEndpointTable(endpoints) {
    const table = document.getElementById("endpointTable");

    if (!endpoints.length) {
        table.innerHTML = `
            <tr>
                <td colspan="5" class="empty-state">
                    No endpoints registered yet.
                    <br><br>
                    <a href="endpoints.html" class="primary-btn">
                        Add Your First Endpoint
                    </a>
                </td>
            </tr>
        `;
        return;
    }

    table.innerHTML = endpoints.slice(0, 5).map(endpoint => `
        <tr>
            <td>
                <div class="endpoint-name">
                    ${escapeHTML(endpoint.name)}
                </div>
                <div class="endpoint-url">
                    ${escapeHTML(endpoint.url)}
                </div>
            </td>

            <td>${escapeHTML(endpoint.method)}</td>

            <td>${statusBadge(endpoint.status)}</td>

            <td>${formatResponseTime(endpoint.responseTime)}</td>

            <td>${formatDate(endpoint.lastChecked)}</td>
        </tr>
    `).join("");
}

function escapeHTML(value) {
    return String(value ?? "").replace(/[&<>"']/g, char => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    })[char]);
}

document.addEventListener("DOMContentLoaded", () => {
    loadDashboard();

    setInterval(loadDashboard, 15000);
});
