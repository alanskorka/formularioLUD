const STORAGE_KEY = "lud-formulario-papel";
const VIEW_MODE_KEY = "lud-view-mode";

const rowDefinitions = [
  {
    bodyId: "titulares-body",
    rows: 11,
    cells: [
      { name: "titulares_carne", type: "text" },
      { name: "titulares_camiseta", type: "text", inputmode: "numeric" },
      { name: "titulares_nombre", type: "text" },
      { name: "titulares_firma", type: "text" },
      { name: "titulares_amonestado", type: "text", inputmode: "numeric" },
    ],
  },
  {
    bodyId: "cambios-body",
    rows: 8,
    cells: [
      { name: "cambios_sale_carne", type: "text" },
      { name: "cambios_minuto", type: "text", inputmode: "numeric" },
      { name: "cambios_entra_carne", type: "text" },
      { name: "cambios_entra_camiseta", type: "text", inputmode: "numeric" },
      { name: "cambios_nombre", type: "text" },
      { name: "cambios_firma", type: "text" },
      { name: "cambios_amonestado", type: "text", inputmode: "numeric" },
    ],
  },
  {
    bodyId: "goleadores-body",
    rows: 3,
    buildRow: buildGoleadorRow,
  },
  {
    bodyId: "expulsados-body",
    rows: 12,
    buildRow: buildExpulsadoRow,
  },
];

const form = document.querySelector("#match-form");
const switches = [...document.querySelectorAll("[data-screen-target]")];
const sheets = [...document.querySelectorAll("[data-screen]")];
const viewSwitches = [...document.querySelectorAll("[data-view-mode]")];

bootstrap();

function bootstrap() {
  buildStaticRows();
  restoreState();
  bindScreenSwitches();
  bindViewModes();
  restoreViewMode();
  bindActions();
  bindPrintScaling();
  form.addEventListener("input", debounce(saveState, 250));
  form.addEventListener("change", saveState);
}

function buildStaticRows() {
  rowDefinitions.forEach((definition) => {
    const body = document.getElementById(definition.bodyId);
    body.innerHTML = "";
    for (let index = 0; index < definition.rows; index += 1) {
      const row = definition.buildRow
        ? definition.buildRow(index)
        : buildStandardRow(definition.cells, index);
      body.appendChild(row);
    }
  });
}

function buildStandardRow(cells, index) {
  const tr = document.createElement("tr");
  cells.forEach((cell) => {
    const td = document.createElement("td");
    const input = document.createElement("input");
    input.type = cell.type;
    input.name = `${cell.name}_${index}`;
    if (cell.inputmode) input.inputMode = cell.inputmode;
    if (cell.name === "titulares_camiseta" && index === 0) {
      td.className = "golero-cell";
    }
    td.appendChild(input);
    tr.appendChild(td);
  });
  return tr;
}

function buildGoleadorRow(index) {
  const tr = document.createElement("tr");
  tr.className = "goleador-row";

  for (let cellIndex = 0; cellIndex < 4; cellIndex += 1) {
    const td = document.createElement("td");
    const wrap = document.createElement("div");
    wrap.className = "goleador-pair";

    const carne = document.createElement("input");
    carne.type = "text";
    carne.name = `goleadores_carne_${index}_${cellIndex}`;

    const minuto = document.createElement("input");
    minuto.type = "text";
    minuto.name = `goleadores_minuto_${index}_${cellIndex}`;
    minuto.inputMode = "numeric";

    wrap.append(carne, minuto);
    td.appendChild(wrap);
    tr.appendChild(td);
  }

  return tr;
}

function buildExpulsadoRow(index) {
  const tr = document.createElement("tr");

  [
    { name: "expulsados_carne", inputmode: "numeric" },
    { name: "expulsados_camiseta", inputmode: "numeric" },
    { name: "expulsados_motivo" },
  ].forEach((field) => {
    const td = document.createElement("td");
    const input = document.createElement("input");
    input.type = "text";
    input.name = `${field.name}_${index}`;
    if (field.inputmode) input.inputMode = field.inputmode;
    td.appendChild(input);
    tr.appendChild(td);
  });

  const acatoTd = document.createElement("td");
  acatoTd.className = "acato-cell";
  acatoTd.appendChild(buildAcatoOption(index, "acato", "Acato"));
  acatoTd.appendChild(buildAcatoOption(index, "no_acato", "No acato"));
  tr.appendChild(acatoTd);

  const minuteTd = document.createElement("td");
  const minuteInput = document.createElement("input");
  minuteInput.type = "text";
  minuteInput.name = `expulsados_minuto_${index}`;
  minuteInput.inputMode = "numeric";
  minuteTd.appendChild(minuteInput);
  tr.appendChild(minuteTd);

  return tr;
}

function buildAcatoOption(index, value, label) {
  const wrapper = document.createElement("label");
  wrapper.className = "acato-option";

  const input = document.createElement("input");
  input.type = "radio";
  input.name = `expulsados_acato_${index}`;
  input.value = value;
  input.addEventListener("pointerdown", () => {
    input.dataset.wasChecked = input.checked ? "true" : "false";
  });
  input.addEventListener("click", () => {
    if (input.dataset.wasChecked === "true") {
      input.checked = false;
      input.dataset.wasChecked = "false";
      saveState();
    }
  });

  const text = document.createElement("span");
  text.textContent = label;

  wrapper.append(input, text);
  return wrapper;
}

function bindScreenSwitches() {
  switches.forEach((button) => {
    button.addEventListener("click", () => {
      const target = button.dataset.screenTarget;
      switches.forEach((item) => item.classList.toggle("is-active", item === button));
      sheets.forEach((sheet) => {
        sheet.classList.toggle("is-active", sheet.dataset.screen === target);
      });
      window.scrollTo({ top: 0, behavior: "smooth" });
    });
  });
}

function bindActions() {
  document.querySelectorAll("[data-action='save']").forEach((button) => {
    button.addEventListener("click", () => {
      saveState();
      const original = button.textContent;
      button.textContent = "Guardado";
      setTimeout(() => {
        button.textContent = original;
      }, 1000);
    });
  });

  document.querySelectorAll("[data-action='print']").forEach((button) => {
    button.addEventListener("click", async () => {
      await printAsFixedPages();
    });
  });
}

function bindViewModes() {
  viewSwitches.forEach((button) => {
    button.addEventListener("click", () => {
      const mode = button.dataset.viewMode;
      applyViewMode(mode);
      localStorage.setItem(VIEW_MODE_KEY, mode);
    });
  });
}

function restoreViewMode() {
  const saved = localStorage.getItem(VIEW_MODE_KEY);
  if (!saved) return;
  applyViewMode(saved);
}

function applyViewMode(mode) {
  const isDesktop = mode === "desktop";
  document.body.classList.toggle("force-desktop", isDesktop);
  document.body.classList.toggle("force-mobile", !isDesktop);

  viewSwitches.forEach((button) => {
    button.classList.toggle("is-active", button.dataset.viewMode === mode);
  });
}

function bindPrintScaling() {
  window.addEventListener("afterprint", () => {
    document.body.classList.remove("printing");
  });
}

function saveState() {
  const data = {};
  new FormData(form).forEach((value, key) => {
    data[key] = value;
  });

  form.querySelectorAll("input[type='text'], textarea").forEach((field) => {
    if (!(field.name in data)) data[field.name] = field.value;
  });

  localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
}

function restoreState() {
  const raw = localStorage.getItem(STORAGE_KEY);
  if (!raw) return;

  try {
    const data = JSON.parse(raw);
    Object.entries(data).forEach(([name, value]) => {
      const fields = form.querySelectorAll(`[name='${cssEscape(name)}']`);
      fields.forEach((field) => {
        if (field.type === "radio") {
          field.checked = field.value === value;
        } else {
          field.value = value;
        }
      });
    });
  } catch (error) {
    console.error("No se pudo restaurar el formulario", error);
  }
}

function debounce(fn, delay) {
  let timeoutId;
  return (...args) => {
    clearTimeout(timeoutId);
    timeoutId = setTimeout(() => fn(...args), delay);
  };
}

function cssEscape(value) {
  if (window.CSS && typeof window.CSS.escape === "function") {
    return window.CSS.escape(value);
  }
  return value.replace(/["\\]/g, "\\$&");
}

async function printAsFixedPages() {
  if (typeof window.html2canvas !== "function") {
    window.print();
    return;
  }

  const activeButton = document.querySelector(".screen-switch.is-active");
  const activeTarget = activeButton?.dataset.screenTarget;
  const captures = [];
  document.body.classList.add("capture-pdf");

  try {
    for (const sheet of sheets) {
      const target = sheet.dataset.screen;
      setActiveScreen(target);
      await waitForPaint();

      const paper = sheet.querySelector(".paper");
      const canvas = await window.html2canvas(paper, {
        backgroundColor: null,
        scale: 2,
        useCORS: true,
        logging: false,
      });

      captures.push(canvas.toDataURL("image/png"));
    }
  } finally {
    document.body.classList.remove("capture-pdf");
    if (activeTarget) {
      setActiveScreen(activeTarget);
      await waitForPaint();
    }
  }

  await printImagesInFrame(captures);
}

function setActiveScreen(target) {
  switches.forEach((button) => {
    button.classList.toggle("is-active", button.dataset.screenTarget === target);
  });

  sheets.forEach((sheet) => {
    sheet.classList.toggle("is-active", sheet.dataset.screen === target);
  });
}

function buildPrintDocument(images) {
  const pages = images
    .map(
      (src, index) => `
        <section class="print-page ${index < images.length - 1 ? "page-break" : ""}">
          <img src="${src}" alt="Formulario pagina ${index + 1}" />
        </section>
      `
    )
    .join("");

  return `<!doctype html>
<html lang="es">
  <head>
    <meta charset="UTF-8" />
    <title>Formulario LUD PDF</title>
    <style>
      @page {
        size: A4 portrait;
        margin: 0;
      }

      * {
        box-sizing: border-box;
        -webkit-print-color-adjust: exact;
        print-color-adjust: exact;
      }

      html, body {
        margin: 0;
        padding: 0;
        background: #ffffff;
      }

      .print-page {
        width: 210mm;
        height: 297mm;
        display: flex;
        align-items: center;
        justify-content: center;
        overflow: hidden;
        page-break-inside: avoid;
        break-inside: avoid;
      }

      .page-break {
        page-break-after: always;
        break-after: page;
      }

      img {
        display: block;
        width: 210mm;
        height: 297mm;
        object-fit: contain;
      }
    </style>
  </head>
  <body>
    ${pages}
  </body>
</html>`;
}

function waitForPaint() {
  return new Promise((resolve) => {
    requestAnimationFrame(() => {
      requestAnimationFrame(resolve);
    });
  });
}

async function printImagesInFrame(images) {
  const existing = document.getElementById("print-frame");
  if (existing) existing.remove();

  const frame = document.createElement("iframe");
  frame.id = "print-frame";
  frame.style.position = "fixed";
  frame.style.width = "0";
  frame.style.height = "0";
  frame.style.right = "0";
  frame.style.bottom = "0";
  frame.style.border = "0";
  document.body.appendChild(frame);

  const frameDoc = frame.contentWindow?.document;
  if (!frameDoc || !frame.contentWindow) {
    frame.remove();
    window.print();
    return;
  }

  frameDoc.open();
  frameDoc.write(buildPrintDocument(images));
  frameDoc.close();

  await new Promise((resolve) => {
    frame.onload = () => resolve();
    setTimeout(resolve, 400);
  });

  frame.contentWindow.focus();
  frame.contentWindow.print();

  setTimeout(() => {
    frame.remove();
  }, 1500);
}
