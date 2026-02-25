let selectedType = "all";
const STORAGE_KEY = "clashBases";

let bases = JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];
let currentPage = 1;
let selectedTH = "all";
const perPage = 9;

document.addEventListener("DOMContentLoaded", () => {
    initDropdown();
    initTypeFilter();
    initFilter();
    initModal();
    render();
});

/* ================= FILTER ================= */

function initDropdown() {
    const dropdown = document.getElementById("thDropdown");
    const toggle = document.getElementById("dropdownToggle");

    for (let i = 3; i <= 18; i++) {
        const btn = document.createElement("button");
        btn.className = "filter-btn";
        btn.textContent = "TH" + i;
        btn.dataset.th = i;

        btn.onclick = () => {
            selectedTH = i.toString();
            dropdown.classList.remove("show");
            render();
        };

        dropdown.appendChild(btn);
    }

    toggle.onclick = e => {
        e.stopPropagation();
        dropdown.classList.toggle("show");
    };

    document.addEventListener("click", e => {
        if (!e.target.closest(".th-dropdown")) {
            dropdown.classList.remove("show");
        }
    });
}

function initFilter() {
    document.querySelector('[data-th="all"]').onclick = () => {
        selectedTH = "all";
        render();
    };
}
function initTypeFilter() {

    const buttons = document.querySelectorAll(".type-btn");

    buttons.forEach(btn => {

        btn.addEventListener("click", function () {

            buttons.forEach(b => b.classList.remove("active"));
            this.classList.add("active");

            selectedType = this.dataset.type;

            currentPage = 1;
            render();
        });
    });
}

/* ================= MODAL ================= */

function initModal() {

    const modal = document.getElementById("uploadModal");
    const thSelect = document.getElementById("uploadTH");

    // 🔥 Генерация TH 3–18
    thSelect.innerHTML = "";

    for (let i = 3; i <= 18; i++) {
        const option = document.createElement("option");
        option.value = i;
        option.textContent = "TH" + i;
        thSelect.appendChild(option);
    }

    document.getElementById("openUpload").onclick = () => {
        modal.classList.add("show");
    };

    document.getElementById("closeModal").onclick = () => {
        modal.classList.remove("show");
    };

    document.getElementById("saveBase").onclick = saveBase;
}

function saveBase() {
    const th = document.getElementById("uploadTH").value;
    const type = document.getElementById("uploadType").value;
    const link = document.getElementById("uploadLink").value;
    const file = document.getElementById("uploadImage").files[0];

    if (!file) return alert("Выберите изображение");

    const reader = new FileReader();

    reader.onload = e => {
        bases.unshift({
            id: Date.now(),
            th: Number(th),
            type,
            link,
            image: e.target.result,
            downloads: 0
        });

        localStorage.setItem(STORAGE_KEY, JSON.stringify(bases));
        document.getElementById("uploadModal").classList.remove("show");
        render();
    };

    reader.readAsDataURL(file);
}

/* ================= RENDER ================= */

function getFiltered() {

    return bases.filter(base => {

        const matchTH =
            selectedTH === "all" ||
            Number(base.th) === Number(selectedTH);

        const matchType =
            selectedType === "all" ||
            base.type === selectedType;

        return matchTH && matchType;
    });
}
function render() {
    const container = document.getElementById("basesContainer");
    const count = document.getElementById("resultsCount");

    const data = getFiltered();
    count.textContent = "Найдено баз: " + data.length;

    container.innerHTML = "";

    data.slice(0, perPage).forEach(b => {
        container.innerHTML += `
        <div class="base-card">
            <div class="base-top">TH${b.th}</div>
            <img src="${b.image}" class="base-image">
            <div class="base-content">
                <div class="badge">${b.type}</div>
                <div>Скачиваний: ${b.downloads}</div>
                ${b.link ? `<button class="btn-download" onclick="download(${b.id})">СКАЧАТЬ</button>` : ""}
            </div>
        </div>`;
    });
}

function download(id) {
    const base = bases.find(b => b.id === id);
    base.downloads++;
    localStorage.setItem(STORAGE_KEY, JSON.stringify(bases));
    if (base.link) window.open(base.link);
    render();
}