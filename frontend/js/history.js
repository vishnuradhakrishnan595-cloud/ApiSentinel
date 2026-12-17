let historyChart;
let historyData = [];

async function loadHistory() {
    try {
        historyData = await ApiService.getHistory(50);
        renderHistory(document.getElementById("historyFilter")?.value || "ALL");
    } catch (error) { showToast(error.message, "error"); }
}

function renderHistory(filter) {
    const filtered = filter === "ALL" ? historyData : historyData.filter(item => item.status === filter);
    const successful = historyData.filter(item => item.status === "UP").length;
    const failed = historyData.filter(item => item.status === "DOWN").length;
    const responseValues = historyData.map(item => Number(item.responseTime)).filter(Number.isFinite);
    const average = responseValues.length ? responseValues.reduce((sum, value) => sum + value, 0) / responseValues.length : null;

    document.getElementById("totalChecks").textContent = historyData.length;
    document.getElementById("successfulChecks").textContent = successful;
    document.getElementById("failedChecks").textContent = failed;
    document.getElementById("historyAverage").textContent = average === null ? "--" : `${average.toFixed(0)} ms`;

    const table = document.getElementById("historyTable");
    if (!filtered.length) {
        table.innerHTML = '<tr><td colspan="5" class="px-5 py-10 text-center text-sm text-secondaryText">No monitoring history available.</td></tr>';
    } else {
        table.innerHTML = filtered.map(item => `
            <tr class="border-b border-borderDark text-xs text-primaryText">
                <td class="px-5 py-4"><div class="font-bold">Endpoint ${escapeHTML(item.endpointId)}</div><div class="mt-1 text-[10px] text-orange">${escapeHTML(item.error || "No error")}</div></td>
                <td class="px-4 py-4">${statusBadge(item.status)}</td>
                <td class="px-4 py-4 font-semibold">${formatResponseTime(item.responseTime)}</td>
                <td class="px-4 py-4 text-secondaryText">${item.statusCode ?? "--"}</td>
                <td class="px-5 py-4 text-secondaryText">${formatDate(item.checkedAt)}</td>
            </tr>`).join("");
    }

    renderHistoryChart(filtered);
}

function renderHistoryChart(items) {
    const canvas = document.getElementById("historyChart");
    if (historyChart) historyChart.destroy();
    const chartItems = [...items].reverse().slice(-20);
    historyChart = new Chart(canvas, { type:"line", data:{labels:chartItems.map((item,index)=>item.checkedAt ? new Date(item.checkedAt).toLocaleTimeString([], {hour:"2-digit",minute:"2-digit"}) : index+1),datasets:[{label:"Response time",data:chartItems.map(item=>Number(item.responseTime)||0),borderColor:"#F97316",backgroundColor:"rgba(249,115,22,.10)",fill:true,tension:.35,borderWidth:2,pointBackgroundColor:"#7898B8",pointRadius:3}]}, options:{responsive:true,maintainAspectRatio:false,scales:{x:{ticks:{color:"#A7ADB7",font:{size:9}},grid:{display:false},border:{display:false}},y:{beginAtZero:true,ticks:{color:"#A7ADB7",callback:value=>`${value} ms`},grid:{color:"rgba(48,52,59,.7)"},border:{display:false}}},plugins:{legend:{display:false},tooltip:{backgroundColor:"#101114",borderColor:"#30343B",borderWidth:1,titleColor:"#E8E9EC",bodyColor:"#A7ADB7"}}}});
}

function escapeHTML(value) { return String(value ?? "").replace(/[&<>"']/g, char => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"})[char]); }

document.addEventListener("DOMContentLoaded", () => {
    loadHistory();
    document.getElementById("historyFilter").addEventListener("change", event => renderHistory(event.target.value));
    document.getElementById("clearHistory").addEventListener("click", async () => {
        if (!confirm("Clear all monitoring history?")) return;
        try { await ApiService.clearHistory(); showToast("History cleared"); loadHistory(); }
        catch (error) { showToast(error.message, "error"); }
    });
});