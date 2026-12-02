const sidebarStorageKey = "small-tracks.sidebar-collapsed";
const sidebarToggle = document.querySelector("#sidebar-toggle");

if (!sidebarToggle) {
  console.error("The shared navigation toggle is missing.");
} else {
  restoreSidebarState();
  sidebarToggle.addEventListener("change", saveSidebarState);
  window.addEventListener("pageshow", (event) => {
    if (event.persisted) {
      restoreSidebarState();
    }
  });
}

function restoreSidebarState() {
  try {
    const storedState = localStorage.getItem(sidebarStorageKey);

    if (storedState === null || storedState === "false") {
      sidebarToggle.checked = false;
      return;
    }

    if (storedState === "true") {
      sidebarToggle.checked = true;
      return;
    }

    console.warn("The stored sidebar state is invalid.", storedState);
    sidebarToggle.checked = false;
  } catch (error) {
    console.warn("The sidebar state could not be restored.", error);
  }
}

function saveSidebarState() {
  try {
    localStorage.setItem(sidebarStorageKey, String(sidebarToggle.checked));
  } catch (error) {
    console.warn("The sidebar state could not be saved.", error);
  }
}
