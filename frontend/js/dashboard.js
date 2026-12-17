let statusChart;
let responseChart;

async function loadDashboard() {
    try {
        const [stats, endpoints] = await Promise.all([
            ApiService.getDashboardStats(),
            ApiService.getEndpoints()
        ]);

        document.getElementById("connectionText").textContent = "Backend Connected";
        document.getElementById("connectionDot").className =
            "h-2 w-2 rounded-full bg-[#7898B8] shadow-[0_0_10px_rgba(120,152,184,0.55)]";

        document.getElementById("totalEndpoints").textContent = stats.total;
        document.getElementById("upEndpoints").textContent = stats.up;
        document.getElementById("downEndpoints").textContent = stats.down;
        document.getElementById("unknownEndpoints").textContent = stats.unknown;
        document.getElementById("averageResponse").textContent =
            formatResponseTime(stats.averageResponseTime);

        const percentage = stats.total
            ? ((stats.up / stats.total) * 100).toFixed(1)
            : 0;

        document.getElementById("healthyPercent").textContent = `${percentage}%`;
        document.getElementById("lastRefresh").textContent =
            new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", second: "2-digit" });

        renderStatusChart(stats);
        renderResponseChart(endpoints);
        renderEndpointTable(endpoints);

    } catch (error) {
        document.getElementById("connectionText").textContent = "Backend Disconnected";
        document.getElementById("connectionDot").className =
            "h-2 w-2 rounded-full bg-orange shadow-[0_0_10px_rgba(249,115,22,0.55)]";
        showToast(error.message, "error");
    }
}

function renderStatusChart(stats) {
    const canvas = document.getElementById("statusChart");

    if (statusChart) statusChart.destroy();

    statusChart = new Chart(canvas, {
        type: "doughnut",
        data: {
            labels: ["Operational", "Down", "Unknown"],
            datasets: [{
                data: [stats.up, stats.down, stats.unknown],
                backgroundColor: ["#7898B8", "#F97316", "#30343B"],
                borderColor: "#202329",
                borderWidth: 5,
                hoverOffset: 7
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            cutout: "68%",
            plugins: {
                legend: {
                    position: "bottom",
                    labels: {
                        color: "#A7ADB7",
                        usePointStyle: true,
                        pointStyle: "circle",
                        boxWidth: 7,
                        padding: 16,
                        font: { family: "DM Sans", size: 11 }
                    }
                },
                tooltip: {
                    backgroundColor: "#101114",
                    borderColor: "#30343B",
                    borderWidth: 1,
                    titleColor: "#E8E9EC",
                    bodyColor: "#A7ADB7",
                    padding: 12
                }
            }
        }
    });
}

function renderResponseChart(endpoints) {
    const canvas = document.getElementById("responseChart");
    const visibleEndpoints = endpoints.slice(0, 8);

    if (responseChart) responseChart.destroy();

    responseChart = new Chart(canvas, {
        type: "bar",
        data: {
            labels: visibleEndpoints.map(endpoint => endpoint.name || "Unnamed"),
            datasets: [{
                label: "Response time",
                data: visibleEndpoints.map(endpoint => Number(endpoint.responseTime) || 0),
                backgroundColor: "rgba(249, 115, 22, 0.78)",
                borderColor: "#F97316",
                borderWidth: 1,
                borderRadius: 6,
                maxBarThickness: 34
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            scales: {
                x: {
                    ticks: {
                        color: "#A7ADB7",
                        font: { family: "DM Sans", size: 10 },
                        maxRotation: 35,
                        minRotation: 0
                    },
                    grid: { display: false },
                    border: { display: false }
                },
                y: {
                    beginAtZero: true,
                    ticks: {
                        color: "#A7ADB7",
                        font: { family: "DM Sans", size: 10 },
                        callback: value => `${value} ms`
                    },
                    grid: { color: "rgba(48, 52, 59, 0.7)", drawTicks: false },
                    border: { display: false }
                }
            },
            plugins: {
                legend: { display: false },
                tooltip: {
                    backgroundColor: "#101114",
                    borderColor: "#30343B",
                    borderWidth: 1,
                    titleColor: "#E8E9EC",
                    bodyColor: "#A7ADB7",
                    padding: 12,
                    callbacks: {
                        label: context => ` ${context.parsed.y} ms`
                    }
                }
            }
        }
    });
}

function renderEndpointTable(endpoints) {
    const table = document.getElementById("endpointTable");

    if (!endpoints.length) {
        table.innerHTML = `
            <tr class="border-b border-borderDark">
                <td colspan="5" class="px-5 py-10 text-center text-sm text-secondaryText">
                    No endpoints registered yet.<br><br>
                    <a href="endpoints.html" class="inline-block rounded-lg bg-orange px-4 py-2.5 text-xs font-bold text-white">Add Your First Endpoint</a>
                </td>
            </tr>
        `;
        return;
    }

    table.innerHTML = endpoints.slice(0, 5).map(endpoint => `
        <tr class="border-b border-borderDark text-xs text-primaryText transition hover:bg-white/[0.02]">
            <td class="px-5 py-4">
                <div class="font-bold">${escapeHTML(endpoint.name)}</div>
                <div class="mt-1 max-w-[220px] truncate text-[10px] text-secondaryText">${escapeHTML(endpoint.url)}</div>
            </td>
            <td class="px-4 py-4"><span class="rounded border border-borderDark px-2 py-1 text-[10px] font-bold text-accent">${escapeHTML(endpoint.method)}</span></td>
            <td class="px-4 py-4">${statusBadge(endpoint.status)}</td>
            <td class="px-4 py-4 font-semibold">${formatResponseTime(endpoint.responseTime)}</td>
            <td class="px-5 py-4 text-secondaryText">${formatDate(endpoint.lastChecked)}</td>
        </tr>
    `).join("");
}

function escapeHTML(value) {
    return String(value ?? "").replace(/[&<>'"]/g, char => ({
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
