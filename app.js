

let valorAPB = 25000;

const inputUB =
    document.getElementById("valorUB");

inputUB.value = localStorage.getItem('ubc')

const filtro =
    document.getElementById("filtro");

const dni =
    document.getElementById("dni");

let datos = localStorage.getItem('datos');
if (datos != null ){
datos = JSON.parse(datos)
renderTabla(datos)
}


function normalizarTexto(texto) {

    return texto
        .toLowerCase()
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "");
}

async function cargarAPB() {

    try {

        const response = await fetch(
            "https://api-ubc.onrender.com/apb"
        );

        const data = await response.json();

        valorAPB = data.apb;

        actualizarValores();

	const tbody2 =
        document.querySelector(
            "#tablaResumen tbody"
        );

    const nuevaFila =
        document.createElement("tr");

    nuevaFila.innerHTML = `
        <td>660001</td>
        <td>ACTO BIOQUÍMICO N</td>
        <td>3</td>

        <td
            class="valorResumen"
            data-valor-original="${valorAPB.toLocaleString(
                "es-AR",
                {
                    style: "currency",
                    currency: "ARS"
                }
            )}"
        >
            ${valorAPB}
        </td>

        <td>
            <button onclick="eliminarItem(this)">
                X
            </button>
        </td>
        `;

    tbody2.appendChild(nuevaFila);

    actualizarTotal();

    } catch (error) {

        console.error(
            "Error cargando APB:",
            error
        );
    }
}


async function cargarDatos() {

    try {

        const response =
            await fetch(
                "https://api-ubc.onrender.com/nbu"
            );

        const json =
            await response.json();

        datos =
            json.determinaciones;

        const datosLocal = JSON.stringify(datos)

        localStorage.setItem('datos',datosLocal)

        renderTabla();

    } catch (error) {

        console.error(
            "Error cargando NBU:",
            error
        );
    }
}

function renderTabla() {

    const tbody =
        document.getElementById(
            "tablaBody"
        );

    tbody.innerHTML = "";

    datos.forEach(item => {

        if (
            item.codigo == null ||
            item.determinacion == null ||
            item.ub == null
        ) {
            return;
        }

        const tr =
            document.createElement("tr");

        tr.innerHTML = `
            <td>${item.codigo}</td>
            <td class="celda-clicable" onclick="agregarItem(this)">
                ${item.determinacion}
            </td>
            <td class="ub">${item.ub}</td>
            <td class="precio">-</td>
        `;

        tbody.appendChild(tr);
    });

    actualizarValores();
}

function actualizarValores() {

    const valorUB =
        parseFloat(inputUB.value) || 0;


    const filas =
        document.querySelectorAll(
            ".tabla-principal tbody tr"
        );

    filas.forEach(fila => {

        const codigo =
            fila.children[0]
                .textContent
                .trim();

        const ub =
            parseFloat(
                fila.querySelector(".ub")
                    .textContent
            ) || 0;

        let total = 0;

        // ACTO BIOQUIMICO
        if (codigo === "660001") {

            total = valorAPB;

        } else {

            total = ub * valorUB;
        }

        fila.querySelector(".precio")
            .textContent =
            total.toLocaleString(
                "es-AR",
                {
                    style: "currency",
                    currency: "ARS"
                }
            );
    });
}


function filtrarTabla() {

    const texto =
        normalizarTexto(
            filtro.value
        );

    const filas =
        document.querySelectorAll(
            "#tablaBody tr"
        );

    filas.forEach(fila => {

        const determinacion =
            normalizarTexto(
                fila.children[1]
                    .textContent
            );

        const codigo =
            normalizarTexto(
                fila.children[0]
                    .textContent
            );

        const visible =
            determinacion.includes(texto)
            ||
            codigo.includes(texto);

        fila.style.display =
            visible
                ? ""
                : "none";
    });
}
function agregarItem(boton) {
    filtro.value = ""
    filtrarTabla()

    const fila =
        boton.closest("tr");

    const codigo =
        fila.children[0].textContent;
    const yaExiste = Array.from(
        document.querySelectorAll("#tablaResumen tbody tr")
    ).some(tr =>
        tr.children[0].textContent.trim() === codigo.trim()
    );

    if (yaExiste) {
        alert('La determinación ya fue agregada.')
        return; // o mostrar un mensaje
    }

    const determinacion =
        fila.children[1].textContent;

    const ub =
        fila.children[2].textContent;

    const valor =
        fila.children[3].textContent;

    const tbody =
        document.querySelector(
            "#tablaResumen tbody"
        );

    const nuevaFila =
        document.createElement("tr");

    nuevaFila.innerHTML = `
        <td>${codigo}</td>
        <td>${determinacion}</td>
        <td>${ub}</td>

        <td
            class="valorResumen"
            data-valor-original="${valor}"
        >
            ${valor}
        </td>

        <td>
            <button onclick="eliminarItem(this)">
                X
            </button>
        </td>
`;

    tbody.appendChild(nuevaFila);

    actualizarTotal();
}

function eliminarItem(boton) {

    boton.closest("tr").remove();

    actualizarTotal();
}

function actualizarTotal() {

    const valores =
        document.querySelectorAll(".valorResumen");

    // Restaurar todos los valores originales
    valores.forEach(v => {
        v.textContent = v.dataset.valorOriginal;
    });

    let total = 0;

    valores.forEach(v => {

        const numero =
            parseFloat(
                v.dataset.valorOriginal
                    .replace(/[^0-9,-]+/g, "")
                    .replace(".", "")
                    .replace(",", ".")
            );

        total += numero;
    });

    // Redondear al centenar más cercano
    const totalRedondeado =
        Math.round(total / 100) * 100;

    const diferencia =
        totalRedondeado - total;

    // Aplicar la diferencia SOLO al último item
    if (valores.length > 0 && diferencia !== 0) {

        const ultimo =
            valores[valores.length - 1];

        let valorUltimo =
            parseFloat(
                ultimo.dataset.valorOriginal
                    .replace(/[^0-9,-]+/g, "")
                    .replace(".", "")
                    .replace(",", ".")
            );

        valorUltimo += diferencia;

        ultimo.textContent =
            valorUltimo.toLocaleString(
                "es-AR",
                {
                    style: "currency",
                    currency: "ARS"
                }
            );
    }

    document.getElementById("totalFinal")
        .textContent =
        totalRedondeado.toLocaleString(
            "es-AR",
            {
                style: "currency",
                currency: "ARS"
            }
        );
}

async function cargarUBC() {

    try {

        const response = await fetch(
            "https://api-ubc.onrender.com/ubc"
        );

        const data = await response.json();

        const ubcLimpio =
            data.ubc
                .replace("$", "")
                .replace(/\./g, "")
                .replace(",", ".");

        inputUB.value = parseFloat(ubcLimpio);

        localStorage.setItem('ubc',ubcLimpio)

        actualizarValores();

    } catch (error) {

        console.error(error);
    }
}

async function imprimirPDF() {

    const { jsPDF } =
        window.jspdf;

    const doc =
        new jsPDF();

    // FECHA ACTUAL
    const fecha =
        new Date().toLocaleDateString(
            "es-AR"
        );

    // TITULO
    doc.text(
        "Presupuesto *",
        14,
        15
    );

    // FECHA
    doc.text(
        `Fecha: ${fecha}`,
        140,
        15
    );

    const filas = [];

    document.querySelectorAll(
        "#tablaResumen tbody tr"
    ).forEach(fila => {

        const tds =
            fila.querySelectorAll("td");

        filas.push([
            tds[0].textContent,
            tds[1].textContent,
            tds[2].textContent,
            tds[3].textContent
        ]);
    });
    doc.autoTable({

        startY: 20,

        head: [[
            "Código",
            "Determinación",
            "UB",
            "Valor"
        ]],

        body: filas,

        didDrawPage: function () {

            const pageHeight =
                doc.internal.pageSize.height;

            doc.setFontSize(10);

            doc.text(
                "(*)Los presupuestos son válidos por 15 dias corridos.",
                14,
                pageHeight - 10
            );
        }
    });

    // TOTAL
    const total =
        document.getElementById(
            "totalFinal"
        ).textContent;

    doc.text(
        `Total: ${total}`,
        14,
        doc.lastAutoTable.finalY + 10
    );
    if(dni.value != '' && (dni.value).length >=7){
    doc.save(`detalle_${dni.value}.pdf`);}else{
        alert('Ingrese DNI Válido.')
    }
}
inputUB.addEventListener(
    "input",
    actualizarValores
);

filtro.addEventListener(
    "input",
    filtrarTabla
);
filtro.addEventListener('click',()=>{filtro.value = '';filtrarTabla()})


cargarDatos();
cargarUBC();
cargarAPB();
