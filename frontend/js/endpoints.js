async function loadEndpoints() {
    try {
        const endpoints = await ApiService.getEndpoints();
        renderEndpoints(endpoints);
    } catch (error) {
        showToast(error.message, "error");
    }
}

function renderEndpoints(endpoints) {
    const table = document.getElementById("endpointTable");
    if (!endpoints.length) {
        table.innerHTML = '<tr><td colspan="6" class="px-5 py-12 text-center text-sm text-secondaryText">No endpoints registered yet.<br><button onclick="openEndpointModal()" class="mt-4 rounded-lg bg-orange px-4 py-2.5 text-xs font-bold text-white">Add Your First Endpoint</button></td></tr>';
        return;
    }

    table.innerHTML = endpoints.map(endpoint => `
        <tr class="border-b border-borderDark text-xs text-primaryText transition hover:bg-white/[0.02]">
            <td class="px-5 py-4"><div class="font-bold">${escapeHTML(endpoint.name)}</div><div class="mt-1 max-w-[240px] truncate text-[10px] text-secondaryText">${escapeHTML(endpoint.url)}</div></td>
            <td class="px-4 py-4"><span class="rounded border border-borderDark px-2 py-1 text-[10px] font-bold text-accent">${escapeHTML(endpoint.method)}</span></td>
            <td class="px-4 py-4">${statusBadge(endpoint.status)}</td>
            <td class="px-4 py-4 font-semibold">${formatResponseTime(endpoint.responseTime)}</td>
            <td class="px-4 py-4"><button data-toggle="${endpoint.id}" class="relative h-5 w-9 rounded-full ${endpoint.enabled ? 'bg-accent' : 'bg-borderDark'}"><span class="absolute top-0.5 ${endpoint.enabled ? 'right-0.5' : 'left-0.5'} h-4 w-4 rounded-full bg-primaryText"></span></button></td>
            <td class="px-5 py-4 text-right"><button data-check="${endpoint.id}" class="mr-2 rounded-lg border border-borderDark px-2.5 py-1.5 text-[11px] font-bold text-accent">Check</button><button data-delete="${endpoint.id}" class="rounded-lg border border-orange/30 px-2.5 py-1.5 text-[11px] font-bold text-orange">Delete</button></td>
        </tr>
    `).join("");
}

function escapeHTML(value) { return String(value ?? "").replace(/[&<>"']/g, char => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"})[char]); }

function openEndpointModal() {
    const modal = document.getElementById("endpointModal");
    modal.classList.remove("hidden");
    modal.classList.add("flex");
}

function closeEndpointModal() {
    const modal = document.getElementById("endpointModal");
    modal.classList.add("hidden");
    modal.classList.remove("flex");
}

document.addEventListener("DOMContentLoaded", () => {
    loadEndpoints();
    document.getElementById("openAddEndpoint").addEventListener("click", openEndpointModal);
    document.getElementById("closeModal").addEventListener("click", closeEndpointModal);
    document.getElementById("cancelModal").addEventListener("click", closeEndpointModal);

    document.getElementById("endpointForm").addEventListener("submit", async event => {
        event.preventEvent?.();
        event.preventDefault();
        try {
            await ApiService.createEndpoint({
                name: document.getElementById("endpointName").value.trim(),
                url: document.getElementById("endpointUrl").value.trim(),
                method: document.getElementById("endpointMethod").value,
                interval: Number(document.getElementById("endpointInterval").value) || 60
            });
            event.target.reset();
            closeEndpointModal();
            showToast("Endpoint created successfully");
            loadEndpoints();
        } catch (error) { showToast(error.message, "error"); }
    });

    document.getElementById("endpointTable").addEventListener("click", async event => {
        const check = event.target.closest("[data-check]");
        const deleteButton = event.target.closest("[data-delete]");
        const toggle = event.target.closest("[data-toggle]");
        try {
            if (check) { await ApiService.checkEndpoint(check.dataset.check); showToast("Endpoint checked"); }
            if (deleteButton && confirm("Delete this endpoint?")) { await ApiService.deleteEndpoint(deleteButton.dataset.delete); showToast("Endpoint deleted"); }
            if (toggle) {
                const row = toggle.closest("tr");
                const currentlyOn = toggle.classList.contains("bg-accent");
                await ApiService.toggleEndpoint(toggle.dataset.toggle, !currentlyOn);
            }
            if (check || deleteButton || toggle) loadEndpoints();
        } catch (error) { showToast(error.message, "error"); }
    });
});