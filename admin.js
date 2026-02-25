const STORAGE_KEY = "clashBases";
let bases = JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];

const tableBody = document.getElementById("cmsTableBody");

function renderTable() {

    tableBody.innerHTML = "";

    bases.forEach(base => {

        tableBody.innerHTML += `
            <tr>
                <td>${base.id}</td>

                <td>
                    <img src="${base.image}" class="cms-thumb"
                        onclick="previewImage('${base.image}')">
                </td>

                <td contenteditable="true"
                    onblur="updateField(${base.id}, 'th', this.innerText)">
                    ${base.th}
                </td>

                <td contenteditable="true"
                    onblur="updateField(${base.id}, 'type', this.innerText)">
                    ${base.type}
                </td>

                <td>${base.downloads}</td>

                <td>
                    <button onclick="deleteBase(${base.id})">🗑</button>
                </td>
            </tr>
        `;
    });

    renderChart();
}

function updateField(id, field, value) {

    const base = bases.find(b => b.id === id);
    if (!base) return;

    if (field === "th") {
        base.th = Number(value);
    } else {
        base[field] = value;
    }

    localStorage.setItem(STORAGE_KEY, JSON.stringify(bases));
    renderChart();
}

function deleteBase(id) {
    if (!confirm("Удалить базу?")) return;

    bases = bases.filter(b => b.id !== id);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(bases));
    renderTable();
}

function previewImage(src) {

    const modal = document.createElement("div");
    modal.className = "cms-modal";

    modal.innerHTML = `
        <div class="cms-modal-content">
            <img src="${src}">
            <button onclick="this.parentElement.parentElement.remove()">Закрыть</button>
        </div>
    `;

    document.body.appendChild(modal);
}

function renderChart() {

    const ctx = document.getElementById("downloadsChart");

    const topBases = [...bases]
        .sort((a,b) => b.downloads - a.downloads)
        .slice(0, 10);

    new Chart(ctx, {
        type: 'bar',
        data: {
            labels: topBases.map(b => "TH" + b.th),
            datasets: [{
                label: 'Скачивания',
                data: topBases.map(b => b.downloads),
                backgroundColor: '#ffc400'
            }]
        }
    });
}

renderTable();