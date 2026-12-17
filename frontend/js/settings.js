let alertEnabled = true;

async function loadSettings() {
    try {
        const settings = await ApiService.getSettings();
        document.getElementById("monitorInterval").value = String(settings.defaultInterval || 60);
        alertEnabled = settings.autoMonitoring !== false;
        updateAlertToggle();
    } catch (error) {
        showToast(error.message, "error");
    }
}

function updateAlertToggle() {
    const toggle = document.getElementById("alertToggle");
    toggle.className = `relative h-6 w-11 shrink-0 rounded-full ${alertEnabled ? "bg-accent" : "bg-borderDark"}`;
    toggle.innerHTML = `<span class="absolute top-0.5 ${alertEnabled ? "right-0.5" : "left-0.5"} h-5 w-5 rounded-full bg-primaryText"></span>`;
}

document.addEventListener("DOMContentLoaded", () => {
    loadSettings();
    document.getElementById("alertToggle").addEventListener("click", () => {
        alertEnabled = !alertEnabled;
        updateAlertToggle();
    });
    document.getElementById("settingsForm").addEventListener("submit", async event => {
        event.preventDefault();
        try {
            await ApiService.updateSettings({
                defaultInterval: Number(document.getElementById("monitorInterval").value),
                autoMonitoring: alertEnabled
            });
            showToast("Settings saved successfully");
        } catch (error) {
            showToast(error.message, "error");
        }
    });
});
