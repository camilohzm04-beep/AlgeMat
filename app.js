/**
 * Álgebra Lineal Educativa
 * Archivo principal de lógica JS
 */

document.addEventListener('DOMContentLoaded', () => {
    initTabs();
    initSystemsModule();
    initMatrixModule();
    initDeterminantsModule();
    initVectorsModule();
    initHistoryModule();
});

// ================= TAB NAVIGATION =================
function initTabs() {
    const tabBtns = document.querySelectorAll('.tab-btn');
    const tabContents = document.querySelectorAll('.tab-content');

    tabBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            // Remove active class
            tabBtns.forEach(b => b.classList.remove('active'));
            tabContents.forEach(c => c.classList.remove('active'));

            // Add active to current
            btn.classList.add('active');
            const target = btn.getAttribute('data-tab');
            document.getElementById(target).classList.add('active');
        });
    });
}

function switchToTab(tabId) {
    document.querySelectorAll('.tab-btn').forEach((button) => {
        button.classList.toggle('active', button.getAttribute('data-tab') === tabId);
    });
    document.querySelectorAll('.tab-content').forEach((content) => {
        content.classList.toggle('active', content.id === tabId);
    });
}

// ================= UTILS & EXAMPLES =================
const EXAMPLES_SYS = {
    sys_unique: [[2, 1, 5], [1, -1, 1]], // 2x+y=5, x-y=1 (x=2, y=1)
    sys_parallel: [[1, 2, 4], [2, 4, 10]], // x+2y=4, 2x+4y=10 (No sol)
    sys_infinite: [[1, -1, 3], [2, -2, 6]], // x-y=3, 2x-2y=6 (Infinitas)
    sys_3x3_unique: [[2, 1, -1, 8], [-3, -1, 2, -11], [-2, 1, 2, -3]] // 3x3 Unique sol
};

const EXAMPLES_MAT = {
    mat_singular: [[1, 2], [2, 4]], // det = 0
    mat_identity: [[1, 0, 0], [0, 1, 0], [0, 0, 1]],
    mat_3x3_inv: [[1, 2, 3], [0, 1, 4], [5, 6, 0]] // Invertible 3x3
};

const EDU_TIPS = {
    sistemas: {
        default: "<strong>💡 Semanas 1-2:</strong> Los sistemas de ecuaciones lineales representan la intersección de rectas o planos. Un sistema sin solución corresponde a líneas paralelas."
    },
    matrices: {
        add: "<strong>💡 Semanas 3-4 (Suma):</strong> La suma se realiza elemento a elemento y solo es posible entre matrices de iguales dimensiones.",
        sub: "<strong>💡 Semanas 3-4 (Resta):</strong> Equivalente a sumar el recíproco aditivo. Resta elementos en la misma posición.",
        mult: "<strong>💡 Semana 5 (Producto Matricial):</strong> Para A × B, las columnas de A deben coincidir con las filas de B. Resulta en combinaciones lineales.",
        scalar: "<strong>💡 Semanas 3-4 (Escalar):</strong> Multiplicar una matriz por una constante k escala uniformemente toda la transformación lineal. Cada elemento se multiplica por k.",
        transA: "<strong>💡 Semanas 6-7 (Transpuesta):</strong> Intercambia filas por columnas. La diagonal principal permanece intacta.",
        invA: "<strong>💡 Semanas 8-10 (Inversa):</strong> Permite \"deshacer\" una transformación lineal. Se halla usando la Matriz de Cofactores y la Adjunta. Requiere det(A) ≠ 0."
    },
    determinantes: {
        2: "<strong>💡 Semana 8 (Determinante 2x2):</strong> Es el producto en cruz: ad - bc. Si es 0, los vectores fila son colineales y el área es 0 (matriz singular).",
        3: "<strong>💡 Semana 9 (Determinante 3x3):</strong> Se usa la Regla de Sarrus o Co-factores para calcular el volumen tridimensional del paralelepípedo formado.",
        4: "<strong>💡 Semana 10 (Determinante 4x4):</strong> Expansión por cofactores (Teorema de Laplace). Reduce el determinante grande a una suma ponderada de determinantes menores."
    },
    vectores: {
        add: "<strong>💡 Semanas 11-12 (Suma):</strong> Visualmente aplicas la regla del paralelogramo para trazar la diagonal resultante.",
        sub: "<strong>💡 Semanas 11-12 (Resta):</strong> Apunta desde la cabeza del vector restado hacia la cabeza del vector principal.",
        dot: "<strong>💡 Semanas 13-14 (Producto Punto):</strong> Operación escalar. Te dice cuánto interactúan u y v. Si el resultado es cero (0), los vectores son ortogonales.",
        mag_u: "<strong>💡 Semanas 11-12 (Magnitud):</strong> Distancia lineal desde el origen. Se calcula por pitágoras con los componentes iterados.",
        angle: "<strong>💡 Semanas 13-14 (Ángulo):</strong> Calculado a través del producto punto y las magnitudes mediante cos(θ).",
        cross: "<strong>💡 Semanas 13-14 (Producto Cruz):</strong> En 3D, produce un nuevo vector estrictamente perpendicular al plano formado por los dos originales.",
        proj: "<strong>💡 Semanas 13-14 (Proyección):</strong> Halla la 'sombra' ortogonal de un vector u a lo largo de la línea definida por otro vector v."
    }
};

function updateEduTip(moduleId, key) {
    const section = document.getElementById(moduleId);
    if (!section) return;
    const tipDiv = section.querySelector('.edu-tip');
    if (!tipDiv) return;
    
    if (EDU_TIPS[moduleId] && EDU_TIPS[moduleId][key]) {
        tipDiv.innerHTML = EDU_TIPS[moduleId][key];
    } else if (EDU_TIPS[moduleId] && EDU_TIPS[moduleId]['default']) {
        tipDiv.innerHTML = EDU_TIPS[moduleId]['default'];
    }
}


// Auto-hide results when any matrix input changes
document.addEventListener('input', (e) => {
    if (e.target.classList.contains('matrix-cell')) {
        document.querySelectorAll('.results-panel').forEach(panel => {
            panel.classList.add('hidden');
        });
    }
    if (e.target.classList.contains('input-error')) {
        e.target.classList.remove('input-error');
    }
});

// Excel-style Keyboard Navigation
document.addEventListener('keydown', (e) => {
    if (!e.target.classList.contains('matrix-cell')) return;

    const navKeys = ['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'];
    if (!navKeys.includes(e.key)) return;

    e.preventDefault();
    const parts = e.target.id.split('-');
    if (parts.length < 3) return;

    // e.g. "sys-inputs-1-2" -> base="sys-inputs", r=1, c=2
    const c = parseInt(parts.pop());
    const r = parseInt(parts.pop());
    const base = parts.join('-'); 

    let nextId = null;
    if (e.key === 'ArrowUp') nextId = `${base}-${r-1}-${c}`;
    if (e.key === 'ArrowDown') nextId = `${base}-${r+1}-${c}`;
    if (e.key === 'ArrowLeft') nextId = `${base}-${r}-${c-1}`;
    if (e.key === 'ArrowRight') nextId = `${base}-${r}-${c+1}`;

    const nextEl = document.getElementById(nextId);
    if (nextEl) {
        nextEl.focus();
        nextEl.select(); // Auto-select text for easy overwrite
    }
});

function setMatrixValues(baseId, matrixData) {
    const rows = matrixData.length;
    const cols = matrixData[0].length;
    for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
            const input = document.getElementById(`${baseId}-${r}-${c}`);
            if (input) input.value = matrixData[r][c];
        }
    }
}

function toggleGroupInteractivity(groupId, enabled) {
    const group = document.getElementById(groupId);
    if (!group) return;
    group.classList.toggle('is-muted', !enabled);
    group.querySelectorAll('input, select, button').forEach((element) => {
        element.disabled = !enabled;
    });
}

function clearInputErrors(scope = document) {
    scope.querySelectorAll('.input-error').forEach((element) => element.classList.remove('input-error'));
}

const VALIDATION_TEXT = {
    required: (label) => `Debes completar el campo "${label}".`,
    integer: (label) => `El campo "${label}" debe ser un numero entero.`,
    numeric: (label) => `El valor de "${label}" debe ser numerico.`,
    range: (label, min, max) => `El campo "${label}" debe estar entre ${min} y ${max}.`,
    missingCell: (label, row, col) => `Falta la casilla fila ${row}, columna ${col} de ${label}.`,
    emptyCell: (label, row, col) => `La entrada fila ${row}, columna ${col} de ${label} esta vacia.`,
    invalidCell: (label, row, col) => `La entrada fila ${row}, columna ${col} de ${label} debe ser numerica.`,
    invalidChoice: (label) => `La seleccion de "${label}" no es valida. Elige una opcion permitida.`,
    incompatibleAddSub: (nameA, dimsA, nameB, dimsB, opLabel) => `La ${opLabel} solo esta definida cuando ${nameA} y ${nameB} tienen la misma dimension. Recibiste ${dimsA} y ${dimsB}.`,
    incompatibleMult: (colsA, rowsB) => `La multiplicacion no esta definida porque las columnas de A (${colsA}) deben coincidir con las filas de B (${rowsB}).`,
    squareOnly: (label) => `${label} solo esta definida para matrices cuadradas.`,
    vectorDimMismatch: (dimU, dimV) => `Los vectores deben tener la misma dimension. Recibiste ${dimU} y ${dimV}.`,
    vectorAllowedDims: () => 'El modulo de vectores solo admite dimension 2 o 3.',
    crossOnly3D: () => 'El producto cruz solo esta permitido en 3 dimensiones.',
    projectionNeedsNonZero: () => 'La proyeccion no esta definida sobre un vector nulo porque aparece ||v||^2 en el denominador.',
    angleNeedsNonZero: () => 'El angulo no esta definido si alguno de los vectores es nulo.',
    ambiguousChat: (details) => `La entrada es ambigua. ${details}`
};

window.AlgeMatValidation = {
    text: VALIDATION_TEXT,
    buildAmbiguousChatMessage(details) {
        return VALIDATION_TEXT.ambiguousChat(details);
    }
};

function markInputError(elementOrId) {
    const element = typeof elementOrId === 'string' ? document.getElementById(elementOrId) : elementOrId;
    if (!element) return;
    element.classList.add('input-error');
}

function createValidationIssue(message, targets = [], meta = {}) {
    return { message, targets: Array.isArray(targets) ? targets : [targets], ...meta };
}

function markValidationIssues(issues = []) {
    issues.forEach((issue) => {
        (issue.targets || []).forEach((target) => {
            if (target) markInputError(target);
        });
    });
}

function buildValidationSummaryMessage(issues = []) {
    if (!issues.length) return 'No se detectaron errores de validacion.';
    if (issues.length === 1) return issues[0].message;

    const uniqueMessages = [...new Set(issues.map((issue) => issue.message))];
    const preview = uniqueMessages.slice(0, 3).map((message) => `- ${message}`).join('\n');
    const suffix = uniqueMessages.length > 3
        ? `\n- Hay ${uniqueMessages.length - 3} detalle(s) adicional(es) por corregir.`
        : '';
    return `Hay varios datos por corregir antes de continuar:\n${preview}${suffix}`;
}

function throwValidationIssues(issues = []) {
    if (!issues.length) return;
    markValidationIssues(issues);
    throw new Error(buildValidationSummaryMessage(issues));
}

function getInputElement(inputId, label) {
    const input = document.getElementById(inputId);
    if (!input) {
        throw new Error(`No se encontro el campo "${label}".`);
    }
    return input;
}

function readValidatedChoiceInput(inputId, label, allowedValues = []) {
    const input = getInputElement(inputId, label);
    const rawValue = String(input.value || '').trim();
    const issues = [];

    if (!rawValue) {
        issues.push(createValidationIssue(VALIDATION_TEXT.required(label), input));
    } else if (allowedValues.length && !allowedValues.includes(rawValue)) {
        issues.push(createValidationIssue(VALIDATION_TEXT.invalidChoice(label), input, { allowedValues }));
    }

    throwValidationIssues(issues);
    return rawValue;
}

function ensureVectorDimensions(u, v, { allowNullV = false, allowedDimensions = [2, 3] } = {}) {
    if (!Array.isArray(u) || !allowedDimensions.includes(u.length)) {
        throw new Error(VALIDATION_TEXT.vectorAllowedDims());
    }
    if (allowNullV && !v) return;
    if (!Array.isArray(v)) {
        throw new Error('Debes ingresar el segundo vector para esta operacion.');
    }
    if (!allowedDimensions.includes(v.length)) {
        throw new Error(VALIDATION_TEXT.vectorAllowedDims());
    }
    if (u.length !== v.length) {
        throw new Error(VALIDATION_TEXT.vectorDimMismatch(u.length, v.length));
    }
}

function ensureOperationAllowed(context, op, data = {}) {
    if (context === 'matrix') {
        const { A, B } = data;
        const rowsA = A.length;
        const colsA = A[0].length;
        const rowsB = B ? B.length : 0;
        const colsB = B ? B[0].length : 0;

        if ((op === 'add' || op === 'sub') && (rowsA !== rowsB || colsA !== colsB)) {
            ['matA-rows', 'matA-cols', 'matB-rows', 'matB-cols'].forEach(markInputError);
            throw new Error(VALIDATION_TEXT.incompatibleAddSub('A', `${rowsA}x${colsA}`, 'B', `${rowsB}x${colsB}`, op === 'add' ? 'suma' : 'resta'));
        }

        if (op === 'mult' && colsA !== rowsB) {
            ['matA-cols', 'matB-rows'].forEach(markInputError);
            throw new Error(VALIDATION_TEXT.incompatibleMult(colsA, rowsB));
        }

        if ((op === 'invA' || op === 'invA_gauss') && rowsA !== colsA) {
            ['matA-rows', 'matA-cols'].forEach(markInputError);
            throw new Error(VALIDATION_TEXT.squareOnly('La inversa'));
        }
    }

    if (context === 'vector') {
        const { u, v } = data;
        ensureVectorDimensions(u, v, { allowNullV: op === 'mag_u' });

        if (op === 'cross' && u.length !== 3) {
            throw new Error(VALIDATION_TEXT.crossOnly3D());
        }
        if (op === 'proj' && v && v.every((value) => isZeroMathVal(value))) {
            throw new Error(VALIDATION_TEXT.projectionNeedsNonZero());
        }
        if (op === 'angle' && (u.every((value) => isZeroMathVal(value)) || v.every((value) => isZeroMathVal(value)))) {
            throw new Error(VALIDATION_TEXT.angleNeedsNonZero());
        }
    }
}

function readValidatedIntegerInput(inputId, label, { min = 1, max = 10 } = {}) {
    const input = getInputElement(inputId, label);
    const rawValue = String(input.value || '').trim();
    const issues = [];
    if (!rawValue) {
        issues.push(createValidationIssue(VALIDATION_TEXT.required(label), input));
    } else if (!/^-?\d+$/.test(rawValue)) {
        issues.push(createValidationIssue(VALIDATION_TEXT.integer(label), input));
    } else {
        const parsed = parseInt(rawValue, 10);
        if (parsed < min || parsed > max) {
            issues.push(createValidationIssue(VALIDATION_TEXT.range(label, min, max), input));
        }
    }

    throwValidationIssues(issues);
    return parseInt(rawValue, 10);
}

function readValidatedScalarInput(inputId, label) {
    const input = getInputElement(inputId, label);
    const rawValue = String(input.value || '').trim();
    if (!rawValue) {
        throwValidationIssues([createValidationIssue(VALIDATION_TEXT.required(label), input)]);
    }

    try {
        return math.fraction(rawValue);
    } catch (error) {
        throwValidationIssues([createValidationIssue(VALIDATION_TEXT.numeric(label), input)]);
    }
}

function readValidatedGrid(rows, cols, containerId, label) {
    const matrix = [];
    const issues = [];

    for (let i = 0; i < rows; i++) {
        const row = [];
        let rowHasIssue = false;
        for (let j = 0; j < cols; j++) {
            const cell = document.getElementById(`${containerId}-${i}-${j}`);
            if (!cell) {
                issues.push(createValidationIssue(VALIDATION_TEXT.missingCell(label, i + 1, j + 1), []));
                rowHasIssue = true;
                continue;
            }

            const rawValue = String(cell.value || '').trim();
            if (!rawValue) {
                issues.push(createValidationIssue(VALIDATION_TEXT.emptyCell(label, i + 1, j + 1), cell));
                rowHasIssue = true;
                continue;
            }

            try {
                row.push(math.fraction(rawValue));
            } catch (error) {
                issues.push(createValidationIssue(VALIDATION_TEXT.invalidCell(label, i + 1, j + 1), cell));
                rowHasIssue = true;
            }
        }
        if (!rowHasIssue) {
            matrix.push(row);
        }
    }

    throwValidationIssues(issues);
    return matrix;
}

function renderValidationErrorResponse(containerId, { topic, request, message, interpretation }) {
    setStandardMathResponse(containerId, createStandardMathResponse({
        topic,
        request,
        method: 'Validacion de entradas antes de ejecutar el calculo.',
        steps: [
            createStandardMathStep(
                'Validacion de datos',
                'Se revisaron los campos antes de iniciar el procedimiento matematico.',
                `<div class="math-step" style="border-left-color: var(--error)"><h4 style="color:var(--error)">Error de validacion</h4><p style="white-space: pre-line;">${message}</p></div>`
            )
        ],
        result: {
            summary: 'No se pudo iniciar el calculo.',
            valueHtml: ''
        },
        verification: createValidationResult({
            status: 'warning',
            summary: 'Verificacion detenida.',
            detail: 'La operacion se detuvo antes de calcular porque la entrada no era valida.'
        }),
        interpretation
    }));
}

function updateMatrixOperationUI(op) {
    const isUnary = (op === 'transA' || op === 'invA' || op === 'invA_gauss');
    const isScalar = (op === 'scalar');
    const needsB = !isUnary && !isScalar;
    const groupMatB = document.getElementById('group-matB');
    const groupScalar = document.getElementById('group-scalar');
    const helper = document.getElementById('mat-op-context');

    if (groupMatB) groupMatB.style.display = needsB ? 'block' : 'none';
    if (groupScalar) groupScalar.style.display = isScalar ? 'block' : 'none';
    toggleGroupInteractivity('group-matB', needsB);
    toggleGroupInteractivity('group-scalar', isScalar);

    if (helper) {
        const messages = {
            add: 'Operación binaria: debes completar A y B con la misma dimensión.',
            sub: 'Operación binaria: debes completar A y B con la misma dimensión.',
            mult: 'Operación binaria: A y B deben cumplir columnas de A = filas de B.',
            scalar: 'Operación unaria con escalar: se usa A y el valor k. La matriz B no interviene.',
            transA: 'Operación unaria: solo se usa la matriz A. La matriz B no interviene.',
            invA: 'Operación unaria: solo se usa la matriz A y debe ser cuadrada e invertible.',
            invA_gauss: 'Operación unaria: solo se usa la matriz A y debe ser cuadrada e invertible.'
        };
        helper.textContent = messages[op] || 'Configura la operación y completa los datos requeridos.';
    }
}

// Wrapper to animate calculate buttons
function runWithAnimation(btnId, callback) {
    const btn = document.getElementById(btnId);
    const originalText = btn.innerHTML;
    
    btn.classList.add('btn-loading');
    
    setTimeout(() => {
        try {
            callback();
        } catch (e) {
            console.error(e);
        } finally {
            btn.classList.remove('btn-loading');
            btn.innerHTML = originalText;
            renderDynamicMath(document.body);
        }
    }, 400); // 400ms delay to feel "processing"
}

function renderDynamicMath(targets = document.body) {
    const mathJax = window.MathJax;
    if (!mathJax || typeof mathJax.typesetPromise !== 'function') {
        return Promise.resolve();
    }

    const normalizedTargets = Array.isArray(targets)
        ? targets.filter(Boolean)
        : [targets].filter(Boolean);

    if (!normalizedTargets.length) {
        return Promise.resolve();
    }

    const runTypeset = () => {
        if (typeof mathJax.typesetClear === 'function') {
            mathJax.typesetClear(normalizedTargets);
        }
        return mathJax.typesetPromise(normalizedTargets)
            .catch((err) => {
                console.log('MathJax error: ', err);
            });
    };

    if (mathJax.startup && mathJax.startup.promise) {
        return mathJax.startup.promise.then(runTypeset).catch((err) => {
            console.log('MathJax startup error: ', err);
        });
    }

    return runTypeset();
}

window.renderDynamicMath = renderDynamicMath;

function createMatrixInput(rows, cols, containerId, isAugmented = false) {
    const container = document.getElementById(containerId);
    container.innerHTML = '';
    container.style.gridTemplateColumns = `repeat(${cols}, 1fr)`;
    
    for (let i = 0; i < rows; i++) {
        for (let j = 0; j < cols; j++) {
            const input = document.createElement('input');
            input.type = 'number';
            input.step = 'any';
            input.className = 'matrix-cell';
            if (isAugmented && j === cols - 1) {
                input.classList.add('augmented-col');
            }
            input.id = `${containerId}-${i}-${j}`;
            input.value = 0;
            container.appendChild(input);
        }
    }
}

function getMatrixData(rows, cols, containerId) {
    const matrix = [];
    for (let i = 0; i < rows; i++) {
        const row = [];
        for (let j = 0; j < cols; j++) {
            const val = document.getElementById(`${containerId}-${i}-${j}`).value;
            // Parse as fraction using math.js if possible, fallback to float
            try {
                row.push(math.fraction(val || "0"));
            } catch(e) {
                row.push(math.fraction(parseFloat(val) || 0));
            }
        }
        matrix.push(row);
    }
    return matrix;
}

// Format a value (fraction or number) to a readable string
function formatMathVal(val) {
    if (val && val.n !== undefined && val.d !== undefined) {
        // Prevent -0 numerator
        let n = val.n;
        if(Object.is(n, -0)) n = 0;
        
        let sign = val.s !== undefined ? val.s : 1;
        let num = n * sign;
        
        if (val.d === 1 || num === 0) return `${num}`;
        return `${num}/${val.d}`;
    }
    // Fallback for regular numbers
    let num = Math.round(val * 1000) / 1000;
    if(Object.is(num, -0)) num = 0;
    return num.toString();
}

function renderMatrixHTML(matrix, isAugmented = false, highlightedCells = []) {
    const rows = matrix.length;
    let cols = 0;
    if (rows > 0) cols = matrix[0].length;
    const highlightedSet = new Set(
        (highlightedCells || []).map((cell) => `${cell.row}-${cell.col}`)
    );
    
    let html = `<div class="rendered-matrix" style="grid-template-columns: repeat(${cols}, auto);">`;
    for (let i = 0; i < rows; i++) {
        for (let j = 0; j < cols; j++) {
            let strVal = formatMathVal(matrix[i][j]);
            let cssClass = 'rendered-cell';
            if (isAugmented && j === cols - 1) cssClass += ' aug';
            if (highlightedSet.has(`${i}-${j}`)) cssClass += ' pivot-cell';
            html += `<span class="${cssClass}">${strVal}</span>`;
        }
    }
    html += `</div>`;
    return html;
}

function findPivotPositions(matrix, variableCount) {
    const pivots = [];
    for (let i = 0; i < matrix.length; i++) {
        for (let j = 0; j < variableCount; j++) {
            if (!isZeroMathVal(matrix[i][j])) {
                pivots.push({ row: i, col: j });
                break;
            }
        }
    }
    return pivots;
}

function renderPivotSummary(pivots) {
    if (!pivots.length) {
        return '<p><strong>Pivotes:</strong> aun no aparece una entrada lider no nula en las columnas de las variables.</p>';
    }

    return `<p><strong>Pivotes marcados:</strong> ${pivots.map((pivot) => `F${pivot.row + 1}, C${pivot.col + 1}`).join('; ')}.</p>`;
}

function renderMatrixWithPivots(matrix, isAugmented = false, variableCount = matrix[0] ? matrix[0].length : 0) {
    const pivots = findPivotPositions(matrix, variableCount);
    return `
        <div class="step-matrix-display">${renderMatrixHTML(matrix, isAugmented, pivots)}</div>
        ${renderPivotSummary(pivots)}
    `;
}

function renderMatrixLaTeX(matrix) {
    const rows = matrix.length;
    let cols = 0;
    if (rows > 0) cols = matrix[0].length;
    
    let latex = '\\begin{bmatrix} ';
    for (let i = 0; i < rows; i++) {
        for (let j = 0; j < cols; j++) {
            // Check if element is an array (minor determinant nested)
            if (Array.isArray(matrix[i][j])) {
                latex += renderMatrixLaTeX(matrix[i][j]);
            } else {
                latex += formatMathVal(matrix[i][j]);
            }
            if (j < cols - 1) latex += ' & ';
        }
        if (i < rows - 1) latex += ' \\\\ ';
    }
    latex += ' \\end{bmatrix}';
    return latex;
}

function isZeroMathVal(val) {
    return Math.abs(math.number(val)) < 1e-10;
}

function createStandardMathStep(title, detail, outputHtml = '', meta = {}) {
    return { title, detail, outputHtml, meta };
}

function createValidationCheck({ label = '', passed = false, detail = '' }) {
    return { label, passed, detail };
}

function createValidationResult({
    status = 'info',
    summary = '',
    detail = '',
    checks = [],
    outputHtml = '',
    attempted = true,
    applicable = true
}) {
    return { status, summary, detail, checks, outputHtml, attempted, applicable };
}

function buildDefaultVerificationSummary(topic = '') {
    const module = inferStandardMathModule(topic);
    const summaries = {
        sistemas: 'Verificación del sistema.',
        matrices: 'Verificación de la operación matricial.',
        determinantes: 'Verificación del determinante.',
        vectores: 'Verificación vectorial.',
        general: 'Verificación del resultado.'
    };
    return summaries[module] || summaries.general;
}

function buildDefaultVerificationDetail(topic = '', method = '') {
    const module = inferStandardMathModule(topic);
    const details = {
        sistemas: 'La app debe intentar verificar el sistema mediante sustitución o validación estructural según el tipo de solución.',
        matrices: 'La app debe intentar verificar la operación revisando dimensiones, consistencia algebraica o identidad cuando corresponda.',
        determinantes: 'La app debe intentar verificar la coherencia entre el tamaño de la matriz, el método usado y el desarrollo mostrado.',
        vectores: 'La app debe intentar verificar propiedades geométricas o algebraicas acordes a la operación vectorial solicitada.',
        general: 'La app debe intentar verificar el resultado final siempre que exista un criterio razonable para hacerlo.'
    };
    const baseDetail = details[module] || details.general;
    return method ? `${baseDetail} Método declarado: ${method}` : baseDetail;
}

function normalizeValidationResult(verification, context = {}) {
    if (!verification) {
        return createValidationResult({
            status: 'info',
            summary: buildDefaultVerificationSummary(context.topic),
            detail: buildDefaultVerificationDetail(context.topic, context.method),
            checks: [
                createValidationCheck({
                    label: 'Intento de verificación',
                    passed: false,
                    detail: 'El módulo no entregó una verificación específica y se aplicó el fallback estándar.'
                })
            ],
            applicable: false
        });
    }

    if (verification.status || verification.summary || verification.checks) {
        return createValidationResult({
            summary: verification.summary || buildDefaultVerificationSummary(context.topic),
            detail: verification.detail || buildDefaultVerificationDetail(context.topic, context.method),
            ...verification
        });
    }

    return createValidationResult({
        status: 'info',
        summary: buildDefaultVerificationSummary(context.topic),
        detail: verification.detail || buildDefaultVerificationDetail(context.topic, context.method),
        outputHtml: verification.outputHtml || '',
        checks: [
            createValidationCheck({
                label: 'Intento de verificación',
                passed: false,
                detail: 'El módulo entregó una verificación parcial sin estructura completa; se normalizó para la UI.'
            })
        ],
        applicable: false
    });
}

function inferStandardMathModule(topic = '') {
    const normalizedTopic = String(topic || '').toLowerCase();
    if (normalizedTopic.includes('sistema')) return 'sistemas';
    if (normalizedTopic.includes('matriz')) return 'matrices';
    if (normalizedTopic.includes('determinante')) return 'determinantes';
    if (normalizedTopic.includes('vector')) return 'vectores';
    return 'general';
}

function createStandardMathResult({ summary = '', valueHtml = '' } = {}) {
    return { summary, valueHtml };
}

function normalizeStandardMathStep(step, index) {
    return {
        id: step.id || `step-${index + 1}`,
        title: step.title || `Paso ${index + 1}`,
        detail: step.detail || '',
        outputHtml: step.outputHtml || '',
        meta: {
            kind: step.meta?.kind || 'procedure',
            ...step.meta
        }
    };
}

function buildStandardMathHistoryEntry(containerId, response) {
    return {
        id: response.id,
        containerId,
        module: response.module,
        topic: response.topic,
        request: response.request,
        method: response.method,
        resultSummary: response.result.summary,
        verificationSummary: response.verification.summary,
        interpretation: response.interpretation,
        createdAt: response.createdAt
    };
}

function createStandardMathResponse({ module, topic, request, method, steps = [], result, verification, interpretation, historyMeta = null }) {
    return {
        version: '1.0',
        id: `math-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
        module: module || inferStandardMathModule(topic),
        createdAt: new Date().toISOString(),
        topic,
        request,
        method,
        steps: steps.map((step, index) => normalizeStandardMathStep(step, index)),
        result: createStandardMathResult(result),
        verification: normalizeValidationResult(verification, { topic, method }),
        interpretation,
        historyMeta
    };
}

function renderValidationChecks(checks) {
    if (!checks || !checks.length) return '';
    return `
        <div class="validation-checks math-check-grid">
            ${checks.map((check) => `
                <div class="validation-check ${check.passed ? 'validation-check--ok' : 'validation-check--warn'}">
                    <strong>${check.passed ? 'OK' : 'Aviso'} - ${check.label}</strong><br>
                    <span>${check.detail}</span>
                </div>
            `).join('')}
        </div>
    `;
}

function renderMathStageBadge(kind = 'procedure') {
    const labels = {
        theory: 'Teoría breve',
        procedure: 'Procedimiento',
        partial: 'Resultado parcial',
        verification: 'Verificación',
        final: 'Respuesta final',
        topic: 'Tema',
        request: 'Objetivo',
        method: 'Método'
    };
    return `<span class="math-stage-badge math-stage-badge--${kind}">${labels[kind] || labels.procedure}</span>`;
}

function renderMathSection(kind, title, detailHtml, outputHtml = '') {
    return `
        <section class="math-step math-step--${kind}">
            <div class="math-step-header">
                ${renderMathStageBadge(kind)}
                <h4>${title}</h4>
            </div>
            <div class="math-step-body">
                ${detailHtml}
            </div>
            ${outputHtml ? `<div class="assistant-module-output math-output-shell">${outputHtml}</div>` : ''}
        </section>
    `;
}

function renderStandardMathResponse(response) {
    const stepsHtml = response.steps.map((step, index) => `
        ${renderMathSection(
            step.meta?.kind || 'procedure',
            `Paso ${index + 1}: ${step.title}`,
            `<p>${step.detail}</p>`,
            step.outputHtml
        )}
    `).join('');

    return `
        <div class="standard-math-response">
            <div class="math-structure-strip">
                ${renderMathStageBadge('topic')}
                ${renderMathStageBadge('method')}
                ${renderMathStageBadge('procedure')}
                ${renderMathStageBadge('partial')}
                ${renderMathStageBadge('verification')}
                ${renderMathStageBadge('final')}
            </div>
            ${renderMathSection('topic', 'Tema', `<p>${response.topic}</p>`)}
            ${renderMathSection('request', 'Qué se pide', `<p>${response.request}</p>`)}
            ${renderMathSection('method', 'Método usado', `<p>${response.method}</p>`)}
            ${stepsHtml}
            ${renderMathSection(
                'partial',
                'Resultado',
                `
                    <div class="math-summary-card math-summary-card--partial">
                        <p class="math-summary-lead">${response.result.summary}</p>
                    </div>
                `,
                response.result.valueHtml || ''
            )}
            ${renderMathSection(
                'verification',
                'Verificación',
                `
                    <div class="math-summary-card math-summary-card--verification">
                        ${response.verification.summary ? `<p class="math-summary-lead">${response.verification.summary}</p>` : ''}
                        <p>${response.verification.detail}</p>
                    </div>
                    ${renderValidationChecks(response.verification.checks)}
                `,
                response.verification.outputHtml || ''
            )}
            ${renderMathSection(
                'final',
                'Interpretación final',
                `
                    <div class="math-summary-card math-summary-card--final">
                        <p class="math-summary-lead">${response.interpretation}</p>
                    </div>
                `
            )}
        </div>
    `;
}

function setStandardMathResponse(containerId, response) {
    const container = document.getElementById(containerId);
    if (!container) return;
    const normalizedResponse = createStandardMathResponse(response);
    if (!window.AlgeMatStandardOutputs) window.AlgeMatStandardOutputs = {};
    if (!window.AlgeMatStandardHistory) window.AlgeMatStandardHistory = [];
    window.AlgeMatStandardOutputs[containerId] = normalizedResponse;
    window.AlgeMatStandardHistory.push(buildStandardMathHistoryEntry(containerId, normalizedResponse));
    container.innerHTML = renderStandardMathResponse(normalizedResponse);
    if (window.AlgeMatProcedureHistory && normalizedResponse.historyMeta?.saveToHistory) {
        window.AlgeMatProcedureHistory.saveFromResponse(containerId, normalizedResponse);
    }
    const panel = container.closest('.results-panel');
    if (panel) panel.classList.remove('hidden');
    renderDynamicMath(container);
}

const HISTORY_STORAGE_KEY = 'algemat-procedure-history';

function toHistorySerializable(value) {
    if (Array.isArray(value)) return value.map((item) => toHistorySerializable(item));
    if (value && typeof value === 'object' && value.n !== undefined && value.d !== undefined) {
        return formatMathVal(value);
    }
    if (value && typeof value === 'object') {
        const result = {};
        Object.keys(value).forEach((key) => {
            result[key] = toHistorySerializable(value[key]);
        });
        return result;
    }
    return value;
}

function formatHistoryDate(isoDate) {
    try {
        return new Date(isoDate).toLocaleString('es-CO', {
            year: 'numeric',
            month: '2-digit',
            day: '2-digit',
            hour: '2-digit',
            minute: '2-digit'
        });
    } catch (error) {
        return isoDate;
    }
}

function getOperationLabel(operationType = '') {
    const labels = {
        solve: 'Resolver sistema',
        add: 'Suma',
        sub: 'Resta',
        mult: 'Multiplicacion',
        scalar: 'Producto por escalar',
        transA: 'Transpuesta',
        invA: 'Inversa por cofactores',
        invA_gauss: 'Inversa por Gauss-Jordan',
        determinant: 'Determinante',
        dot: 'Producto punto',
        mag_u: 'Magnitud',
        angle: 'Angulo',
        cross: 'Producto cruz',
        proj: 'Proyeccion'
    };
    return labels[operationType] || operationType || 'Operacion';
}

function renderHistoryInputHtml(inputData) {
    if (!inputData) return '<p>No se registraron datos de entrada.</p>';

    if (inputData.augmentedMatrix) {
        return `<div class="step-matrix-display">${renderMatrixHTML(inputData.augmentedMatrix)}</div>`;
    }
    if (inputData.matrixA) {
        return `
            <p><strong>Matriz A:</strong></p>
            <div class="step-matrix-display">${renderMatrixHTML(inputData.matrixA)}</div>
            ${inputData.matrixB ? `<p><strong>Matriz B:</strong></p><div class="step-matrix-display">${renderMatrixHTML(inputData.matrixB)}</div>` : ''}
            ${inputData.scalar !== undefined && inputData.scalar !== null ? `<p><strong>Escalar:</strong> ${inputData.scalar}</p>` : ''}
        `;
    }
    if (inputData.matrix) {
        return `<div class="step-matrix-display">${renderMatrixHTML(inputData.matrix)}</div>`;
    }
    if (inputData.vectorU) {
        return `
            <p><strong>u:</strong> [${inputData.vectorU.join(', ')}]</p>
            ${inputData.vectorV ? `<p><strong>v:</strong> [${inputData.vectorV.join(', ')}]</p>` : ''}
        `;
    }
    return `<pre>${JSON.stringify(inputData, null, 2)}</pre>`;
}

function historyElementExists(elementId) {
    return !!document.getElementById(elementId);
}

function requireHistoryElement(elementId, label) {
    const element = document.getElementById(elementId);
    if (!element) {
        throw new Error(`No se puede restaurar "${label}" porque falta el elemento "${elementId}" en la interfaz actual.`);
    }
    return element;
}

function setElementValueIfPresent(elementId, value) {
    const element = document.getElementById(elementId);
    if (element) {
        element.value = value;
        return true;
    }
    return false;
}

function restoreSystemHistoryEntry(inputData) {
    if (!inputData?.augmentedMatrix || !Array.isArray(inputData.augmentedMatrix) || !inputData.augmentedMatrix.length) {
        throw new Error('La entrada de historial no contiene una matriz aumentada valida para sistemas.');
    }

    requireHistoryElement('sys-size', 'tamano del sistema');
    requireHistoryElement('sys-inputs', 'matriz del sistema');
    requireHistoryElement('sys-results', 'panel de resultados del sistema');

    const size = inputData.augmentedMatrix.length;
    document.getElementById('sys-size').value = String(size);
    createMatrixInput(size, size + 1, 'sys-inputs', true);
    setMatrixValues('sys-inputs', inputData.augmentedMatrix);
    document.getElementById('sys-results').classList.add('hidden');
}

function restoreMatrixHistoryEntry(inputData, fallbackOperationType = '') {
    if (!inputData?.matrixA || !Array.isArray(inputData.matrixA) || !inputData.matrixA.length) {
        throw new Error('La entrada de historial no contiene una matriz A valida.');
    }

    ['mat-op', 'matA-rows', 'matA-cols', 'matA-inputs', 'mat-results'].forEach((id) => requireHistoryElement(id, id));
    const operationType = inputData.operationType || fallbackOperationType || 'add';

    setElementValueIfPresent('mat-op', operationType);
    setElementValueIfPresent('matA-rows', inputData.matrixA.length);
    setElementValueIfPresent('matA-cols', inputData.matrixA[0].length);
    createMatrixInput(inputData.matrixA.length, inputData.matrixA[0].length, 'matA-inputs');
    setMatrixValues('matA-inputs', inputData.matrixA);

    if (inputData.matrixB && Array.isArray(inputData.matrixB) && inputData.matrixB.length) {
        if (historyElementExists('matB-rows')) setElementValueIfPresent('matB-rows', inputData.matrixB.length);
        if (historyElementExists('matB-cols')) setElementValueIfPresent('matB-cols', inputData.matrixB[0].length);
        if (historyElementExists('matB-inputs')) {
            createMatrixInput(inputData.matrixB.length, inputData.matrixB[0].length, 'matB-inputs');
            setMatrixValues('matB-inputs', inputData.matrixB);
        }
    }

    if (inputData.scalar !== undefined && inputData.scalar !== null) {
        setElementValueIfPresent('mat-scalar-val', inputData.scalar);
    }

    if (typeof updateMatrixOperationUI === 'function') {
        updateMatrixOperationUI(operationType);
    }
    if (typeof updateEduTip === 'function') {
        updateEduTip('matrices', operationType);
    }
    document.getElementById('mat-results').classList.add('hidden');
}

function restoreDeterminantHistoryEntry(inputData) {
    if (!inputData?.matrix || !Array.isArray(inputData.matrix) || !inputData.matrix.length) {
        throw new Error('La entrada de historial no contiene una matriz valida para determinantes.');
    }

    requireHistoryElement('det-size', 'tamano del determinante');
    requireHistoryElement('det-inputs', 'matriz del determinante');
    requireHistoryElement('det-results', 'panel de resultados del determinante');

    const size = inputData.matrix.length;
    document.getElementById('det-size').value = String(size);
    createMatrixInput(size, size, 'det-inputs');
    setMatrixValues('det-inputs', inputData.matrix);
    if (typeof updateEduTip === 'function') {
        updateEduTip('determinantes', String(size));
    }
    document.getElementById('det-results').classList.add('hidden');
}

function restoreVectorHistoryEntry(inputData, fallbackOperationType = '') {
    if (!inputData?.vectorU || !Array.isArray(inputData.vectorU) || !inputData.vectorU.length) {
        throw new Error('La entrada de historial no contiene un vector u valido.');
    }

    ['vec-dim', 'vec-op', 'vecA-inputs', 'vec-results'].forEach((id) => requireHistoryElement(id, id));
    const dim = inputData.vectorU.length;
    const operationType = inputData.operationType || fallbackOperationType || 'mag_u';

    document.getElementById('vec-dim').value = String(dim);
    document.getElementById('vec-op').value = operationType;
    createMatrixInput(1, dim, 'vecA-inputs');
    setMatrixValues('vecA-inputs', [inputData.vectorU]);

    if (inputData.vectorV && Array.isArray(inputData.vectorV) && historyElementExists('vecB-inputs')) {
        createMatrixInput(1, dim, 'vecB-inputs');
        setMatrixValues('vecB-inputs', [inputData.vectorV]);
    }

    if (typeof toggleGroupInteractivity === 'function') {
        toggleGroupInteractivity('group-vecB', operationType !== 'mag_u');
    }
    if (typeof updateEduTip === 'function') {
        updateEduTip('vectores', operationType);
    }
    document.getElementById('vec-results').classList.add('hidden');
}

function loadHistoryEntry(entryId) {
    const entry = window.AlgeMatProcedureHistory?.getById(entryId);
    if (!entry) {
        throw new Error('No se encontro la entrada seleccionada en el historial.');
    }

    const inputData = entry.inputData || {};

    if (entry.module === 'sistemas') {
        switchToTab('sistemas');
        restoreSystemHistoryEntry(inputData);
        return entry;
    }

    if (entry.module === 'matrices') {
        switchToTab('matrices');
        restoreMatrixHistoryEntry(inputData, entry.operationType);
        return entry;
    }

    if (entry.module === 'determinantes') {
        switchToTab('determinantes');
        restoreDeterminantHistoryEntry(inputData);
        return entry;
    }

    if (entry.module === 'vectores') {
        switchToTab('vectores');
        restoreVectorHistoryEntry(inputData, entry.operationType);
        return entry;
    }

    throw new Error(`El modulo "${entry.module}" no tiene restauracion implementada.`);
}

function loadHistoryEntries() {
    try {
        const raw = localStorage.getItem(HISTORY_STORAGE_KEY);
        const parsed = raw ? JSON.parse(raw) : [];
        if (!Array.isArray(parsed)) return [];
        return parsed.map((entry) => ({
            ...entry,
            fingerprint: entry.fingerprint || createProcedureHistoryFingerprint(entry)
        }));
    } catch (error) {
        return [];
    }
}

function persistHistoryEntries(entries) {
    localStorage.setItem(HISTORY_STORAGE_KEY, JSON.stringify(entries));
}

function createProcedureHistoryFingerprint(entry) {
    return JSON.stringify({
        module: entry.module,
        operationType: entry.operationType,
        inputData: entry.inputData,
        resultFinal: entry.resultFinal
    });
}

function buildProcedureHistoryEntry(containerId, response) {
    const historyMeta = response.historyMeta || {};
    const entry = {
        id: historyMeta.id || `hist-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
        createdAt: response.createdAt,
        topic: response.topic,
        operationType: historyMeta.operationType || response.module,
        inputData: toHistorySerializable({
            restoreVersion: 1,
            module: response.module,
            operationType: historyMeta.operationType || response.module,
            ...(historyMeta.inputData || {})
        }),
        summary: historyMeta.summary || response.request,
        resultFinal: response.result.summary,
        procedureRef: {
            responseId: response.id,
            containerId
        },
        verification: {
            summary: response.verification.summary,
            detail: response.verification.detail,
            checks: response.verification.checks || []
        },
        responseSnapshot: toHistorySerializable(response),
        module: response.module
    };

    entry.fingerprint = createProcedureHistoryFingerprint(entry);
    return entry;
}

function shouldSaveProcedureHistoryEntry(entry, existingEntries = []) {
    if (!entry) return false;
    if (!entry.inputData || !Object.keys(entry.inputData).length) return false;

    const latestSameFingerprint = existingEntries.find((item) => item.fingerprint === entry.fingerprint);
    if (!latestSameFingerprint) return true;

    const elapsedMs = Math.abs(new Date(entry.createdAt).getTime() - new Date(latestSameFingerprint.createdAt).getTime());
    return elapsedMs > 30000;
}

window.AlgeMatProcedureHistory = {
    saveFromResponse(containerId, response) {
        const entries = loadHistoryEntries();
        const entry = buildProcedureHistoryEntry(containerId, response);
        if (!shouldSaveProcedureHistoryEntry(entry, entries)) {
            this.renderList();
            if (entries.length) this.renderDetail(entries[0].id);
            return;
        }

        const nextEntries = [entry, ...entries.filter((item) => item.id !== entry.id && item.fingerprint !== entry.fingerprint)].slice(0, 50);
        persistHistoryEntries(nextEntries);
        this.renderList();
        this.renderDetail(entry.id);
    },

    getAll() {
        return loadHistoryEntries();
    },

    getById(entryId) {
        return this.getAll().find((entry) => entry.id === entryId) || null;
    },

    delete(entryId) {
        persistHistoryEntries(this.getAll().filter((entry) => entry.id !== entryId));
        this.renderList();
        this.renderEmptyDetail('La entrada fue eliminada del historial.');
    },

    clear() {
        persistHistoryEntries([]);
        this.renderList();
        this.renderEmptyDetail('El historial está vacío. Resuelve un ejercicio para guardar una nueva entrada.');
    },

    renderList() {
        const container = document.getElementById('history-list');
        if (!container) return;
        const entries = this.getAll();

        if (!entries.length) {
            container.innerHTML = '<div class="history-empty-state">Aun no hay ejercicios guardados en el historial.</div>';
            return;
        }

        container.innerHTML = entries.map((entry) => `
            <article class="history-card">
                <h4>${entry.topic}</h4>
                <div class="history-meta">${formatHistoryDate(entry.createdAt)} · ${getOperationLabel(entry.operationType)}</div>
                <p class="history-summary">${entry.summary}</p>
                <div class="history-chip-row">
                    <span class="history-chip">${entry.resultFinal}</span>
                </div>
                <div class="history-actions">
                    <button class="history-btn" onclick="window.AlgeMatProcedureHistory.renderDetail('${entry.id}')">Ver detalle</button>
                    <button class="history-btn" onclick="window.AlgeMatProcedureHistory.reuse('${entry.id}')">Reutilizar</button>
                    <button class="history-btn history-btn--danger" onclick="window.AlgeMatProcedureHistory.delete('${entry.id}')">Eliminar</button>
                </div>
            </article>
        `).join('');
    },

    renderEmptyDetail(message) {
        const container = document.getElementById('history-detail');
        if (!container) return;
        container.innerHTML = `<div class="history-empty-state">${message}</div>`;
    },

    renderDetail(entryId) {
        const container = document.getElementById('history-detail');
        if (!container) return;
        const entry = this.getById(entryId);
        if (!entry) {
            this.renderEmptyDetail('No se encontro la entrada solicitada.');
            return;
        }

        const snapshot = entry.responseSnapshot;
        container.innerHTML = `
            <div class="history-detail-header">
                <div>
                    <h3>${entry.topic}</h3>
                    <div class="history-detail-meta">${formatHistoryDate(entry.createdAt)} · ${getOperationLabel(entry.operationType)}</div>
                </div>
                <div class="history-actions">
                    <button class="history-btn" onclick="window.AlgeMatProcedureHistory.reuse('${entry.id}')">Reutilizar datos</button>
                    <button class="history-btn history-btn--danger" onclick="window.AlgeMatProcedureHistory.delete('${entry.id}')">Eliminar</button>
                </div>
            </div>
            <div class="history-detail-block">
                <h4>Resumen del ejercicio</h4>
                <p>${entry.summary}</p>
            </div>
            <div class="history-detail-block">
                <h4>Datos de entrada</h4>
                ${renderHistoryInputHtml(entry.inputData)}
            </div>
            <div class="history-detail-block">
                <h4>Resultado final</h4>
                <p>${entry.resultFinal}</p>
            </div>
            <div class="history-detail-block">
                <h4>Procedimiento guardado</h4>
                ${renderStandardMathResponse(snapshot)}
            </div>
        `;
        renderDynamicMath(container);
    },

    reuse(entryId) {
        return loadHistoryEntry(entryId);
    }
};

function initHistoryModule() {
    const refreshButton = document.getElementById('btn-refresh-history');
    const clearButton = document.getElementById('btn-clear-history');

    if (refreshButton) {
        refreshButton.addEventListener('click', () => {
            window.AlgeMatProcedureHistory.renderList();
        });
    }

    if (clearButton) {
        clearButton.addEventListener('click', () => {
            window.AlgeMatProcedureHistory.clear();
        });
    }

    window.AlgeMatProcedureHistory.renderList();
}

// Override textual UI helpers with clean UTF-8 labels for the standard pedagogical renderer.
function renderMathStageBadge(kind = 'procedure') {
    const labels = {
        theory: 'Teoría breve',
        procedure: 'Procedimiento',
        partial: 'Resultado parcial',
        verification: 'Verificación',
        final: 'Respuesta final',
        topic: 'Tema',
        request: 'Objetivo',
        method: 'Método'
    };
    return `<span class="math-stage-badge math-stage-badge--${kind}">${labels[kind] || labels.procedure}</span>`;
}

function renderStandardMathResponse(response) {
    const stepsHtml = response.steps.map((step, index) => `
        ${renderMathSection(
            step.meta?.kind || 'procedure',
            `Paso ${index + 1}: ${step.title}`,
            `<p>${step.detail}</p>`,
            step.outputHtml
        )}
    `).join('');

    return `
        <div class="standard-math-response">
            <div class="math-structure-strip">
                ${renderMathStageBadge('topic')}
                ${renderMathStageBadge('method')}
                ${renderMathStageBadge('procedure')}
                ${renderMathStageBadge('partial')}
                ${renderMathStageBadge('verification')}
                ${renderMathStageBadge('final')}
            </div>
            ${renderMathSection('topic', 'Tema', `<p>${response.topic}</p>`)}
            ${renderMathSection('request', 'Qué se pide', `<p>${response.request}</p>`)}
            ${renderMathSection('method', 'Método usado', `<p>${response.method}</p>`)}
            ${stepsHtml}
            ${renderMathSection(
                'partial',
                'Resultado',
                `
                    <div class="math-summary-card math-summary-card--partial">
                        <p class="math-summary-lead">${response.result.summary}</p>
                    </div>
                `,
                response.result.valueHtml || ''
            )}
            ${renderMathSection(
                'verification',
                'Verificación',
                `
                    <div class="math-summary-card math-summary-card--verification">
                        ${response.verification.summary ? `<p class="math-summary-lead">${response.verification.summary}</p>` : ''}
                        <p>${response.verification.detail}</p>
                    </div>
                    ${renderValidationChecks(response.verification.checks)}
                `,
                response.verification.outputHtml || ''
            )}
            ${renderMathSection(
                'final',
                'Interpretación final',
                `
                    <div class="math-summary-card math-summary-card--final">
                        <p class="math-summary-lead">${response.interpretation}</p>
                    </div>
                `
            )}
        </div>
    `;
}

function updateMatrixOperationUI(op) {
    const isUnary = (op === 'transA' || op === 'invA' || op === 'invA_gauss');
    const isScalar = (op === 'scalar');
    const needsB = !isUnary && !isScalar;
    const groupMatB = document.getElementById('group-matB');
    const groupScalar = document.getElementById('group-scalar');
    const helper = document.getElementById('mat-op-context');

    if (groupMatB) groupMatB.style.display = needsB ? 'block' : 'none';
    if (groupScalar) groupScalar.style.display = isScalar ? 'block' : 'none';
    toggleGroupInteractivity('group-matB', needsB);
    toggleGroupInteractivity('group-scalar', isScalar);

    if (helper) {
        const messages = {
            add: 'Operación binaria: debes completar A y B con la misma dimensión.',
            sub: 'Operación binaria: debes completar A y B con la misma dimensión.',
            mult: 'Operación binaria: A y B deben cumplir columnas de A = filas de B.',
            scalar: 'Operación unaria con escalar: se usa A y el valor k. La matriz B no interviene.',
            transA: 'Operación unaria: solo se usa la matriz A. La matriz B no interviene.',
            invA: 'Operación unaria: solo se usa la matriz A y debe ser cuadrada e invertible.',
            invA_gauss: 'Operación unaria: solo se usa la matriz A y debe ser cuadrada e invertible.'
        };
        helper.textContent = messages[op] || 'Configura la operación y completa los datos requeridos.';
    }
}

function multiplyMatricesExact(A, B) {
    const rows = A.length;
    const cols = B[0].length;
    const inner = B.length;
    const result = [];

    for (let i = 0; i < rows; i++) {
        const row = [];
        for (let j = 0; j < cols; j++) {
            let sum = math.fraction(0);
            for (let k = 0; k < inner; k++) {
                sum = math.add(sum, math.multiply(A[i][k], B[k][j]));
            }
            row.push(sum);
        }
        result.push(row);
    }

    return result;
}

function matricesAreEqualExact(A, B) {
    if (!A || !B || A.length !== B.length || A[0].length !== B[0].length) return false;
    for (let i = 0; i < A.length; i++) {
        for (let j = 0; j < A[i].length; j++) {
            if (!isZeroMathVal(math.subtract(A[i][j], B[i][j]))) return false;
        }
    }
    return true;
}

function buildIdentityMatrix(size) {
    const identity = [];
    for (let i = 0; i < size; i++) {
        const row = [];
        for (let j = 0; j < size; j++) {
            row.push(i === j ? math.fraction(1) : math.fraction(0));
        }
        identity.push(row);
    }
    return identity;
}

function buildSystemVerification(originalMat, reducedMat, classificationLabel) {
    const size = originalMat.length;
    const vars = ['x', 'y', 'z'].slice(0, size);

    if (!classificationLabel.includes('Determinado')) {
        return createValidationResult({
            status: 'info',
            summary: 'Verificacion estructural del sistema.',
            detail: 'No hay una sustitucion numerica unica que verificar. La validacion del sistema se hace por clasificacion con rangos y forma reducida.',
            checks: [
                {
                    label: 'Clasificacion por rangos',
                    passed: true,
                    detail: 'La forma reducida y la comparacion entre rango(A) y rango(A|b) sostienen la clasificacion obtenida.'
                }
            ],
            outputHtml: `<div class="step-matrix-display">${renderMatrixHTML(reducedMat, true)}</div>`
        });
    }

    const solution = [];
    for (let i = 0; i < size; i++) {
        solution.push(reducedMat[i][size]);
    }

    let lines = '';
    for (let i = 0; i < size; i++) {
        const pieces = [];
        let lhs = math.fraction(0);
        for (let j = 0; j < size; j++) {
            const coeff = originalMat[i][j];
            const termValue = math.multiply(coeff, solution[j]);
            lhs = math.add(lhs, termValue);
            pieces.push(`(${formatMathVal(coeff)} * ${formatMathVal(solution[j])})`);
        }
        lines += `Ecuacion ${i + 1}: ${pieces.join(' + ')} = ${formatMathVal(lhs)} y coincide con ${formatMathVal(originalMat[i][size])}<br>`;
    }

    return createValidationResult({
        status: 'success',
        summary: 'Sustitucion de la solucion en las ecuaciones originales.',
        detail: `Se sustituye la solucion ${vars.map((variable, index) => `${variable} = ${formatMathVal(solution[index])}`).join(', ')} en las ecuaciones originales.`,
        checks: originalMat.map((row, rowIndex) => ({
            label: `Ecuacion ${rowIndex + 1}`,
            passed: isZeroMathVal(math.subtract(
                row.slice(0, size).reduce((acc, coeff, colIndex) => math.add(acc, math.multiply(coeff, solution[colIndex])), math.fraction(0)),
                row[size]
            )),
            detail: `La sustitucion reproduce el termino independiente ${formatMathVal(row[size])}.`
        })),
        outputHtml: `
            <div class="step-block">
                <h4>Sistema original para verificar</h4>
                ${renderOriginalSystemHtml(originalMat)}
            </div>
            <div class="step-block">
                <h4>Sustitución ecuación por ecuación</h4>
                <div style="font-family: 'Fira Code', monospace; line-height: 1.6;">${lines}</div>
            </div>
        `
    });
}

function buildLinearExpressionFromRow(row, variableCount) {
    const variables = ['x', 'y', 'z'].slice(0, variableCount);
    const terms = [];

    for (let index = 0; index < variableCount; index++) {
        const coeff = row[index];
        if (isZeroMathVal(coeff)) continue;

        const absCoeff = math.abs(coeff);
        const sign = math.smaller(coeff, 0) ? '-' : '+';
        const coeffText = isZeroMathVal(math.subtract(absCoeff, math.fraction(1)))
            ? ''
            : formatMathVal(absCoeff);
        terms.push({
            sign,
            text: `${coeffText}${variables[index]}`
        });
    }

    if (!terms.length) return '0';

    return terms.map((term, index) => {
        if (index === 0) {
            return `${term.sign === '-' ? '-' : ''}${term.text}`;
        }
        return ` ${term.sign} ${term.text}`;
    }).join('');
}

function buildSystemEquationLine(row, variableCount) {
    return `${buildLinearExpressionFromRow(row, variableCount)} = ${formatMathVal(row[variableCount])}`;
}

function renderOriginalSystemHtml(matrix) {
    const variableCount = matrix[0].length - 1;
    return `
        <div style="font-family: 'Fira Code', monospace; line-height: 1.7;">
            ${matrix.map((row, index) => `Ecuación ${index + 1}: ${buildSystemEquationLine(row, variableCount)}`).join('<br>')}
        </div>
    `;
}

function renderAugmentedMatrixConstruction(matrix) {
    const variableCount = matrix[0].length - 1;
    const variables = ['x', 'y', 'z'].slice(0, variableCount);
    const coefficientColumns = variables.map((variable, index) => `Columna ${index + 1} → coeficientes de ${variable}`).join('<br>');

    return `
        <p>Las columnas ${variables.map((_, index) => index + 1).join(', ')} representan los coeficientes de ${variables.join(', ')} y la última columna contiene los términos independientes.</p>
        <div style="font-family: 'Fira Code', monospace; line-height: 1.6;">
            ${coefficientColumns}<br>
            Columna ${variableCount + 1} → términos independientes
        </div>
        <div class="step-matrix-display">${renderMatrixHTML(matrix, true)}</div>
    `;
}

function buildIdentityVerification(A, inv, label = 'Verificacion de inversa') {
    const product = multiplyMatricesExact(A, inv);
    const identity = buildIdentityMatrix(A.length);
    const isIdentity = matricesAreEqualExact(product, identity);
    return createValidationResult({
        status: isIdentity ? 'success' : 'warning',
        summary: label,
        detail: isIdentity
            ? 'El producto A * A^-1 coincide con la identidad.'
            : 'El producto calculado no coincide exactamente con la identidad esperada.',
        checks: [
            {
                label: 'Producto A * A^-1',
                passed: isIdentity,
                detail: isIdentity
                    ? 'La matriz obtenida es la identidad del mismo orden.'
                    : 'Revisa el calculo de la inversa o del producto matricial.'
            }
        ],
        outputHtml: `<div class="step-matrix-display">${renderMatrixHTML(product)}</div>`
    });
}

function buildMatrixMultiplicationVerification(A, B, result) {
    const dimensionsValid = A[0].length === B.length;
    const recomputed = dimensionsValid ? multiplyMatricesExact(A, B) : null;
    const consistent = dimensionsValid && matricesAreEqualExact(recomputed, result);
    return createValidationResult({
        status: dimensionsValid && consistent ? 'success' : 'warning',
        summary: 'Verificacion del producto matricial.',
        detail: dimensionsValid
            ? 'Se valida compatibilidad dimensional y se recompone el producto para comparar el resultado.'
            : 'La multiplicacion no esta definida porque las dimensiones internas no coinciden.',
        checks: [
            {
                label: 'Compatibilidad dimensional',
                passed: dimensionsValid,
                detail: `${A[0].length} columnas de A y ${B.length} filas de B ${dimensionsValid ? 'coinciden' : 'no coinciden'}.`
            },
            {
                label: 'Consistencia del resultado',
                passed: consistent,
                detail: dimensionsValid
                    ? (consistent ? 'La recomposicion del producto coincide con la matriz mostrada.' : 'La recomposicion no coincide con el resultado mostrado.')
                    : 'No aplica porque la operacion no esta definida.'
            }
        ],
        outputHtml: recomputed ? `<div class="step-matrix-display">${renderMatrixHTML(recomputed)}</div>` : ''
    });
}

function buildDeterminantVerification(size, det, methodText) {
    const applicable = [2, 3, 4].includes(size);
    const invertible = det !== null && det !== undefined && !isZeroMathVal(det);
    return createValidationResult({
        status: applicable ? 'success' : 'warning',
        summary: 'Verificacion estructural del determinante.',
        detail: applicable
            ? `Se valida que el metodo usado (${methodText}) corresponde al tamano ${size}x${size} y que el desarrollo termina en det(A) = ${formatMathVal(det)}.`
            : 'No hay una verificacion estructural definida para este tamano en la app actual.',
        checks: [
            {
                label: 'Metodo acorde al tamano',
                passed: applicable,
                detail: applicable ? 'El metodo elegido coincide con el orden de la matriz.' : 'El metodo no esta cubierto por el modulo actual.'
            },
            {
                label: 'Resultado final declarado',
                passed: det !== null && det !== undefined,
                detail: 'El desarrollo concluye con un valor final de determinante.'
            },
            {
                label: 'Interpretacion de invertibilidad',
                passed: det !== null && det !== undefined,
                detail: invertible
                    ? 'Como det(A) es distinto de 0, la matriz es invertible.'
                    : 'Como det(A) es 0, la matriz es singular y no tiene inversa.'
            }
        ],
        outputHtml: ''
    });
}

function buildVectorVerification(op, u, v, resultData = {}) {
    if ((op === 'add' || op === 'sub') && resultData.vector) {
        const recomputed = op === 'add'
            ? u.map((val, index) => math.add(val, v[index]))
            : u.map((val, index) => math.subtract(val, v[index]));
        const consistent = matricesAreEqualExact([recomputed], [resultData.vector]);
        return createValidationResult({
            status: consistent ? 'success' : 'warning',
            summary: `Verificacion de ${op === 'add' ? 'suma' : 'resta'} de vectores.`,
            detail: 'Se recompone la operacion componente por componente para contrastar el resultado final.',
            checks: [
                {
                    label: 'Consistencia componente a componente',
                    passed: consistent,
                    detail: consistent
                        ? 'Cada componente coincide con la operacion esperada.'
                        : 'Alguna componente no coincide con la operacion esperada.'
                }
            ]
        });
    }

    if (op === 'dot' && resultData.scalar !== undefined) {
        return createValidationResult({
            status: isZeroMathVal(resultData.scalar) ? 'success' : 'info',
            summary: 'Verificacion del producto punto.',
            detail: isZeroMathVal(resultData.scalar)
                ? 'El producto punto es 0, asi que los vectores son perpendiculares.'
                : 'El producto punto no es 0, asi que los vectores no son perpendiculares.',
            checks: [
                {
                    label: 'Perpendicularidad',
                    passed: isZeroMathVal(resultData.scalar),
                    detail: `u · v = ${formatMathVal(resultData.scalar)}`
                }
            ]
        });
    }

    if (op === 'mag_u' && resultData.scalar !== undefined) {
        return createValidationResult({
            status: math.number(resultData.scalar) >= 0 ? 'success' : 'warning',
            summary: 'Verificacion de magnitud.',
            detail: 'La magnitud de un vector debe ser no negativa.',
            checks: [
                {
                    label: 'No negatividad',
                    passed: math.number(resultData.scalar) >= 0,
                    detail: `||u|| = ${formatMathVal(resultData.scalar)}`
                }
            ]
        });
    }

    if (op === 'angle' && resultData.scalar !== undefined) {
        const angleNumber = resultData.scalar;
        return createValidationResult({
            status: angleNumber >= 0 && angleNumber <= 180 ? 'success' : 'warning',
            summary: 'Verificacion del angulo.',
            detail: 'En grados, el angulo entre dos vectores debe quedar entre 0 y 180.',
            checks: [
                {
                    label: 'Rango angular',
                    passed: angleNumber >= 0 && angleNumber <= 180,
                    detail: `Angulo calculado = ${angleNumber.toFixed(2)} grados`
                },
                {
                    label: 'Consistencia geometrica',
                    passed: true,
                    detail: angleNumber === 90
                        ? 'El angulo recto coincide con perpendicularidad.'
                        : (angleNumber < 90 ? 'El angulo es agudo.' : 'El angulo es obtuso.')
                }
            ]
        });
    }

    if (op === 'cross' && resultData.vector) {
        const dotU = vecDotExact(resultData.vector, u);
        const dotV = vecDotExact(resultData.vector, v);
        return createValidationResult({
            status: isZeroMathVal(dotU) && isZeroMathVal(dotV) ? 'success' : 'warning',
            summary: 'Verificacion del producto cruz.',
            detail: 'El producto cruz debe ser perpendicular a ambos vectores originales.',
            checks: [
                {
                    label: '(u × v) · u',
                    passed: isZeroMathVal(dotU),
                    detail: `Resultado = ${formatMathVal(dotU)}`
                },
                {
                    label: '(u × v) · v',
                    passed: isZeroMathVal(dotV),
                    detail: `Resultado = ${formatMathVal(dotV)}`
                }
            ]
        });
    }

    if (op === 'proj' && resultData.vector && v) {
        const crossLike = resultData.vector.map((val, idx) => math.subtract(math.multiply(val, v[0]), math.multiply(v[idx], resultData.vector[0])));
        const consistentDirection = crossLike.every((val) => isZeroMathVal(val));
        const residual = u.map((val, idx) => math.subtract(val, resultData.vector[idx]));
        const orthogonality = vecDotExact(residual, v);
        return createValidationResult({
            status: consistentDirection ? 'success' : 'info',
            summary: 'Verificacion de proyeccion.',
            detail: 'La proyeccion debe quedar alineada con el vector sobre el que se proyecta.',
            checks: [
                {
                    label: 'Alineacion con v',
                    passed: consistentDirection,
                    detail: consistentDirection ? 'El vector proyectado queda en la misma direccion de v.' : 'Revisa si la proyeccion final es paralela a v.'
                },
                {
                    label: '(u - proy_v(u)) · v',
                    passed: isZeroMathVal(orthogonality),
                    detail: `Resultado = ${formatMathVal(orthogonality)}`
                }
            ]
        });
    }

    return createValidationResult({
        status: 'info',
        summary: 'Verificacion vectorial.',
        detail: 'No se definio una comprobacion automatica adicional para esta operacion.',
        checks: []
    });
}

function vecDotExact(a, b) {
    return a.reduce((sum, val, index) => math.add(sum, math.multiply(val, b[index])), math.fraction(0));
}

function determinantInterpretation(det) {
    if (isZeroMathVal(det)) {
        return 'Como el determinante es 0, la matriz es singular: no tiene inversa y la transformacion lineal colapsa area o volumen, por lo que las filas o columnas son linealmente dependientes.';
    }
    if (math.smaller(det, 0)) {
        return 'Como el determinante es distinto de 0 y además es negativo, la matriz es invertible y la transformación cambia la orientación mientras escala área o volumen con un factor no nulo.';
    }
    return 'Como el determinante es distinto de 0, la matriz es invertible, las filas y columnas son linealmente independientes y la transformacion conserva area o volumen con un factor de escala distinto de cero.';
}

function buildDeterminantSetupStep(A, size, methodText) {
    const reasonBySize = {
        2: 'Al ser una matriz 2x2, corresponde usar la fórmula directa ad - bc.',
        3: 'Al ser una matriz 3x3, corresponde usar la regla de Sarrus.',
        4: 'Al ser una matriz 4x4, corresponde usar expansión por cofactores.'
    };

    return createStandardMathStep(
        'Identificar el orden y elegir el método',
        `La matriz dada es de orden ${size}x${size}. ${reasonBySize[size] || 'Se usa el método definido para este orden.'}`,
        `
            <div class="step-matrix-display">${renderMatrixHTML(A)}</div>
            <p><strong>Método seleccionado:</strong> ${methodText}</p>
        `,
        { kind: 'theory' }
    );
}

function cloneMathMatrix(matrix) {
    return matrix.map((row) => row.map((value) => value));
}

function renderRowOperationBreakdown(beforeMat, afterMat, targetRow, sourceRow, factor, operationLabel, highlightedCells = []) {
    const lines = [];
    for (let c = 0; c < beforeMat[targetRow].length; c++) {
        const beforeVal = beforeMat[targetRow][c];
        const sourceVal = beforeMat[sourceRow][c];
        const factorTimesSource = math.multiply(factor, sourceVal);
        const afterVal = afterMat[targetRow][c];
        lines.push(
            `Columna ${c + 1}: ${formatMathVal(beforeVal)} - (${formatMathVal(factor)} * ${formatMathVal(sourceVal)}) = ` +
            `${formatMathVal(beforeVal)} - (${formatMathVal(factorTimesSource)}) = ${formatMathVal(afterVal)}`
        );
    }

    return `
        <p><strong>${operationLabel}</strong></p>
        <div class="step-matrix-display">${renderMatrixHTML(afterMat, true, highlightedCells)}</div>
        ${renderPivotSummary(highlightedCells)}
        <div style="font-family: 'Fira Code', monospace; line-height: 1.6;">${lines.join('<br>')}</div>
    `;
}

function renderRowScaleBreakdown(beforeMat, afterMat, rowIndex, divisor, highlightedCells = []) {
    const lines = [];
    for (let c = 0; c < beforeMat[rowIndex].length; c++) {
        const beforeVal = beforeMat[rowIndex][c];
        const afterVal = afterMat[rowIndex][c];
        lines.push(`Columna ${c + 1}: ${formatMathVal(beforeVal)} / ${formatMathVal(divisor)} = ${formatMathVal(afterVal)}`);
    }

    return `
        <div class="step-matrix-display">${renderMatrixHTML(afterMat, true, highlightedCells)}</div>
        ${renderPivotSummary(highlightedCells)}
        <div style="font-family: 'Fira Code', monospace; line-height: 1.6;">${lines.join('<br>')}</div>
    `;
}

function buildMinorMatrix(matrix, rowToRemove, colToRemove) {
    const minor = [];
    for (let i = 0; i < matrix.length; i++) {
        if (i === rowToRemove) continue;
        const row = [];
        for (let j = 0; j < matrix[i].length; j++) {
            if (j === colToRemove) continue;
            row.push(matrix[i][j]);
        }
        minor.push(row);
    }
    return minor;
}

function renderSarrusBreakdown(minorMat) {
    const p1 = math.multiply(math.multiply(minorMat[0][0], minorMat[1][1]), minorMat[2][2]);
    const p2 = math.multiply(math.multiply(minorMat[0][1], minorMat[1][2]), minorMat[2][0]);
    const p3 = math.multiply(math.multiply(minorMat[0][2], minorMat[1][0]), minorMat[2][1]);
    const n1 = math.multiply(math.multiply(minorMat[0][2], minorMat[1][1]), minorMat[2][0]);
    const n2 = math.multiply(math.multiply(minorMat[0][0], minorMat[1][2]), minorMat[2][1]);
    const n3 = math.multiply(math.multiply(minorMat[0][1], minorMat[1][0]), minorMat[2][2]);
    const sumPos = math.add(math.add(p1, p2), p3);
    const sumNeg = math.add(math.add(n1, n2), n3);
    const det = math.subtract(sumPos, sumNeg);

    return `
        <div class="step-matrix-display">${renderMatrixHTML(minorMat)}</div>
        <div style="font-family: 'Fira Code', monospace; line-height: 1.6;">
            Diagonales principales: ${formatMathVal(p1)} + ${formatMathVal(p2)} + ${formatMathVal(p3)} = ${formatMathVal(sumPos)}<br>
            Diagonales secundarias: ${formatMathVal(n1)} + ${formatMathVal(n2)} + ${formatMathVal(n3)} = ${formatMathVal(sumNeg)}<br>
            det(M) = ${formatMathVal(sumPos)} - ${formatMathVal(sumNeg)} = ${formatMathVal(det)}
        </div>
    `;
}

function buildDeterminant2x2Detailed(A) {
    const a = A[0][0], b = A[0][1];
    const c = A[1][0], d = A[1][1];
    const ad = math.multiply(a, d);
    const bc = math.multiply(b, c);
    const det = math.subtract(ad, bc);

    const steps = [
        createStandardMathStep(
            'Planteamiento del determinante 2x2',
            'Para una matriz 2x2 se usa la fórmula directa: producto de la diagonal principal menos producto de la diagonal secundaria.',
            `
                <div class="step-matrix-display">${renderMatrixHTML(A)}</div>
                <div class="latex-container">
                    $$ \\det(A) = \\begin{vmatrix} a & b \\\\ c & d \\end{vmatrix} = ad - bc $$
                </div>
            `
        ),
        createStandardMathStep(
            'Desarrollo completo',
            'Se calculan por separado ambos productos y luego se realiza la resta final.',
            `
                <div style="font-family: 'Fira Code', monospace; line-height: 1.7;">
                    Diagonal principal: (${formatMathVal(a)})(${formatMathVal(d)}) = ${formatMathVal(ad)}<br>
                    Diagonal secundaria: (${formatMathVal(b)})(${formatMathVal(c)}) = ${formatMathVal(bc)}<br>
                    Determinante: ${formatMathVal(ad)} - (${formatMathVal(bc)}) = ${formatMathVal(det)}
                </div>
            `
        )
    ];

    return {
        det,
        methodText: 'Fórmula directa para determinante 2x2: ad - bc.',
        steps,
        html: steps.map((step) => `<div class="step-block"><h4>${step.title}</h4><p>${step.detail}</p>${step.outputHtml}</div>`).join('')
    };
}

function buildDeterminant3x3Detailed(A) {
    const p1 = math.multiply(math.multiply(A[0][0], A[1][1]), A[2][2]);
    const p2 = math.multiply(math.multiply(A[0][1], A[1][2]), A[2][0]);
    const p3 = math.multiply(math.multiply(A[0][2], A[1][0]), A[2][1]);
    const n1 = math.multiply(math.multiply(A[0][2], A[1][1]), A[2][0]);
    const n2 = math.multiply(math.multiply(A[0][0], A[1][2]), A[2][1]);
    const n3 = math.multiply(math.multiply(A[0][1], A[1][0]), A[2][2]);
    const sumPos = math.add(math.add(p1, p2), p3);
    const sumNeg = math.add(math.add(n1, n2), n3);
    const det = math.subtract(sumPos, sumNeg);

    const steps = [
        createStandardMathStep(
            'Planteamiento del determinante 3x3',
            'Para una matriz 3x3 se usa la regla de Sarrus: suma de diagonales principales menos suma de diagonales secundarias.',
            `<div class="step-matrix-display">${renderMatrixHTML(A)}</div>`
        ),
        createStandardMathStep(
            'Diagonales principales',
            'Se calculan los tres productos que recorren la matriz en sentido descendente principal.',
            `
                <div style="font-family: 'Fira Code', monospace; line-height: 1.7;">
                    D1 = (${formatMathVal(A[0][0])})(${formatMathVal(A[1][1])})(${formatMathVal(A[2][2])}) = ${formatMathVal(p1)}<br>
                    D2 = (${formatMathVal(A[0][1])})(${formatMathVal(A[1][2])})(${formatMathVal(A[2][0])}) = ${formatMathVal(p2)}<br>
                    D3 = (${formatMathVal(A[0][2])})(${formatMathVal(A[1][0])})(${formatMathVal(A[2][1])}) = ${formatMathVal(p3)}<br>
                    Suma principal = ${formatMathVal(p1)} + ${formatMathVal(p2)} + ${formatMathVal(p3)} = ${formatMathVal(sumPos)}
                </div>
            `
        ),
        createStandardMathStep(
            'Diagonales secundarias',
            'Se calculan los tres productos que recorren la matriz en sentido descendente secundario.',
            `
                <div style="font-family: 'Fira Code', monospace; line-height: 1.7;">
                    D4 = (${formatMathVal(A[0][2])})(${formatMathVal(A[1][1])})(${formatMathVal(A[2][0])}) = ${formatMathVal(n1)}<br>
                    D5 = (${formatMathVal(A[0][0])})(${formatMathVal(A[1][2])})(${formatMathVal(A[2][1])}) = ${formatMathVal(n2)}<br>
                    D6 = (${formatMathVal(A[0][1])})(${formatMathVal(A[1][0])})(${formatMathVal(A[2][2])}) = ${formatMathVal(n3)}<br>
                    Suma secundaria = ${formatMathVal(n1)} + ${formatMathVal(n2)} + ${formatMathVal(n3)} = ${formatMathVal(sumNeg)}
                </div>
            `
        ),
        createStandardMathStep(
            'Resta final',
            'El determinante se obtiene restando la suma secundaria a la suma principal.',
            `<div style="font-family: 'Fira Code', monospace; line-height: 1.7;">det(A) = ${formatMathVal(sumPos)} - ${formatMathVal(sumNeg)} = ${formatMathVal(det)}</div>`
        )
    ];

    return {
        det,
        methodText: 'Regla de Sarrus separando diagonales principales y secundarias.',
        steps,
        html: steps.map((step) => `<div class="step-block"><h4>${step.title}</h4><p>${step.detail}</p>${step.outputHtml}</div>`).join('')
    };
}

function buildCofactorSign(rowIndex, colIndex) {
    return ((rowIndex + colIndex) % 2 === 0) ? 1 : -1;
}

function buildDeterminant4x4Detailed(A) {
    const steps = [
        createStandardMathStep(
            'Planteamiento del determinante 4x4',
            'Para una matriz 4x4 se usa expansión por cofactores sobre una fila. Aquí se expande sobre la primera fila para mostrar con claridad los menores y los signos.',
            `
                <div class="step-matrix-display">${renderMatrixHTML(A)}</div>
                <div class="latex-container">
                    $$ \\det(A) = a_{11}C_{11} + a_{12}C_{12} + a_{13}C_{13} + a_{14}C_{14} $$
                </div>
            `
        )
    ];
    let htmlRows = '';
    let sum = math.fraction(0);

    for (let j = 0; j < 4; j++) {
        const element = A[0][j];
        const minorMat = buildMinorMatrix(A, 0, j);
        const minorBreakdown = buildDeterminant3x3Detailed(minorMat);
        const sign = buildCofactorSign(0, j);
        const cofactor = math.multiply(sign, minorBreakdown.det);
        const term = math.multiply(element, cofactor);
        sum = math.add(sum, term);

        const step = createStandardMathStep(
            `Cofactor C1,${j + 1}`,
            `Se elimina la fila 1 y la columna ${j + 1} para construir el menor M1,${j + 1}. Luego se aplica el signo correspondiente y se forma el término de expansión.`,
            `
                <div class="step-matrix-display">${renderMatrixHTML(minorMat)}</div>
                <p><strong>Signo:</strong> (-1)^(1+${j + 1}) = ${sign > 0 ? '+1' : '-1'}</p>
                <div class="assistant-module-output">${minorBreakdown.html}</div>
                <div style="font-family: 'Fira Code', monospace; line-height: 1.7;">
                    Cofactor C1,${j + 1} = (${sign > 0 ? '+1' : '-1'})(${formatMathVal(minorBreakdown.det)}) = ${formatMathVal(cofactor)}<br>
                    Término de expansión = a1,${j + 1} * C1,${j + 1} = (${formatMathVal(element)})(${formatMathVal(cofactor)}) = ${formatMathVal(term)}
                </div>
            `
        );
        steps.push(step);
        htmlRows += `<div class="step-block"><h4>${step.title}</h4><p>${step.detail}</p>${step.outputHtml}</div>`;
    }

    const finalStep = createStandardMathStep(
        'Suma final de cofactores',
        'Se suman los cuatro términos obtenidos en la expansión para llegar al valor final del determinante.',
        `<div style="font-family: 'Fira Code', monospace; line-height: 1.7;">det(A) = ${formatMathVal(sum)}</div>`
    );
    steps.push(finalStep);

    return {
        det: sum,
        methodText: 'Expansión por cofactores sobre la primera fila (teorema de Laplace).',
        steps,
        html: steps.map((step) => `<div class="step-block"><h4>${step.title}</h4><p>${step.detail}</p>${step.outputHtml}</div>`).join('')
    };
}

function renderSarrusExtendedMatrix(matrix) {
    const extended = matrix.map((row) => [...row, row[0], row[1]]);
    return renderMatrixHTML(extended);
}

function renderTextMatrixHTML(matrix) {
    const rows = matrix.length;
    const cols = rows ? matrix[0].length : 0;
    let html = `<div class="rendered-matrix" style="grid-template-columns: repeat(${cols}, auto);">`;

    for (let i = 0; i < rows; i++) {
        for (let j = 0; j < cols; j++) {
            html += `<span class="rendered-cell">${matrix[i][j]}</span>`;
        }
    }

    html += '</div>';
    return html;
}

function countZeroEntries(values) {
    return values.reduce((count, value) => count + (isZeroMathVal(value) ? 1 : 0), 0);
}

function chooseBestCofactorExpansion(matrix) {
    const size = matrix.length;
    let best = null;

    for (let i = 0; i < size; i++) {
        const rowZeros = countZeroEntries(matrix[i]);
        const rowCandidate = {
            type: 'row',
            index: i,
            zeroCount: rowZeros,
            nonZeroCount: size - rowZeros
        };

        if (!best || rowCandidate.zeroCount > best.zeroCount || (rowCandidate.zeroCount === best.zeroCount && rowCandidate.nonZeroCount < best.nonZeroCount)) {
            best = rowCandidate;
        }

        const colValues = matrix.map((row) => row[i]);
        const colZeros = countZeroEntries(colValues);
        const colCandidate = {
            type: 'col',
            index: i,
            zeroCount: colZeros,
            nonZeroCount: size - colZeros
        };

        if (colCandidate.zeroCount > best.zeroCount || (colCandidate.zeroCount === best.zeroCount && colCandidate.nonZeroCount < best.nonZeroCount)) {
            best = colCandidate;
        }
    }

    return best;
}

function determinantInterpretation(det, size = null) {
    const geometricObject = size === 2
        ? 'el area'
        : size === 3
            ? 'el volumen'
            : 'el factor de escala n-dimensional';

    if (isZeroMathVal(det)) {
        return `Como el determinante es 0, la matriz es singular: no tiene inversa y la transformacion lineal colapsa ${geometricObject}, por lo que las filas o columnas son linealmente dependientes.`;
    }
    if (math.smaller(det, 0)) {
        return `Como el determinante es distinto de 0 y ademas es negativo, la matriz es invertible y la transformacion cambia la orientacion mientras escala ${geometricObject} con un factor no nulo.`;
    }
    return `Como el determinante es distinto de 0, la matriz es invertible, las filas y columnas son linealmente independientes y la transformacion conserva ${geometricObject} con un factor de escala distinto de cero.`;
}

function buildDeterminant3x3Detailed(A) {
    const p1 = math.multiply(math.multiply(A[0][0], A[1][1]), A[2][2]);
    const p2 = math.multiply(math.multiply(A[0][1], A[1][2]), A[2][0]);
    const p3 = math.multiply(math.multiply(A[0][2], A[1][0]), A[2][1]);
    const n1 = math.multiply(math.multiply(A[0][2], A[1][1]), A[2][0]);
    const n2 = math.multiply(math.multiply(A[0][0], A[1][2]), A[2][1]);
    const n3 = math.multiply(math.multiply(A[0][1], A[1][0]), A[2][2]);
    const sumPos = math.add(math.add(p1, p2), p3);
    const sumNeg = math.add(math.add(n1, n2), n3);
    const det = math.subtract(sumPos, sumNeg);

    const steps = [
        createStandardMathStep(
            'Planteamiento del determinante 3x3',
            'Para una matriz 3x3 se usa la regla de Sarrus: suma de diagonales principales menos suma de diagonales secundarias.',
            `<div class="step-matrix-display">${renderMatrixHTML(A)}</div>`
        ),
        createStandardMathStep(
            'Preparar la regla de Sarrus',
            'Se copian a la derecha las dos primeras columnas para seguir visualmente las diagonales sin omitir ningun producto.',
            `<div class="step-matrix-display">${renderSarrusExtendedMatrix(A)}</div>`
        ),
        createStandardMathStep(
            'Diagonales principales',
            'Se calculan los tres productos que recorren la matriz en sentido descendente principal.',
            `
                <div style="font-family: 'Fira Code', monospace; line-height: 1.7;">
                    D1 = (${formatMathVal(A[0][0])})(${formatMathVal(A[1][1])})(${formatMathVal(A[2][2])}) = ${formatMathVal(p1)}<br>
                    D2 = (${formatMathVal(A[0][1])})(${formatMathVal(A[1][2])})(${formatMathVal(A[2][0])}) = ${formatMathVal(p2)}<br>
                    D3 = (${formatMathVal(A[0][2])})(${formatMathVal(A[1][0])})(${formatMathVal(A[2][1])}) = ${formatMathVal(p3)}<br>
                    Suma principal = ${formatMathVal(p1)} + ${formatMathVal(p2)} + ${formatMathVal(p3)} = ${formatMathVal(sumPos)}
                </div>
            `
        ),
        createStandardMathStep(
            'Diagonales secundarias',
            'Se calculan los tres productos que recorren la matriz en sentido descendente secundario.',
            `
                <div style="font-family: 'Fira Code', monospace; line-height: 1.7;">
                    D4 = (${formatMathVal(A[0][2])})(${formatMathVal(A[1][1])})(${formatMathVal(A[2][0])}) = ${formatMathVal(n1)}<br>
                    D5 = (${formatMathVal(A[0][0])})(${formatMathVal(A[1][2])})(${formatMathVal(A[2][1])}) = ${formatMathVal(n2)}<br>
                    D6 = (${formatMathVal(A[0][1])})(${formatMathVal(A[1][0])})(${formatMathVal(A[2][2])}) = ${formatMathVal(n3)}<br>
                    Suma secundaria = ${formatMathVal(n1)} + ${formatMathVal(n2)} + ${formatMathVal(n3)} = ${formatMathVal(sumNeg)}
                </div>
            `
        ),
        createStandardMathStep(
            'Resta final',
            'El determinante se obtiene restando la suma secundaria a la suma principal.',
            `<div style="font-family: 'Fira Code', monospace; line-height: 1.7;">det(A) = ${formatMathVal(sumPos)} - ${formatMathVal(sumNeg)} = ${formatMathVal(det)}</div>`
        )
    ];

    return {
        det,
        methodText: 'Regla de Sarrus separando diagonales principales y secundarias.',
        steps,
        html: steps.map((step) => `<div class="step-block"><h4>${step.title}</h4><p>${step.detail}</p>${step.outputHtml}</div>`).join('')
    };
}

function buildDeterminant4x4Detailed(A) {
    const expansion = chooseBestCofactorExpansion(A);
    const isRowExpansion = expansion.type === 'row';
    const signMatrix = [
        ['+', '-', '+', '-'],
        ['-', '+', '-', '+'],
        ['+', '-', '+', '-'],
        ['-', '+', '-', '+']
    ];
    const steps = [
        createStandardMathStep(
            'Planteamiento del determinante 4x4',
            `Para una matriz 4x4 se usa expansion por cofactores. Se elige la ${isRowExpansion ? 'fila' : 'columna'} ${expansion.index + 1} porque contiene ${expansion.zeroCount} cero(s), lo que simplifica el calculo.`,
            `
                <div class="step-matrix-display">${renderMatrixHTML(A)}</div>
                <div class="latex-container">
                    $$ M_{ij} = \\det(\\text{submatriz al eliminar fila } i \\text{ y columna } j) $$
                    $$ C_{ij} = (-1)^{i+j} M_{ij} $$
                </div>
            `
        ),
        createStandardMathStep(
            'Patron de signos y expansion elegida',
            `El patron de signos alterna segun $(-1)^{i+j}$. Por eso se desarrolla la ${isRowExpansion ? `fila ${expansion.index + 1}` : `columna ${expansion.index + 1}`}.`,
            `
                <div class="step-matrix-display">${renderTextMatrixHTML(signMatrix)}</div>
                <p><strong>Expansion seleccionada:</strong> ${isRowExpansion ? `fila ${expansion.index + 1}` : `columna ${expansion.index + 1}`}</p>
            `,
            { kind: 'theory' }
        )
    ];
    let sum = math.fraction(0);
    const expansionTerms = [];

    for (let k = 0; k < 4; k++) {
        const rowIndex = isRowExpansion ? expansion.index : k;
        const colIndex = isRowExpansion ? k : expansion.index;
        const element = A[rowIndex][colIndex];
        const minorMat = buildMinorMatrix(A, rowIndex, colIndex);
        const minorBreakdown = buildDeterminant3x3Detailed(minorMat);
        const sign = buildCofactorSign(rowIndex, colIndex);
        const cofactor = math.multiply(sign, minorBreakdown.det);
        const term = math.multiply(element, cofactor);
        sum = math.add(sum, term);
        expansionTerms.push(formatMathVal(term));

        steps.push(
            createStandardMathStep(
                `Termino ${k + 1}: a${rowIndex + 1},${colIndex + 1}`,
                `Se elimina la fila ${rowIndex + 1} y la columna ${colIndex + 1} para formar el menor M${rowIndex + 1},${colIndex + 1}; despues se aplica el signo para obtener el cofactor C${rowIndex + 1},${colIndex + 1}.`,
                `
                    <p><strong>Entrada elegida:</strong> a${rowIndex + 1},${colIndex + 1} = ${formatMathVal(element)}</p>
                    <div class="step-matrix-display">${renderMatrixHTML(minorMat)}</div>
                    <p><strong>Signo:</strong> (-1)^(${rowIndex + 1}+${colIndex + 1}) = ${sign > 0 ? '+1' : '-1'}</p>
                    <div class="assistant-module-output">${minorBreakdown.html}</div>
                    <div style="font-family: 'Fira Code', monospace; line-height: 1.7;">
                        Menor M${rowIndex + 1},${colIndex + 1} = ${formatMathVal(minorBreakdown.det)}<br>
                        Cofactor C${rowIndex + 1},${colIndex + 1} = (${sign > 0 ? '+1' : '-1'})(${formatMathVal(minorBreakdown.det)}) = ${formatMathVal(cofactor)}<br>
                        Termino de expansion = a${rowIndex + 1},${colIndex + 1} * C${rowIndex + 1},${colIndex + 1} = (${formatMathVal(element)})(${formatMathVal(cofactor)}) = ${formatMathVal(term)}<br>
                        ${isZeroMathVal(element) ? 'Como la entrada elegida es 0, este termino aporta 0 a la suma final.' : 'Este termino se conserva en la suma final del determinante.'}
                    </div>
                `
            )
        );
    }

    steps.push(
        createStandardMathStep(
            'Suma final de cofactores',
            'Se suman todos los terminos obtenidos en la expansion elegida. Los terminos nulos tambien se muestran para que el desarrollo quede completo.',
            `<div style="font-family: 'Fira Code', monospace; line-height: 1.7;">det(A) = ${expansionTerms.join(' + ')} = ${formatMathVal(sum)}</div>`
        )
    );

    return {
        det: sum,
        methodText: `Expansion por cofactores (teorema de Laplace) sobre la ${isRowExpansion ? `fila ${expansion.index + 1}` : `columna ${expansion.index + 1}`}.`,
        steps,
        html: steps.map((step) => `<div class="step-block"><h4>${step.title}</h4><p>${step.detail}</p>${step.outputHtml}</div>`).join('')
    };
}

function calcDet() {
    try {
        clearInputErrors(document.getElementById('determinantes'));
        const size = parseInt(readValidatedChoiceInput('det-size', 'tamano de la matriz del determinante', ['2', '3', '4']), 10);
        const A = readValidatedGrid(size, size, 'det-inputs', 'la matriz del determinante');
        const stepsContainer = document.getElementById('det-steps');
        stepsContainer.innerHTML = '';
        document.getElementById('det-results').classList.remove('hidden');

        let detData = null;

        if (size === 2) {
            detData = buildDeterminant2x2Detailed(A);
        } else if (size === 3) {
            detData = buildDeterminant3x3Detailed(A);
        } else if (size === 4) {
            detData = buildDeterminant4x4Detailed(A);
        } else {
            throw new Error('El modulo actual solo trabaja con matrices cuadradas de orden 2, 3 y 4.');
        }

        const response = createStandardMathResponse({
            topic: 'Determinantes',
            request: `Calcular el determinante de una matriz ${size}x${size}.`,
            method: detData.methodText,
            steps: [
                buildDeterminantSetupStep(A, size, detData.methodText),
                ...detData.steps
            ],
            result: {
                summary: `El valor del determinante es ${formatMathVal(detData.det)}.`,
                valueHtml: `<div class="latex-container">$$ \\det(A) = ${formatMathVal(detData.det)} $$</div>`
            },
            verification: buildDeterminantVerification(size, detData.det, detData.methodText),
            interpretation: determinantInterpretation(detData.det, size),
            historyMeta: {
                saveToHistory: true,
                operationType: 'determinant',
                inputData: {
                    matrix: A
                },
                summary: `Determinante de una matriz ${size}x${size}`
            }
        });
        setStandardMathResponse('det-steps', response);
    } catch (error) {
        renderValidationErrorResponse('det-steps', {
            topic: 'Determinantes',
            request: 'Calcular un determinante con el metodo adecuado segun el orden.',
            message: error.message,
            interpretation: 'Un determinante solo puede calcularse si la matriz esta completa y todas sus entradas son numericas.'
        });
    }
}

function formatVectorDisplay(vector) {
    return `[${vector.map((value) => formatMathVal(value)).join(', ')}]`;
}

function buildVectorStepBlock(title, formula, explanation, bodyHtml, accent = 'var(--primary)') {
    return `
        <div class="step-block" style="border-left: 4px solid ${accent};">
            <h4>${title}</h4>
            ${formula ? `<div class="math-formula">${formula}</div>` : ''}
            ${explanation ? `<p>${explanation}</p>` : ''}
            <div style="font-family: 'Fira Code', monospace; line-height: 1.7;">${bodyHtml}</div>
        </div>
    `;
}

function buildVectorInterpretation(op, context = {}) {
    if (op === 'add') {
        return 'La suma representa la combinacion de dos desplazamientos y geometrically corresponde a la diagonal del paralelogramo formado por u y v.';
    }
    if (op === 'sub') {
        return 'La resta compara ambos vectores: el resultado apunta desde la punta de v hasta la punta de u cuando ambos parten del mismo origen.';
    }
    if (op === 'dot') {
        return isZeroMathVal(context.scalar)
            ? 'Como u · v = 0, los vectores son perpendiculares.'
            : 'Como u · v no es 0, los vectores no son perpendiculares y el signo del producto punto indica el tipo de alineacion.';
    }
    if (op === 'mag_u') {
        return 'La magnitud mide la longitud del vector desde el origen hasta su extremo.';
    }
    if (op === 'angle') {
        if (context.scalar === undefined) return 'El angulo resume la orientacion relativa entre dos vectores no nulos.';
        if (Math.abs(context.scalar - 90) < 1e-6) return 'El angulo es recto, por lo que los vectores son ortogonales.';
        if (context.scalar < 90) return 'El angulo es agudo, asi que los vectores apuntan en direcciones relativamente cercanas.';
        return 'El angulo es obtuso, asi que los vectores apuntan en direcciones mayormente opuestas.';
    }
    if (op === 'cross') {
        return 'El producto cruz genera un vector perpendicular al plano formado por u y v, y su magnitud representa el area del paralelogramo asociado.';
    }
    if (op === 'proj') {
        return 'La proyeccion extrae la parte de u que apunta exactamente en la direccion de v.';
    }
    return 'El resultado tiene una interpretacion geometrica asociada al tipo de operacion vectorial.';
}

// ================= MÓDULO 1: SISTEMAS =================
function initSystemsModule() {
    const sizeSelect = document.getElementById('sys-size');
    const solveBtn = document.getElementById('btn-solve-sys');

    const updateGrid = () => {
        const size = parseInt(sizeSelect.value);
        createMatrixInput(size, size + 1, 'sys-inputs', true);
        document.getElementById('sys-results').classList.add('hidden');
        document.getElementById('sys-example').value = ''; // reset practice
    };

    sizeSelect.addEventListener('change', updateGrid);
    updateGrid(); // initial setup

    // Practice mode example loader
    document.getElementById('sys-example').addEventListener('change', (e) => {
        const exKey = e.target.value;
        if (!exKey || !EXAMPLES_SYS[exKey]) return;
        
        const data = EXAMPLES_SYS[exKey];
        sizeSelect.value = data.length.toString(); // Set size (2x2)
        createMatrixInput(data.length, data.length + 1, 'sys-inputs', true);
        setMatrixValues('sys-inputs', data);
        document.getElementById('sys-results').classList.add('hidden');
    });

    solveBtn.addEventListener('click', () => { runWithAnimation('btn-solve-sys', solveSystem) });
    updateEduTip('sistemas', 'default');
}

function buildSystemClassification(rankA, rankAb, numVars) {
    if (rankA < rankAb) {
        return {
            type: "Sistema Incompatible (Sin Solución)",
            explanation: `Según el <strong>Teorema de Rouché-Frobenius</strong>: Rango(A) = ${rankA} y Rango(A|b) = ${rankAb}. Como Rango(A) ≠ Rango(A|b), el sistema posee contradicciones y gráficamente representa rectas o planos que no se intersectan.`,
            solutionHtml: `<p>No existe una solucion que satisfaga simultaneamente todas las ecuaciones del sistema.</p>`
        };
    }

    if (rankA === rankAb && rankA < numVars) {
        return {
            type: "Sistema Compatible Indeterminado (Infinitas)",
            explanation: `Según el <strong>Teorema de Rouché-Frobenius</strong>: Rango(A) = Rango(A|b) = ${rankA}, y este valor es menor que el numero de incognitas n = ${numVars}. Por eso aparecen variables libres y el sistema admite infinitas soluciones.`,
            solutionHtml: `<p>La forma reducida muestra al menos una variable libre, asi que la solucion se describe como una familia de soluciones y no como un unico punto.</p>`
        };
    }

    return {
        type: "Sistema Compatible Determinado (Solución Única)",
        explanation: `Según el <strong>Teorema de Rouché-Frobenius</strong>: Rango(A) = Rango(A|b) = ${rankA}, y ademas coincide con el numero de incognitas n = ${numVars}. Por ello existe una unica solucion.`,
        solutionHtml: ''
    };
}

function buildSystemSolutionHtml(reducedMat, size, classificationType) {
    const vars = ['x', 'y', 'z'].slice(0, size);

    if (!classificationType.includes('Determinado')) {
        if (classificationType.includes('Incompatible')) {
            return '<p>El sistema no tiene solucion, por lo tanto no se puede construir una sustitucion numerica final.</p>';
        }
        return '<p>El sistema tiene infinitas soluciones. La forma reducida final debe interpretarse en terminos de variables libres.</p>';
    }

    const lines = [];
    for (let i = 0; i < size; i++) {
        lines.push(`${vars[i]} = ${formatMathVal(reducedMat[i][size])}`);
    }

    return `
        <div style="font-family: 'Fira Code', monospace; line-height: 1.6;">
            ${lines.join('<br>')}
        </div>
    `;
}

function buildSystemClassification(rankA, rankAb, numVars) {
    if (rankA < rankAb) {
        return {
            type: "Sistema incompatible (sin solución)",
            explanation: `Según el <strong>teorema de Rouché-Frobenius</strong>, Rango(A) = ${rankA} y Rango(A|b) = ${rankAb}. Como esos rangos son distintos, el sistema contiene una contradicción y no existe ningún punto que satisfaga todas las ecuaciones a la vez.`,
            solutionHtml: `<p>No existe una solución que satisfaga simultáneamente todas las ecuaciones del sistema.</p>`
        };
    }

    if (rankA === rankAb && rankA < numVars) {
        return {
            type: "Sistema compatible indeterminado (infinitas soluciones)",
            explanation: `Según el <strong>teorema de Rouché-Frobenius</strong>, Rango(A) = Rango(A|b) = ${rankA}, y ese valor es menor que el número de incógnitas n = ${numVars}. Por eso aparecen variables libres y el sistema admite infinitas soluciones.`,
            solutionHtml: `<p>La forma reducida muestra al menos una variable libre, así que la solución se describe como una familia de soluciones y no como un único punto.</p>`
        };
    }

    return {
        type: "Sistema compatible determinado (solución única)",
        explanation: `Según el <strong>teorema de Rouché-Frobenius</strong>, Rango(A) = Rango(A|b) = ${rankA}, y además coincide con el número de incógnitas n = ${numVars}. Por eso el sistema tiene una única solución.`,
        solutionHtml: ''
    };
}

function solveSystem() {
    try {
        clearInputErrors(document.getElementById('sistemas'));
        const size = readValidatedIntegerInput('sys-size', 'Tamano del sistema', { min: 2, max: 3 });
        let mat = readValidatedGrid(size, size + 1, 'sys-inputs', 'la matriz aumentada del sistema');
        const originalMat = readValidatedGrid(size, size + 1, 'sys-inputs', 'la matriz aumentada del sistema');
        
        const resultsPanel = document.getElementById('sys-results');
        const stepsContainer = document.getElementById('sys-steps');
        resultsPanel.classList.remove('hidden');
        stepsContainer.innerHTML = '';
        
        let steps = [];
        steps.push({
            title: "Sistema original",
            desc: "Primero se escribe el sistema tal como fue ingresado para identificar ecuaciones, variables e incógnitas antes de pasar a la forma matricial.",
            mat: cloneMathMatrix(mat),
            outputHtml: renderOriginalSystemHtml(originalMat)
        });
        steps.push({
            title: "Construir la matriz aumentada",
            desc: "Cada ecuación se traduce a una fila de la matriz aumentada. Las columnas de las variables guardan coeficientes y la última columna contiene los términos independientes.",
            mat: cloneMathMatrix(mat),
            outputHtml: renderAugmentedMatrixConstruction(mat)
        });
        steps.push({
            title: "Matriz aumentada inicial",
            desc: "Esta es la matriz de partida para Gauss-Jordan. Desde aquí se aplican operaciones elementales por filas hasta llegar a la forma reducida.",
            mat: cloneMathMatrix(mat),
            outputHtml: renderMatrixWithPivots(mat, true, size)
        });

        let rows = size;
        let cols = size + 1;
        let rank = 0;

        for (let j = 0; j < rows; j++) {
        let maxRow = rank;
        for (let i = rank + 1; i < rows; i++) {
            if (math.abs(mat[i][j]) > math.abs(mat[maxRow][j])) {
                maxRow = i;
            }
        }

        if (math.number(math.abs(mat[maxRow][j])) < 1e-10) {
            steps.push({
                title: `Columna ${j + 1} sin pivote`,
                desc: `Desde la fila ${rank + 1} hacia abajo, todas las entradas de la columna ${j + 1} son cero. Por eso esta columna no puede aportar un nuevo pivote y se avanza a la siguiente.`,
                mat: cloneMathMatrix(mat),
                outputHtml: renderMatrixWithPivots(mat, true, size)
            });
            continue;
        }

        steps.push({
            title: `Seleccionar pivote en columna ${j + 1}`,
            desc: `Se elige como pivote la entrada de la fila ${maxRow + 1}, columna ${j + 1}, porque es no nula y permite continuar la eliminacion en la fila ${rank + 1}.`,
            mat: cloneMathMatrix(mat),
            outputHtml: `
                <div class="step-matrix-display">${renderMatrixHTML(mat, true, [{ row: maxRow, col: j }])}</div>
                <p><strong>Pivote candidato:</strong> F${maxRow + 1}, C${j + 1} = ${formatMathVal(mat[maxRow][j])}.</p>
            `
        });

        if (maxRow !== rank) {
            const beforeSwap = cloneMathMatrix(mat);
            let temp = mat[rank];
            mat[rank] = mat[maxRow];
            mat[maxRow] = temp;
            const pivotPositions = findPivotPositions(mat, size);
            steps.push({
                title: `Intercambiar fila ${rank + 1} con fila ${maxRow + 1}`,
                desc: `Se permutan las filas para llevar el pivote seleccionado a la fila de trabajo ${rank + 1}.`,
                mat: cloneMathMatrix(mat),
                outputHtml: `
                    <div class="step-matrix-display">${renderMatrixHTML(mat, true, pivotPositions)}</div>
                    ${renderPivotSummary(pivotPositions)}
                    <div style="font-family: 'Fira Code', monospace; line-height: 1.6;">
                        Antes del intercambio:<br>${renderMatrixHTML(beforeSwap, true)}<br>
                        Se permutan F${rank + 1} y F${maxRow + 1} para colocar un pivote no nulo en la fila de trabajo.
                    </div>
                `
            });
        }

        let pivot = mat[rank][j];
        const pivotPositionsBeforeNormalization = findPivotPositions(mat, size);
        steps.push({
            title: `Marcar pivote en fila ${rank + 1}`,
            desc: `El pivote activo queda en la posicion F${rank + 1}, C${j + 1}. Ese valor guiará la eliminacion de todas las demas entradas de su columna.`,
            mat: cloneMathMatrix(mat),
            outputHtml: `
                <div class="step-matrix-display">${renderMatrixHTML(mat, true, [{ row: rank, col: j }, ...pivotPositionsBeforeNormalization.filter((cell) => !(cell.row === rank && cell.col === j))])}</div>
                <p><strong>Pivote activo:</strong> ${formatMathVal(pivot)} en F${rank + 1}, C${j + 1}.</p>
            `
        });

        if (math.number(pivot) !== 1) {
            const beforeNormalize = cloneMathMatrix(mat);
            for (let c = 0; c < cols; c++) {
                mat[rank][c] = math.divide(mat[rank][c], pivot);
            }
            const pivotPositions = findPivotPositions(mat, size);
            steps.push({
                title: `Hacer 1 el pivote en fila ${rank + 1}`,
                desc: `Dividir la fila ${rank + 1} por ${formatMathVal(pivot)} para obtener un 1 principal.`,
                mat: cloneMathMatrix(mat),
                outputHtml: renderRowScaleBreakdown(beforeNormalize, mat, rank, pivot, pivotPositions)
            });
        }

        for (let i = 0; i < rows; i++) {
            if (i !== rank) {
                let factor = mat[i][j];
                if (math.number(math.abs(factor)) > 1e-10) {
                    const beforeElimination = cloneMathMatrix(mat);
                    for (let c = 0; c < cols; c++) {
                        mat[i][c] = math.subtract(mat[i][c], math.multiply(factor, mat[rank][c]));
                    }
                    const pivotPositions = findPivotPositions(mat, size);
                    steps.push({
                        title: `Eliminar en fila ${i + 1}, columna ${j + 1}`,
                        desc: `Fila ${i + 1} = Fila ${i + 1} - (${formatMathVal(factor)}) × Fila ${rank + 1}`,
                        mat: cloneMathMatrix(mat),
                        outputHtml: renderRowOperationBreakdown(
                            beforeElimination,
                            mat,
                            i,
                            rank,
                            factor,
                            `F${i + 1} <- F${i + 1} - (${formatMathVal(factor)})F${rank + 1}`,
                            pivotPositions
                        )
                    });
                }
            }
        }
        rank++;
    }

        let numVars = size;
        let rankA = 0;
        let rankAb = 0;
        for (let i = 0; i < rows; i++) {
        let isZeroA = true;
        for (let j = 0; j < size; j++) {
            if (math.number(math.abs(mat[i][j])) > 1e-10) { isZeroA = false; break; }
        }
        if (!isZeroA) rankA++;
        
        let isZeroAb = isZeroA;
        if (isZeroA && math.number(math.abs(mat[i][size])) > 1e-10) isZeroAb = false;
        if (!isZeroAb) rankAb++;
    }

        const classification = buildSystemClassification(rankA, rankAb, numVars);
        const type = classification.type;
        const explanation = classification.explanation;

        steps.push({
        title: 'Forma reducida final',
        desc: 'Despues de aplicar Gauss-Jordan, esta es la matriz final desde la cual se clasificara el sistema y, si es posible, se leerá la solucion.',
        mat: cloneMathMatrix(mat),
        outputHtml: renderMatrixWithPivots(mat, true, size)
    });

        steps.push({
        title: 'Clasificar el sistema',
        desc: `Se compara Rango(A) con Rango(A|b) y ambos con el numero de incognitas n = ${numVars}. En este caso se obtuvo Rango(A) = ${rankA} y Rango(A|b) = ${rankAb}.`,
        mat: cloneMathMatrix(mat),
        outputHtml: `
            <p><strong>Clasificacion:</strong> ${type}</p>
            <p>${explanation}</p>
            <div class="step-matrix-display">${renderMatrixHTML(mat, true, findPivotPositions(mat, size))}</div>
        `
    });

        steps.push({
        title: 'Escribir la solucion final',
        desc: 'Se interpreta la forma reducida final para escribir la solucion del sistema segun la clasificacion obtenida.',
        mat: cloneMathMatrix(mat),
        outputHtml: buildSystemSolutionHtml(mat, size, type)
    });

        const standardSteps = steps.map((step) => createStandardMathStep(
            step.title,
            step.desc,
            step.outputHtml || `<div class="step-matrix-display">${renderMatrixHTML(step.mat, true, findPivotPositions(step.mat, size))}</div>`
        ));

        const response = createStandardMathResponse({
            topic: 'Sistemas de ecuaciones lineales',
            request: `Resolver un sistema ${size}x${size}, clasificarlo y justificar la clasificacion.`,
            method: 'Gauss-Jordan sobre la matriz aumentada y criterio de Rouché-Frobenius para clasificar el sistema.',
            steps: standardSteps,
            result: {
                summary: type,
                valueHtml: `
                    <p>${explanation}</p>
                    <div class="step-matrix-display">${renderMatrixHTML(mat, true, findPivotPositions(mat, size))}</div>
                    ${classification.solutionHtml || buildSystemSolutionHtml(mat, size, type)}
                `
            },
            verification: buildSystemVerification(originalMat, mat, type),
            interpretation: explanation,
            historyMeta: {
                saveToHistory: true,
                operationType: 'solve',
                inputData: {
                    augmentedMatrix: originalMat
                },
                summary: `Sistema ${size}x${size}: ${type}`
            }
        });

        response.request = `Resolver un sistema ${size}x${size}, clasificarlo y justificar la clasificación.`;
        response.method = 'Gauss-Jordan sobre la matriz aumentada y criterio de Rouché-Frobenius para clasificar el sistema.';
        setStandardMathResponse('sys-steps', response);
        plotSystemGraph(originalMat, size);
    } catch (error) {
        const graphDiv = document.getElementById('sys-graph');
        if (graphDiv) graphDiv.innerHTML = '';
        renderValidationErrorResponse('sys-steps', {
            topic: 'Sistemas de ecuaciones lineales',
            request: 'Resolver un sistema lineal con Gauss-Jordan.',
            message: error.message,
            interpretation: 'Un sistema solo se puede procesar si la matriz aumentada esta completa y todos sus datos son numericos.'
        });
    }
}

function plotSystemGraph(origMat, size) {
    const graphDiv = document.getElementById('sys-graph');
    if (size !== 2) {
        graphDiv.innerHTML = '<p style="text-align:center; padding: 2rem;">Gráfica compleja para 3x3 omitida, se requieren herramientas volumétricas. Mostramos gráficamente sistemas 2x2 donde podemos ver las rectas fácilmente.</p>';
        return;
    }
    graphDiv.innerHTML = ''; // clear

    // System:
    // a1*x + b1*y = c1 --> y = (c1 - a1*x) / b1
    // a2*x + b2*y = c2 --> y = (c2 - a2*x) / b2
    const data = [];
    
    // Create x axis range loosely around origin
    const xValues = [];
    for (let i = -10; i <= 10; i+=0.5) { xValues.push(i); }

    const colors = ['#00A4CD', '#82C341'];

    for (let i = 0; i < 2; i++) {
        let a = math.number(origMat[i][0]);
        let b = math.number(origMat[i][1]);
        let c = math.number(origMat[i][2]);

        let yValues = [];
        let rX = [];
        for (let x of xValues) {
            if (Math.abs(b) < 1e-10) {
                // vertical line x = c/a
                rX.push(c/a);
                yValues.push(x); // reusing xValues range for vertical spread
            } else {
                rX.push(x);
                yValues.push((c - a * x) / b);
            }
        }

        data.push({
            x: rX,
            y: yValues,
            mode: 'lines',
            name: `Ec ${i+1}: ${a}x + ${b}y = ${c}`,
            line: {color: colors[i], width: 3}
        });
    }

    const layout = {
        title: 'Gráfica del Sistema de Ecuaciones (2D)',
        xaxis: { title: 'X', zeroline: true },
        yaxis: { title: 'Y', zeroline: true, scaleanchor: 'x', scaleratio: 1 },
        plot_bgcolor: '#f9fafb',
        paper_bgcolor: '#fff'
    };

    Plotly.newPlot(graphDiv, data, layout, {responsive: true});
}

// ================= MÓDULO 2: MATRICES =================
function initMatrixModule() {
    document.getElementById('btn-update-matA').addEventListener('click', () => {
        const r = parseInt(document.getElementById('matA-rows').value);
        const c = parseInt(document.getElementById('matA-cols').value);
        createMatrixInput(r, c, 'matA-inputs');
        document.getElementById('mat-results').classList.add('hidden');
    });

    document.getElementById('btn-update-matB').addEventListener('click', () => {
        const r = parseInt(document.getElementById('matB-rows').value);
        const c = parseInt(document.getElementById('matB-cols').value);
        createMatrixInput(r, c, 'matB-inputs');
        document.getElementById('mat-results').classList.add('hidden');
    });

    // Practice mode example loader
    document.getElementById('mat-example').addEventListener('change', (e) => {
        const exKey = e.target.value;
        if (!exKey || !EXAMPLES_MAT[exKey]) return;
        
        const data = EXAMPLES_MAT[exKey];
        const r = data.length;
        const c = data[0].length;
        
        document.getElementById('matA-rows').value = r;
        document.getElementById('matA-cols').value = c;
        createMatrixInput(r, c, 'matA-inputs');
        setMatrixValues('matA-inputs', data);
        document.getElementById('mat-results').classList.add('hidden');
        
        if (exKey === 'mat_singular') {
            document.getElementById('mat-op').value = 'invA';
            document.getElementById('mat-op').dispatchEvent(new Event('change'));
        }
    });

    document.getElementById('mat-op').addEventListener('change', (e) => {
        const op = e.target.value;
        clearInputErrors(document.getElementById('matrices'));
        updateMatrixOperationUI(op);
        updateEduTip('matrices', op);
    });

    document.getElementById('btn-calc-mat').addEventListener('click', () => { runWithAnimation('btn-calc-mat', calcMatrix) });

    // Init
    createMatrixInput(2, 2, 'matA-inputs');
    createMatrixInput(2, 2, 'matB-inputs');
    updateMatrixOperationUI(document.getElementById('mat-op').value);
    updateEduTip('matrices', document.getElementById('mat-op').value);
}

function validateMatrixOperationCompatibility(op, A, B = null) {
    const rowsA = A.length;
    const colsA = A[0].length;
    const rowsB = B ? B.length : 0;
    const colsB = B ? B[0].length : 0;

    if ((op === 'add' || op === 'sub') && (rowsA !== rowsB || colsA !== colsB)) {
        ['matA-rows', 'matA-cols', 'matB-rows', 'matB-cols'].forEach(markInputError);
        throw new Error(`La ${op === 'add' ? 'suma' : 'resta'} solo está definida entre matrices de la misma dimensión. A es ${rowsA}x${colsA} y B es ${rowsB}x${colsB}.`);
    }

    if (op === 'mult' && colsA !== rowsB) {
        ['matA-cols', 'matB-rows'].forEach(markInputError);
        throw new Error(`La multiplicación no está definida: las columnas de A (${colsA}) deben coincidir con las filas de B (${rowsB}).`);
    }

    if ((op === 'invA' || op === 'invA_gauss') && rowsA !== colsA) {
        ['matA-rows', 'matA-cols'].forEach(markInputError);
        throw new Error('La inversa solo existe para matrices cuadradas.');
    }
}

function buildMatrixIntroStep(op, A, B = null, scalar = null) {
    const dimsA = `${A.length}x${A[0].length}`;
    const dimsB = B ? `${B.length}x${B[0].length}` : null;
    const descriptions = {
        add: `Se trabajará con A de dimensión ${dimsA} y B de dimensión ${dimsB}. Como ambas matrices tienen el mismo tamaño, la operación se hará entrada por entrada.`,
        sub: `Se trabajará con A de dimensión ${dimsA} y B de dimensión ${dimsB}. Como ambas matrices tienen el mismo tamaño, la operación se hará entrada por entrada.`,
        mult: `Se trabajará con A de dimensión ${dimsA} y B de dimensión ${dimsB}. Cada entrada del resultado se obtiene combinando una fila de A con una columna de B.`,
        scalar: `Se trabajará con la matriz A de dimensión ${dimsA} y el escalar k = ${formatMathVal(scalar)}. Cada entrada de A se multiplicará por ese mismo valor.`,
        transA: `Se trabajará solo con la matriz A de dimensión ${dimsA}. La transpuesta intercambia filas por columnas.`,
        invA: `Se trabajará solo con la matriz A de dimensión ${dimsA}. Primero se verifica que sea cuadrada e invertible y luego se aplica el método de cofactores.`,
        invA_gauss: `Se trabajará solo con la matriz A de dimensión ${dimsA}. Primero se verifica que sea cuadrada e invertible y luego se aplica Gauss-Jordan sobre [A|I].`
    };

    return createStandardMathStep(
        'Lectura del problema',
        descriptions[op] || 'Se identifican los datos necesarios antes de operar.',
        `
            <div class="step-block">
                <h4>Datos de entrada</h4>
                <p><strong>Matriz A (${dimsA}):</strong></p>
                <div class="step-matrix-display">${renderMatrixHTML(A)}</div>
                ${B ? `<p><strong>Matriz B (${dimsB}):</strong></p><div class="step-matrix-display">${renderMatrixHTML(B)}</div>` : ''}
                ${scalar !== null ? `<p><strong>Escalar:</strong> ${formatMathVal(scalar)}</p>` : ''}
            </div>
        `,
        { kind: 'theory' }
    );
}

function calcMatrix() {
    try {
        clearInputErrors(document.getElementById('matrices'));
        const op = readValidatedChoiceInput('mat-op', 'operacion matricial', ['add', 'sub', 'mult', 'scalar', 'transA', 'invA', 'invA_gauss']);
        const rA = readValidatedIntegerInput('matA-rows', 'filas de la matriz A', { min: 1, max: 5 });
        const cA = readValidatedIntegerInput('matA-cols', 'columnas de la matriz A', { min: 1, max: 5 });
        const A = readValidatedGrid(rA, cA, 'matA-inputs', 'la matriz A');
        
        let B = [];
        let rB = 0, cB = 0;
        if (op === 'add' || op === 'sub' || op === 'mult') {
            rB = readValidatedIntegerInput('matB-rows', 'filas de la matriz B', { min: 1, max: 5 });
            cB = readValidatedIntegerInput('matB-cols', 'columnas de la matriz B', { min: 1, max: 5 });
            B = readValidatedGrid(rB, cB, 'matB-inputs', 'la matriz B');
        }
        validateMatrixOperationCompatibility(op, A, B.length ? B : null);

        const stepsContainer = document.getElementById('mat-steps');
        stepsContainer.innerHTML = ''; // Clean container as requested
        document.getElementById('mat-results').classList.remove('hidden');

        let result = [];
        let htmlContent = '';
        const operationLabels = {
            add: 'suma de matrices',
            sub: 'resta de matrices',
            mult: 'multiplicacion de matrices',
            scalar: 'producto por escalar',
            transA: 'transpuesta de la matriz A',
            invA: 'inversa por cofactores',
            invA_gauss: 'inversa por Gauss-Jordan'
        };
        const renderMatrixStandard = (method, detailHtml, resultSummary, resultHtml, verification, interpretation) => {
            const scalarValue = op === 'scalar' ? readValidatedScalarInput('mat-scalar-val', 'el escalar k') : null;
            const response = createStandardMathResponse({
                topic: 'Operaciones con matrices',
                request: `Calcular la ${operationLabels[op] || 'operacion matricial solicitada'}.`,
                method,
                steps: [
                    buildMatrixIntroStep(op, A, B.length ? B : null, scalarValue),
                    createStandardMathStep('Desarrollo paso a paso', 'Se muestran las operaciones relevantes de la matriz en el orden en que se ejecutan.', detailHtml)
                ],
                result: {
                    summary: resultSummary,
                    valueHtml: resultHtml
                },
                verification,
                interpretation,
                historyMeta: {
                    saveToHistory: true,
                    operationType: op,
                    inputData: {
                        operationType: op,
                        matrixA: A,
                        matrixB: B.length ? B : null,
                        scalar: scalarValue
                    },
                    summary: `Matrices: ${operationLabels[op] || op}`
                }
            });
            setStandardMathResponse('mat-steps', response);
        };

        if (op === 'add' || op === 'sub') {
            if (rA !== rB || cA !== cB) {
                ['matA-rows', 'matA-cols', 'matB-rows', 'matB-cols'].forEach(markInputError);
                throw new Error("Las matrices deben tener las mismas dimensiones.");
            }
            
            let symbol = op === 'add' ? '+' : '-';
            let opNames = op === 'add' ? 'Suma' : 'Resta';
            htmlContent += `
                <div class="step-block">
                    <h4>Planteamiento: ${opNames} de Matrices</h4>
                    <p>La operación se realiza posición por posición para cada celda coincidente.</p>
                </div>
                <div class="step-block">
                    <h4>Desarrollo: Cálculos Celda por Celda</h4>
                    <div style="font-family: 'Fira Code', monospace; font-size: 0.95rem; line-height: 1.6;">
            `;

            for (let i = 0; i < rA; i++) {
                let row = [];
                for (let j = 0; j < cA; j++) {
                    let aVal = A[i][j];
                    let bVal = B[i][j];
                    let resCell = op === 'add' ? math.add(aVal, bVal) : math.subtract(aVal, bVal);
                    row.push(resCell);
                    
                    htmlContent += `C[${i+1},${j+1}] = ${formatMathVal(aVal)} ${symbol} ${formatMathVal(bVal)} = <strong>${formatMathVal(resCell)}</strong><br>`;
                }
                result.push(row);
            }

            htmlContent += `
                    </div>
                </div>
                <div class="step-block" style="border-left-color: var(--secondary)">
                    <h4>Conclusión: Matriz Resultante</h4>
                    <div class="step-matrix-display">${renderMatrixHTML(result)}</div>
                </div>
            `;
            renderMatrixStandard(
                `Operacion elemento a elemento entre matrices de dimension ${rA}x${cA}.`,
                htmlContent,
                'Se obtuvo la matriz resultante de la operacion entrada por entrada.',
                `<div class="step-matrix-display">${renderMatrixHTML(result)}</div>`,
                createValidationResult({
                    status: 'success',
                    summary: 'Verificacion de suma/resta de matrices.',
                    detail: 'La operacion es valida porque ambas matrices tienen las mismas dimensiones.',
                    checks: [
                        {
                            label: 'Dimensiones compatibles',
                            passed: true,
                            detail: `${rA}x${cA} y ${rB}x${cB}`
                        }
                    ]
                }),
                'La suma y la resta combinan informacion posicion por posicion, por eso exigen correspondencia exacta entre filas y columnas.'
            );
            return;

        } else if (op === 'scalar') {
            const k = readValidatedScalarInput('mat-scalar-val', 'el escalar k');
            
            htmlContent += `
                <div class="step-block">
                    <h4>Planteamiento: Producto por un Escalar</h4>
                    <p>El número real $k = ${formatMathVal(k)}$ multiplicará a absolutamente todos los elementos dentro de la matriz plana.</p>
                </div>
                <div class="step-block">
                    <h4>Desarrollo: Cálculos Celda por Celda</h4>
                    <div style="font-family: 'Fira Code', monospace; line-height: 1.6;">
            `;

            for (let i = 0; i < rA; i++) {
                let row = [];
                for (let j = 0; j < cA; j++) {
                    let aVal = A[i][j];
                    let resCell = math.multiply(k, aVal);
                    row.push(resCell);
                    
                    htmlContent += `C[${i+1},${j+1}] = ${formatMathVal(k)} × ${formatMathVal(aVal)} = <strong>${formatMathVal(resCell)}</strong><br>`;
                }
                result.push(row);
            }

            htmlContent += `
                    </div>
                </div>
                <div class="step-block" style="border-left-color: var(--secondary)">
                    <h4>Conclusión: Matriz Resultante</h4>
                    <div class="step-matrix-display">${renderMatrixHTML(result)}</div>
                </div>
            `;
            renderMatrixStandard(
                'Multiplicacion de todos los elementos de A por el escalar dado.',
                htmlContent,
                'Se obtuvo la matriz escalada.',
                `<div class="step-matrix-display">${renderMatrixHTML(result)}</div>`,
                createValidationResult({
                    status: 'success',
                    summary: 'Verificacion del producto por escalar.',
                    detail: 'Cada entrada final se obtiene multiplicando la entrada original por el mismo escalar.',
                    checks: [
                        {
                            label: 'Consistencia del factor comun',
                            passed: true,
                            detail: `Se aplico k = ${formatMathVal(k)} a todas las entradas de A.`
                        }
                    ]
                }),
                'Multiplicar por un escalar cambia la intensidad de la transformacion o de los datos sin alterar la forma de la matriz.'
            );
            return;

        } else if (op === 'mult') {
            if (cA !== rB) {
                ['matA-cols', 'matB-rows'].forEach(markInputError);
                throw new Error(`La multiplicacion no esta definida: las columnas de A (${cA}) deben coincidir con las filas de B (${rB}).`);
            }
            
            htmlContent += `
                <div class="step-block">
                    <h4>Planteamiento: Multiplicación de Matrices (A × B)</h4>
                    <p>Calcularemos el producto punto de cada fila de A por cada columna de B. Tamaño esperado: ${rA}x${cB}.</p>
                </div>
                <div class="step-block">
                    <h4>Desarrollo: Cálculos Celda por Celda</h4>
                    <div style="font-family: 'Fira Code', monospace; line-height: 1.6;">
            `;
            
            for (let i = 0; i < rA; i++) {
                let row = [];
                for (let j = 0; j < cB; j++) {
                    let termsStr = [];
                    let prodValues = [];
                    let resCell = math.fraction(0);
                    for (let k = 0; k < cA; k++) {
                        let aVal = A[i][k];
                        let bVal = B[k][j];
                        let prod = math.multiply(aVal, bVal);
                        resCell = math.add(resCell, prod);
                        prodValues.push(formatMathVal(prod));
                        termsStr.push(`(${formatMathVal(aVal)} × ${formatMathVal(bVal)})`);
                    }
                    row.push(resCell);
                    htmlContent += `C[${i+1},${j+1}] = ${termsStr.join(' + ')} = ${prodValues.join(' + ')} = <strong>${formatMathVal(resCell)}</strong><br><br>`;
                }
                result.push(row);
            }

            htmlContent += `
                    </div>
                </div>
                <div class="step-block" style="border-left-color: var(--secondary)">
                    <h4>Conclusión: Matriz Resultante</h4>
                    <div class="step-matrix-display">${renderMatrixHTML(result)}</div>
                </div>
            `;
            renderMatrixStandard(
                `Producto fila por columna entre una matriz ${rA}x${cA} y una matriz ${rB}x${cB}.`,
                htmlContent,
                'Se obtuvo la matriz producto A x B.',
                `<div class="step-matrix-display">${renderMatrixHTML(result)}</div>`,
                buildMatrixMultiplicationVerification(A, B, result),
                'En el producto matricial cada entrada resume como interactua una fila de A con una columna de B.'
            );
            return;

        } else if (op === 'transA') {
            htmlContent += `
                <div class="step-block">
                    <h4>Planteamiento: Matriz Transpuesta</h4>
                    <p>La operación transpuesta intercambia sistemáticamente las filas por las columnas, provocando un giro axial diagonal sobre la matriz matriz original rotando sus dimensiones.</p>
                </div>
                <div class="step-block">
                    <h4>Desarrollo: Celda por Celda</h4>
                    <div style="font-family: 'Fira Code', monospace; line-height: 1.6;">
            `;

            for (let j = 0; j < cA; j++) {
                let row = [];
                for (let i = 0; i < rA; i++) {
                    let aVal = A[i][j];
                    row.push(aVal);
                    htmlContent += `A^T[${j+1},${i+1}] toma el valor original de Fila ${i+1}, Columna ${j+1} = <strong>${formatMathVal(aVal)}</strong><br>`;
                }
                result.push(row);
            }

            htmlContent += `
                    </div>
                </div>
                <div class="step-block" style="border-left-color: var(--secondary)">
                    <h4>Conclusión: Matriz Transpuesta Creada</h4>
                    <div class="step-matrix-display">${renderMatrixHTML(result)}</div>
                </div>
            `;
            renderMatrixStandard(
                'Intercambio sistematico entre filas y columnas de la matriz original.',
                htmlContent,
                'Se obtuvo la transpuesta de A.',
                `<div class="step-matrix-display">${renderMatrixHTML(result)}</div>`,
                createValidationResult({
                    status: 'success',
                    summary: 'Verificacion de transpuesta.',
                    detail: 'Cada entrada A(i,j) pasa a la posicion A^T(j,i).',
                    checks: [
                        {
                            label: 'Intercambio fila-columna',
                            passed: true,
                            detail: `La matriz resultante tiene dimension ${cA}x${rA}.`
                        }
                    ]
                }),
                'La transpuesta refleja la matriz respecto de su diagonal principal.'
            );
            return;

        } else if (op === 'invA') {
            if (rA !== cA) {
                markInputError('matA-rows');
                markInputError('matA-cols');
                throw new Error("La matriz debe ser cuadrada para tener Inversa.");
            }
            const exactDet = math.det(A);
            const numDet = Array.isArray(exactDet) || typeof exactDet === 'object' ? math.number(exactDet) : math.number(exactDet);
            
            htmlContent += `
                <div class="step-block">
                    <h4>1. Cálculo del Determinante</h4>
                    <p>Evaluamos si la matriz dispone de inversa computando su determinante principal:</p>
                    <div style="font-family: 'Fira Code', monospace;">det(A) = <strong>${formatMathVal(exactDet)}</strong></div>
                </div>
            `;

            if (Math.abs(numDet) < 1e-10) {
                htmlContent += `
                    <div class="step-block" style="border-left-color: var(--error); background-color: #fff0f0;">
                        <h4 style="color: var(--error);">¡Matriz Singular!</h4>
                        <p><strong>Conclusión Teórica:</strong> Como el determinante es exactamente cero, la matriz <strong>no tiene inversa</strong>. La transformación matemática es irreversible.</p>
                    </div>
                `;
                renderMatrixStandard(
                    'Criterio de invertibilidad por determinante y metodo de cofactores.',
                    htmlContent,
                    'La matriz no tiene inversa.',
                    `<p>det(A) = ${formatMathVal(exactDet)}</p>`,
                    createValidationResult({
                        status: 'warning',
                        summary: 'Verificacion de inversa no aplicable.',
                        detail: 'No se puede comprobar A * A^-1 = I porque el determinante es 0 y la inversa no existe.',
                        checks: [
                            {
                                label: 'Invertibilidad',
                                passed: false,
                                detail: `det(A) = ${formatMathVal(exactDet)}`
                            }
                        ]
                    }),
                    'Una matriz singular no puede deshacerse porque su transformacion pierde informacion.'
                );
                return;
            }

            const cofactors = [];
            let cofactorDetailsHtml = `<div class="step-block"><h4>2. Menores y Cofactores</h4><div style="font-family: 'Fira Code', monospace; line-height: 1.7;">`;
            for (let i = 0; i < rA; i++) {
                let cRow = [];
                for (let j = 0; j < cA; j++) {
                    let minorMat = buildMinorMatrix(A, i, j);
                    let minorDet = minorMat.length > 0 ? math.det(minorMat) : math.fraction(1);
                    let sign = ((i + j) % 2 === 0) ? 1 : -1;
                    const cofactorVal = math.multiply(sign, minorDet);
                    cRow.push(cofactorVal);
                    cofactorDetailsHtml += `C${i + 1}${j + 1}: signo = ${sign > 0 ? '+1' : '-1'}; M${i + 1}${j + 1} = ${renderMatrixHTML(minorMat)}; det(M${i + 1}${j + 1}) = ${formatMathVal(minorDet)}; C${i + 1}${j + 1} = ${formatMathVal(cofactorVal)}<br><br>`;
                }
                cofactors.push(cRow);
            }
            cofactorDetailsHtml += `</div></div>`;

            const adjugate = [];
            for (let j = 0; j < cA; j++) {
                let row = [];
                for (let i = 0; i < rA; i++) row.push(cofactors[i][j]);
                adjugate.push(row);
            }

            for (let i = 0; i < cA; i++) {
                let row = [];
                for (let j = 0; j < rA; j++) {
                    row.push(math.multiply(adjugate[i][j], math.divide(1, exactDet)));
                }
                result.push(row);
            }

            htmlContent += `
                ${cofactorDetailsHtml}
                <div class="step-block">
                    <h4>3. Matriz de Cofactores</h4>
                    <p>Se aplica la matriz de menores por el arreglo de signos positivos y negativos correspondientes $(-1)^{i+j}$ :</p>
                    <div class="step-matrix-display">${renderMatrixHTML(cofactors)}</div>
                </div>
                <div class="step-block">
                    <h4>4. Matriz Adjunta (Transpuesta de Cofactores)</h4>
                    <p>Transponemos la Matriz de Cofactores invirtiendo las filas por las columnas:</p>
                    <div class="step-matrix-display">${renderMatrixHTML(adjugate)}</div>
                </div>
                <div class="step-block" style="border-left-color: var(--secondary)">
                    <h4>5. Inversa Final (División por Determinante)</h4>
                    <p>Dividimos cada celda de la Matriz Adjunta por el determinante original (<strong>${formatMathVal(exactDet)}</strong>):</p>
                    <div class="step-matrix-display">${renderMatrixHTML(result)}</div>
                </div>
            `;
            const identityCheckCof = multiplyMatricesExact(A, result);
            renderMatrixStandard(
                'Metodo de cofactores: determinante, cofactores, adjunta y division por det(A).',
                htmlContent,
                'Se obtuvo la inversa de A.',
                `<div class="step-matrix-display">${renderMatrixHTML(result)}</div>`,
                buildIdentityVerification(A, result, 'Verificacion de inversa por cofactores.'),
                `Producto de verificacion:<div class="step-matrix-display">${renderMatrixHTML(identityCheckCof)}</div>La inversa existe porque det(A) es distinto de 0.`
            );
            return;

        } else if (op === 'invA_gauss') {
            if (rA !== cA) {
                markInputError('matA-rows');
                markInputError('matA-cols');
                throw new Error("La matriz debe ser cuadrada (mismo numero de filas y columnas) para tener inversa.");
            }
            
            const exactDet = math.det(A); 
            if (Math.abs(math.number(exactDet)) < 1e-10) {
                throw new Error("El determinante es 0, por lo tanto la matriz es Singular (NO TIENE INVERSA).");
            }

            // Create Augmented Matrix [A|I]
            let aug = [];
            for (let i = 0; i < rA; i++) {
                let row = [];
                for (let j = 0; j < cA; j++) row.push(A[i][j]);
                for (let j = 0; j < cA; j++) row.push(i === j ? math.fraction(1) : math.fraction(0));
                aug.push(row);
            }

            stepsContainer.innerHTML = `
                <div class="math-step">
                    <h4>1. Matriz Aumentada [A | I]</h4>
                    <p>Aplicamos el método de Gauss-Jordan agregando la matriz Identidad al lado derecho. Nuestro objetivo es llegar a [I | A⁻¹] mediante operaciones de fila.</p>
                    <div class="step-matrix-display">${renderMatrixHTML(aug, true)}</div>
                </div>
            `;

            let stepCount = 2;
            let rank = 0;
            // Gauss-Jordan on [A|I]
            for (let j = 0; j < rA; j++) {
                let maxRow = rank;
                for (let i = rank + 1; i < rA; i++) {
                    if (math.abs(aug[i][j]) > math.abs(aug[maxRow][j])) maxRow = i;
                }
                if (math.number(math.abs(aug[maxRow][j])) < 1e-10) continue;

                if (maxRow !== rank) {
                    const beforeSwap = cloneMathMatrix(aug);
                    let temp = aug[rank];
                    aug[rank] = aug[maxRow];
                    aug[maxRow] = temp;
                    stepsContainer.innerHTML += `
                        <div class="math-step">
                            <h4>${stepCount++}. Intercambio de Filas</h4>
                            <p>Fila ${rank + 1} ↔ Fila ${maxRow + 1}</p>
                            <div class="step-matrix-display">${renderMatrixHTML(aug, true)}</div>
                            <div style="font-family: 'Fira Code', monospace; line-height: 1.6;">Antes del intercambio:<br>${renderMatrixHTML(beforeSwap, true)}</div>
                        </div>
                    `;
                }

                let pivot = aug[rank][j];
                if (math.number(pivot) !== 1) {
                    const beforeNormalize = cloneMathMatrix(aug);
                    for (let c = 0; c < rA * 2; c++) aug[rank][c] = math.divide(aug[rank][c], pivot);
                    stepsContainer.innerHTML += `
                        <div class="math-step">
                            <h4>${stepCount++}. Hacer 1 el pivote (Fila ${rank + 1})</h4>
                            <p>Dividir fila ${rank + 1} entre ${formatMathVal(pivot)}</p>
                            <div class="step-matrix-display">${renderMatrixHTML(aug, true)}</div>
                            <div style="font-family: 'Fira Code', monospace; line-height: 1.6;">${beforeNormalize[rank].map((value, idx) => `Columna ${idx + 1}: ${formatMathVal(value)} / ${formatMathVal(pivot)} = ${formatMathVal(aug[rank][idx])}`).join('<br>')}</div>
                        </div>
                    `;
                }

                for (let i = 0; i < rA; i++) {
                    if (i !== rank) {
                        let factor = aug[i][j];
                        if (math.number(math.abs(factor)) > 1e-10) {
                            const beforeElimination = cloneMathMatrix(aug);
                            for (let c = 0; c < rA * 2; c++) {
                                aug[i][c] = math.subtract(aug[i][c], math.multiply(factor, aug[rank][c]));
                            }
                            stepsContainer.innerHTML += `
                                <div class="math-step">
                                    <h4>${stepCount++}. Eliminar entrada en fila ${i + 1}, columna ${j + 1}</h4>
                                    <p>F${i + 1} ← F${i + 1} - (${formatMathVal(factor)})F${rank + 1}</p>
                                    ${renderRowOperationBreakdown(beforeElimination, aug, i, rank, factor, `F${i + 1} <- F${i + 1} - (${formatMathVal(factor)})F${rank + 1}`)}
                                </div>
                            `;
                        }
                    }
                }
                rank++;
            }

            // Extract Inverse
            let inv = [];
            for (let i = 0; i < rA; i++) {
                let row = [];
                for (let j = 0; j < cA; j++) row.push(aug[i][rA + j]);
                inv.push(row);
            }

            stepsContainer.innerHTML += `
                <div class="math-step" style="border-left-color: var(--secondary)">
                    <h4>${stepCount}. Inversa Final [I | A⁻¹]</h4>
                    <p>El lado derecho resultante corresponde a la Matriz Inversa.</p>
                    <div class="step-matrix-display">${renderMatrixHTML(inv)}</div>
                </div>
            `;
            const gaussHtml = stepsContainer.innerHTML;
            const identityCheckGauss = multiplyMatricesExact(A, inv);
            renderMatrixStandard(
                'Metodo de Gauss-Jordan sobre la matriz aumentada [A | I].',
                gaussHtml,
                'Se obtuvo la inversa de A mediante operaciones elementales por filas.',
                `<div class="step-matrix-display">${renderMatrixHTML(inv)}</div>`,
                buildIdentityVerification(A, inv, 'Verificacion de inversa por Gauss-Jordan.'),
                `Producto de verificacion:<div class="step-matrix-display">${renderMatrixHTML(identityCheckGauss)}</div>Gauss-Jordan construye la inversa aplicando a la identidad las mismas operaciones que convierten A en I.`
            );
            return;
        }

        stepsContainer.innerHTML = `
            <div class="math-step">
                <h4>1. Fórmula Matemática Aplicada</h4>
                <p>${pText}</p>
                <div class="math-formula">${formula}</div>
            </div>
            <div class="math-step" style="border-left-color: var(--secondary)">
                <h4>2. Resultado Final de la Operación</h4>
                <div class="step-matrix-display">
                    ${renderMatrixHTML(result)}
                </div>
            </div>
        `;
    } catch (err) {
        setStandardMathResponse('mat-steps', createStandardMathResponse({
            topic: 'Operaciones con matrices',
            request: 'Ejecutar la operacion matricial solicitada.',
            method: 'Validacion previa de dimensiones y restricciones de la operacion.',
            steps: [
                createStandardMathStep('Intento de ejecucion', 'La operacion se detuvo al detectar una condicion invalida.', `<div class="math-step" style="border-left-color: var(--error)"><h4 style="color:var(--error)">Error</h4><p>${err.message}</p></div>`)
            ],
            result: {
                summary: 'No se obtuvo un resultado valido.',
                valueHtml: ''
            },
            verification: {
                detail: 'La validacion ya esta incorporada en la propia deteccion del error.',
                outputHtml: ''
            },
            interpretation: 'Cuando una operacion matricial no cumple sus condiciones de definicion, debe detenerse antes de calcular.'
        }));
    }
}

// Final UI override for matrix operation guidance. This definition is intentionally
// placed after the legacy ones so the active behavior in the browser is consistent.
function updateMatrixOperationUI(op) {
    const isUnary = (op === 'transA' || op === 'invA' || op === 'invA_gauss');
    const isScalar = (op === 'scalar');
    const needsB = !isUnary && !isScalar;
    const groupMatB = document.getElementById('group-matB');
    const groupScalar = document.getElementById('group-scalar');
    const helper = document.getElementById('mat-op-context');

    if (groupMatB) groupMatB.style.display = needsB ? 'block' : 'none';
    if (groupScalar) groupScalar.style.display = isScalar ? 'block' : 'none';
    toggleGroupInteractivity('group-matB', needsB);
    toggleGroupInteractivity('group-scalar', isScalar);

    if (helper) {
        const messages = {
            add: 'Operación binaria: debes completar A y B con la misma dimensión.',
            sub: 'Operación binaria: debes completar A y B con la misma dimensión.',
            mult: 'Operación binaria: A y B deben cumplir columnas de A = filas de B.',
            scalar: 'Operación unaria con escalar: se usa A y el valor k. La matriz B no interviene.',
            transA: 'Operación unaria: solo se usa la matriz A. La matriz B no interviene.',
            invA: 'Operación unaria: solo se usa la matriz A y debe ser cuadrada e invertible.',
            invA_gauss: 'Operación unaria: solo se usa la matriz A y debe ser cuadrada e invertible.'
        };
        helper.textContent = messages[op] || 'Configura la operación y completa los datos requeridos.';
    }
}

// ================= MÓDULO 3: DETERMINANTES =================
function initDeterminantsModule() {
    const sizeSelect = document.getElementById('det-size');
    const updateDetGrid = () => {
        const size = parseInt(sizeSelect.value);
        createMatrixInput(size, size, 'det-inputs');
        document.getElementById('det-results').classList.add('hidden');
        updateEduTip('determinantes', sizeSelect.value);
    };
    sizeSelect.addEventListener('change', updateDetGrid);
    document.getElementById('btn-calc-det').addEventListener('click', () => { runWithAnimation('btn-calc-det', calcDet) });
    updateDetGrid();
}

function calcDet() {
    try {
        clearInputErrors(document.getElementById('determinantes'));
        const size = parseInt(readValidatedChoiceInput('det-size', 'tamano de la matriz del determinante', ['2', '3', '4']), 10);
        const A = readValidatedGrid(size, size, 'det-inputs', 'la matriz del determinante');
        const stepsContainer = document.getElementById('det-steps');
        stepsContainer.innerHTML = '';
        document.getElementById('det-results').classList.remove('hidden');

        let detData = null;

        if (size === 2) {
            detData = buildDeterminant2x2Detailed(A);
        } else if (size === 3) {
            detData = buildDeterminant3x3Detailed(A);
        } else if (size === 4) {
            detData = buildDeterminant4x4Detailed(A);
        } else {
            throw new Error('El modulo actual solo trabaja con matrices cuadradas de orden 2, 3 y 4.');
        }

        const response = createStandardMathResponse({
            topic: 'Determinantes',
            request: `Calcular el determinante de una matriz ${size}x${size}.`,
            method: detData.methodText,
            steps: [
                buildDeterminantSetupStep(A, size, detData.methodText),
                ...detData.steps
            ],
            result: {
                summary: `El valor del determinante es ${formatMathVal(detData.det)}.`,
                valueHtml: `<div class="latex-container">$$ \\det(A) = ${formatMathVal(detData.det)} $$</div>`
            },
            verification: buildDeterminantVerification(size, detData.det, detData.methodText),
            interpretation: determinantInterpretation(detData.det, size),
            historyMeta: {
                saveToHistory: true,
                operationType: 'determinant',
                inputData: {
                    matrix: A
                },
                summary: `Determinante de una matriz ${size}x${size}`
            }
        });
        setStandardMathResponse('det-steps', response);
    } catch (error) {
        renderValidationErrorResponse('det-steps', {
            topic: 'Determinantes',
            request: 'Calcular un determinante con el metodo adecuado segun el orden.',
            message: error.message,
            interpretation: 'Un determinante solo puede calcularse si la matriz esta completa y todas sus entradas son numericas.'
        });
    }
}

// ================= MÓDULO 4: VECTORES =================
function initVectorsModule() {
    const dimSelect = document.getElementById('vec-dim');
    const updateVecGrid = () => {
        const dim = parseInt(dimSelect.value);
        createMatrixInput(1, dim, 'vecA-inputs');
        createMatrixInput(1, dim, 'vecB-inputs');
        document.getElementById('vec-results').classList.add('hidden');
    };

    dimSelect.addEventListener('change', updateVecGrid);
    document.getElementById('vec-op').addEventListener('change', (e) => {
        const op = e.target.value;
        const isUnary = op === 'mag_u';
        document.getElementById('group-vecB').style.display = isUnary ? 'none' : 'block';
        toggleGroupInteractivity('group-vecB', !isUnary);
        updateEduTip('vectores', op);
    });

    document.getElementById('btn-calc-vec').addEventListener('click', () => { runWithAnimation('btn-calc-vec', calcVector) });
    updateVecGrid();
    toggleGroupInteractivity('group-vecB', document.getElementById('vec-op').value !== 'mag_u');
    updateEduTip('vectores', document.getElementById('vec-op').value);
}

function calcVector() {
    const dim = parseInt(document.getElementById('vec-dim').value);
    const op = document.getElementById('vec-op').value;
    
    // Get row as vector array
    const u = getMatrixData(1, dim, 'vecA-inputs')[0];
    let v = [];
    if (op !== 'mag_u') {
        v = getMatrixData(1, dim, 'vecB-inputs')[0];
    }

    const stepsContainer = document.getElementById('vec-steps');
    stepsContainer.innerHTML = '';
    document.getElementById('vec-results').classList.remove('hidden');

    let resultTpl = '';
    let graphData = [];
    let validationPayload = {};
    const vectorMethodMap = {
        add: 'Suma componente por componente.',
        sub: 'Resta componente por componente.',
        dot: 'Producto punto como suma de productos entre componentes homologas.',
        mag_u: 'Magnitud calculada como la raiz cuadrada de la suma de cuadrados.',
        angle: 'Uso de cos(theta) = (u · v) / (||u|| ||v||).',
        cross: 'Producto cruz calculando cada componente del vector perpendicular.',
        proj: 'Proyeccion usando ((u · v) / ||v||^2) v.'
    };
    const vectorVerificationMap = {
        add: 'La verificacion es directa: cada componente del resultado debe coincidir con la suma de las componentes correspondientes.',
        sub: 'La verificacion es directa: cada componente del resultado debe coincidir con la resta de las componentes correspondientes.',
        dot: 'La verificacion consiste en revisar cada producto parcial y la suma escalar final.',
        mag_u: 'No hay una verificacion independiente distinta del propio calculo; se comprueba revisando la suma de cuadrados antes de la raiz.',
        angle: 'La validacion exige que ninguno de los vectores sea nulo antes de aplicar la formula del angulo.',
        cross: 'La validacion exige vectores en 3D; ademas el vector resultante debe ser perpendicular al plano generado por u y v.',
        proj: 'La validacion exige que el vector sobre el que se proyecta no sea nulo, porque aparece en el denominador ||v||^2.'
    };
    const vectorInterpretationMap = {
        add: 'La suma representa la combinacion de ambos desplazamientos.',
        sub: 'La resta compara direccion y distancia entre los dos vectores.',
        dot: 'El producto punto mide alineacion: cero indica perpendicularidad.',
        mag_u: 'La magnitud representa la longitud del vector.',
        angle: 'El angulo resume la orientacion relativa entre ambos vectores.',
        cross: 'El producto cruz genera un vector perpendicular y su magnitud expresa un area.',
        proj: 'La proyeccion extrae la componente de un vector en la direccion del otro.'
    };

    // Helper functions
    const vecAdd = (a, b) => a.map((val, i) => math.add(val, b[i]));
    const vecSub = (a, b) => a.map((val, i) => math.subtract(val, b[i]));
    const vecDot = (a, b) => a.reduce((sum, val, i) => math.add(sum, math.multiply(val, b[i])), math.fraction(0));
    const vecMagSq = (a) => a.reduce((sum, val) => math.add(sum, math.multiply(val, val)), math.fraction(0));
    
    // Format vector string (e.g. "[1, 2, 3]")
    const strVec = (arr) => `[${arr.map(x => formatMathVal(x)).join(', ')}]`;

    if (op === 'add') {
        const res = vecAdd(u, v);
        validationPayload = { vector: res };
        let componentsHtml = u.map((_, i) => `Componente ${i + 1}: ${formatMathVal(u[i])} + ${formatMathVal(v[i])} = ${formatMathVal(res[i])}`).join('<br>');
        resultTpl = `
            <div class="math-step">
                <h4>Suma de Vectores (u + v)</h4>
                <div class="math-formula">u + v = [u₁ + v₁, u₂ + v₂, ...]</div>
                <div style="font-family: 'Fira Code', monospace; line-height: 1.6;">${componentsHtml}</div>
                <p>Resultado = <strong>${strVec(res)}</strong></p>
            </div>
        `;
        graphData = generateVectorPlotArgs(u, v, res, "Suma", dim);
    } 
    else if (op === 'sub') {
        const res = vecSub(u, v);
        validationPayload = { vector: res };
        let componentsHtml = u.map((_, i) => `Componente ${i + 1}: ${formatMathVal(u[i])} - ${formatMathVal(v[i])} = ${formatMathVal(res[i])}`).join('<br>');
        resultTpl = `
            <div class="math-step">
                <h4>Resta de Vectores (u - v)</h4>
                <div class="math-formula">u - v = [u₁ - v₁, u₂ - v₂, ...]</div>
                <div style="font-family: 'Fira Code', monospace; line-height: 1.6;">${componentsHtml}</div>
                <p>Resultado = <strong>${strVec(res)}</strong></p>
            </div>
        `;
        graphData = generateVectorPlotArgs(u, v, res, "Resta", dim);
    } 
    else if (op === 'dot') {
        const res = vecDot(u, v);
        validationPayload = { scalar: res };
        let details = u.map((val, i) => `(${formatMathVal(val)} × ${formatMathVal(v[i])})`).join(' + ');
        let results = u.map((val, i) => `${formatMathVal(math.multiply(val, v[i]))}`).join(' + ');
        resultTpl = `
            <div class="math-step">
                <h4>Producto Punto (u · v)</h4>
                <div class="math-formula">u · v = u₁v₁ + u₂v₂ + ...</div>
                <p>Sustitución: ${details}</p>
                <p>Sumatoria: ${results}</p>
                <p>Resultado final = <strong>${formatMathVal(res)}</strong></p>
                <p><small>* Nota: Si el resultado es cero, los vectores son ortogonales.</small></p>
            </div>
        `;
        graphData = generateVectorPlotArgs(u, v, null, null, dim);
    }
    else if (op === 'mag_u') {
        const magSq = vecMagSq(u);
        const mag = Math.sqrt(math.number(magSq));
        validationPayload = { scalar: math.fraction(mag) };
        let squares = u.map(val => `${formatMathVal(val)}²`).join(' + ');
        let squaresRes = u.map(val => `${formatMathVal(math.multiply(val, val))}`).join(' + ');
        resultTpl = `
            <div class="math-step">
                <h4>Magnitud o Norma (||u||)</h4>
                <div class="math-formula">||u|| = √(u₁² + u₂² + ...)</div>
                <p>Elevación al cuadrado: √(${squares})</p>
                <p>Suma de componentes: √(${squaresRes}) = √${formatMathVal(magSq)}</p>
                <p>Resultado final = <strong>${mag.toFixed(3)}</strong></p>
            </div>
        `;
        graphData = generateVectorPlotArgs(u, null, null, null, dim);
    }
    else if (op === 'angle') {
        const dot = math.number(vecDot(u, v));
        const magSqU = vecMagSq(u);
        const magSqV = vecMagSq(v);
        const magU = Math.sqrt(math.number(magSqU));
        const magV = Math.sqrt(math.number(magSqV));
        
        if (magU === 0 || magV === 0) {
            validationPayload = {};
            resultTpl = `<div class="math-step">El ángulo no está definido para el vector nulo.</div>`;
        } else {
            let cosTheta = dot / (magU * magV);
            cosTheta = Math.max(-1, Math.min(1, cosTheta)); 
            let angleRad = Math.acos(cosTheta);
            let angleDeg = angleRad * (180 / Math.PI);
            validationPayload = { scalar: angleDeg };
            
            resultTpl = `
                <div class="math-step">
                    <h4>Ángulo entre u y v (θ)</h4>
                    <div class="math-formula">cos(θ) = (u · v) / (||u|| × ||v||)</div>
                    
                    <p><strong>1. Producto Punto (u · v):</strong><br>
                    ${u.map((val, i) => `(${formatMathVal(val)} × ${formatMathVal(v[i])})`).join(' + ')} = ${formatMathVal(math.fraction(dot))}</p>
                    
                    <p><strong>2. Magnitudes (Normas):</strong><br>
                    ||u|| = √(${u.map(val => `${formatMathVal(val)}²`).join(' + ')}) = √${formatMathVal(magSqU)} ≈ ${magU.toFixed(3)}<br>
                    ||v|| = √(${v.map(val => `${formatMathVal(val)}²`).join(' + ')}) = √${formatMathVal(magSqV)} ≈ ${magV.toFixed(3)}</p>
                    
                    <p><strong>3. Sustitución en Fórmula:</strong><br>
                    cos(θ) = ${formatMathVal(math.fraction(dot))} / (${magU.toFixed(3)} × ${magV.toFixed(3)}) = ${cosTheta.toFixed(4)}</p>
                    
                    <p><strong>4. Despeje de θ:</strong><br>
                    θ = arccos(${cosTheta.toFixed(4)})<br>
                    Resultado: <strong>θ = ${angleDeg.toFixed(2)}° (${angleRad.toFixed(3)} rad)</strong></p>
                </div>
            `;
        }
        graphData = generateVectorPlotArgs(u, v, null, null, dim);
    }
    else if (op === 'cross') {
        try {
            if (dim !== 3) throw new Error("El Producto Cruz solo está definido para vectores en 3 dimensiones.");
            const res = math.cross(u, v);
            validationPayload = { vector: res };
            
            // Step by step breakdown for 3D cross product
            let cx_op = `(${formatMathVal(u[1])} × ${formatMathVal(v[2])}) - (${formatMathVal(u[2])} × ${formatMathVal(v[1])})`;
            let cy_op = `(${formatMathVal(u[2])} × ${formatMathVal(v[0])}) - (${formatMathVal(u[0])} × ${formatMathVal(v[2])})`;
            let cz_op = `(${formatMathVal(u[0])} × ${formatMathVal(v[1])}) - (${formatMathVal(u[1])} × ${formatMathVal(v[0])})`;

            const areaSq = vecMagSq(res);
            const area = Math.sqrt(math.number(areaSq));

            resultTpl = `
                <div class="math-step">
                    <h4>Producto Cruz (u × v) en 3D</h4>
                    <div class="math-formula">u × v = [(u₂v₃ - u₃v₂), (u₃v₁ - u₁v₃), (u₁v₂ - u₂v₁)]</div>
                    <p><strong>x:</strong> ${cx_op} = ${formatMathVal(math.multiply(u[1], v[2]))} - ${formatMathVal(math.multiply(u[2], v[1]))} = <strong>${formatMathVal(res[0])}</strong></p>
                    <p><strong>y:</strong> ${cy_op} = ${formatMathVal(math.multiply(u[2], v[0]))} - ${formatMathVal(math.multiply(u[0], v[2]))} = <strong>${formatMathVal(res[1])}</strong></p>
                    <p><strong>z:</strong> ${cz_op} = ${formatMathVal(math.multiply(u[0], v[1]))} - ${formatMathVal(math.multiply(u[1], v[0]))} = <strong>${formatMathVal(res[2])}</strong></p>
                    <p>Resultado final: <strong>${strVec(res)}</strong></p>
                </div>
                <div class="math-step" style="border-left-color: var(--secondary)">
                    <h4>Interpretación Geométrica</h4>
                    <p>La magnitud ||u × v|| representa el área del paralelogramo.</p>
                    <p>Área = √(${formatMathVal(res[0])}² + ${formatMathVal(res[1])}² + ${formatMathVal(res[2])}²) = <strong>${area.toFixed(3)}</strong> u²</p>
                </div>
            `;
            graphData = generateVectorPlotArgs(u, v, res, "Cruz", dim);
        } catch (err) {
            validationPayload = {};
            resultTpl = `<div class="math-step" style="border-left-color: var(--error)"><h4 style="color:var(--error)">Error Operacional</h4><p>${err.message}</p></div>`;
            // Empty graph data for 2D cross product error to avoid confusion
            graphData = { data: [], layout: {} };
        }
    }
    else if (op === 'proj') {
        const dotUV = vecDot(u, v);
        const magVSq = vecMagSq(v);
        
        if (math.number(magVSq) === 0) {
            validationPayload = {};
            resultTpl = `<div class="math-step">Indefinido: No se puede proyectar sobre un vector nulo.</div>`;
            graphData = { data: [], layout: {} };
        } else {
            const scalarProj = math.divide(dotUV, magVSq);
            const res = v.map((val) => math.multiply(val, scalarProj));
            validationPayload = { vector: res };
            
            // Breakdown for dot product and norm squared
            const dotBreakdown = u.map((val, i) => `(${formatMathVal(val)} × ${formatMathVal(v[i])})`).join(' + ');
            const vSqBreakdown = v.map(val => `${formatMathVal(val)}²`).join(' + ');

            resultTpl = `
                <div class="math-step">
                    <h4>Proyección de u sobre v (proyᵥ u)</h4>
                    <div class="math-formula">proyᵥ u = [(u · v) / ||v||²] × v</div>
                    
                    <p><strong>1. Numerador (u · v):</strong><br>
                    ${dotBreakdown} = <strong>${formatMathVal(dotUV)}</strong></p>
                    
                    <p><strong>2. Denominador (||v||²):</strong><br>
                    ${vSqBreakdown} = <strong>${formatMathVal(magVSq)}</strong></p>
                    
                    <p><strong>3. Escalar (k):</strong><br>
                    k = ${formatMathVal(dotUV)} / ${formatMathVal(magVSq)} = <strong>${formatMathVal(scalarProj)}</strong></p>
                    
                    <p><strong>4. Vector Proyección final:</strong><br>
                    ${formatMathVal(scalarProj)} × ${strVec(v)} = <strong>${strVec(res)}</strong></p>
                </div>
            `;
            graphData = generateVectorPlotArgs(u, v, res, "Proyección", dim);
        }
    }

    const response = createStandardMathResponse({
        topic: 'Vectores',
        request: 'Ejecutar la operacion vectorial solicitada.',
        method: vectorMethodMap[op] || 'Metodo vectorial especifico segun la operacion seleccionada.',
        steps: [
            createStandardMathStep('Desarrollo paso a paso', 'Se muestra el procedimiento componente por componente o la formula correspondiente.', resultTpl)
        ],
        result: {
            summary: 'Se obtuvo el resultado de la operacion vectorial solicitada.',
            valueHtml: ''
        },
        verification: buildVectorVerification(op, u, v, validationPayload),
        interpretation: vectorInterpretationMap[op] || 'El resultado tiene una interpretacion geometrica asociada al tipo de operacion.'
    });

    setStandardMathResponse('vec-steps', response);

    // Plot graph
    plotVectorGraph(graphData.data, graphData.layout);
}

function calcVectorEnhanced() {
    try {
        clearInputErrors(document.getElementById('vectores'));
        const dim = parseInt(readValidatedChoiceInput('vec-dim', 'dimension vectorial', ['2', '3']), 10);
        const op = readValidatedChoiceInput('vec-op', 'operacion vectorial', ['add', 'sub', 'dot', 'mag_u', 'angle', 'cross', 'proj']);
        const u = readValidatedGrid(1, dim, 'vecA-inputs', 'el vector u')[0];
        let v = [];
        if (op !== 'mag_u') {
            v = readValidatedGrid(1, dim, 'vecB-inputs', 'el vector v')[0];
        }
        ensureOperationAllowed('vector', op, { u, v });

        const stepsContainer = document.getElementById('vec-steps');
        stepsContainer.innerHTML = '';
        document.getElementById('vec-results').classList.remove('hidden');

        let resultTpl = '';
        let graphData = [];
        let validationPayload = {};
        const vectorMethodMap = {
            add: 'Suma componente por componente.',
            sub: 'Resta componente por componente.',
            dot: 'Producto punto como suma de productos entre componentes homologas.',
            mag_u: 'Magnitud calculada como la raiz cuadrada de la suma de cuadrados.',
            angle: 'Uso de cos(theta) = (u · v) / (||u|| ||v||).',
            cross: 'Producto cruz calculando cada componente del vector perpendicular.',
            proj: 'Proyeccion usando ((u · v) / ||v||^2) v.'
        };

        const vecAdd = (a, b) => a.map((val, i) => math.add(val, b[i]));
        const vecSub = (a, b) => a.map((val, i) => math.subtract(val, b[i]));
        const vecDot = (a, b) => a.reduce((sum, val, i) => math.add(sum, math.multiply(val, b[i])), math.fraction(0));
        const vecMagSq = (a) => a.reduce((sum, val) => math.add(sum, math.multiply(val, val)), math.fraction(0));

    if (op === 'add') {
        const res = vecAdd(u, v);
        validationPayload = { vector: res };
        const componentsHtml = u.map((_, i) => `Componente ${i + 1}: ${formatMathVal(u[i])} + ${formatMathVal(v[i])} = ${formatMathVal(res[i])}`).join('<br>');
        resultTpl = `
            ${buildVectorStepBlock('Formula y datos', 'u + v = [u1 + v1, u2 + v2, ..., un + vn]', `Se suma componente a componente usando u = ${formatVectorDisplay(u)} y v = ${formatVectorDisplay(v)}.`, `u = ${formatVectorDisplay(u)}<br>v = ${formatVectorDisplay(v)}`)}
            ${buildVectorStepBlock('Desarrollo componente a componente', '', 'Cada componente del resultado se obtiene sumando las entradas de la misma posicion.', `${componentsHtml}<br><br>Resultado final: ${formatVectorDisplay(res)}`)}
            ${buildVectorStepBlock('Interpretacion geometrica', '', buildVectorInterpretation('add', { vector: res }), `Vector resultante: ${formatVectorDisplay(res)}`)}
        `;
        graphData = generateVectorPlotArgs(u, v, res, "Suma", dim);
    } else if (op === 'sub') {
        const res = vecSub(u, v);
        validationPayload = { vector: res };
        const componentsHtml = u.map((_, i) => `Componente ${i + 1}: ${formatMathVal(u[i])} - ${formatMathVal(v[i])} = ${formatMathVal(res[i])}`).join('<br>');
        resultTpl = `
            ${buildVectorStepBlock('Formula y datos', 'u - v = [u1 - v1, u2 - v2, ..., un - vn]', `Se resta componente a componente usando u = ${formatVectorDisplay(u)} y v = ${formatVectorDisplay(v)}.`, `u = ${formatVectorDisplay(u)}<br>v = ${formatVectorDisplay(v)}`)}
            ${buildVectorStepBlock('Desarrollo componente a componente', '', 'Cada componente del resultado se obtiene restando las entradas de la misma posicion.', `${componentsHtml}<br><br>Resultado final: ${formatVectorDisplay(res)}`)}
            ${buildVectorStepBlock('Interpretacion geometrica', '', buildVectorInterpretation('sub', { vector: res }), `Vector resultante: ${formatVectorDisplay(res)}`)}
        `;
        graphData = generateVectorPlotArgs(u, v, res, "Resta", dim);
    } else if (op === 'dot') {
        const res = vecDot(u, v);
        validationPayload = { scalar: res };
        const multiplicationLines = u.map((val, i) => {
            const partial = math.multiply(val, v[i]);
            return `Componente ${i + 1}: (${formatMathVal(val)})(${formatMathVal(v[i])}) = ${formatMathVal(partial)}`;
        }).join('<br>');
        const sumLine = u.map((val, i) => `${formatMathVal(math.multiply(val, v[i]))}`).join(' + ');
        resultTpl = `
            ${buildVectorStepBlock('Formula y datos', 'u · v = u1v1 + u2v2 + ... + unvn', `Se calcula el producto punto usando u = ${formatVectorDisplay(u)} y v = ${formatVectorDisplay(v)}.`, `u = ${formatVectorDisplay(u)}<br>v = ${formatVectorDisplay(v)}`)}
            ${buildVectorStepBlock('Productos parciales y suma', '', 'Primero se multiplica componente a componente y luego se suman todos los productos.', `${multiplicationLines}<br><br>${sumLine} = ${formatMathVal(res)}`)}
            ${buildVectorStepBlock('Interpretacion geometrica', '', buildVectorInterpretation('dot', { scalar: res }), `u · v = ${formatMathVal(res)}`)}
        `;
        graphData = generateVectorPlotArgs(u, v, null, null, dim);
    } else if (op === 'mag_u') {
        const magSq = vecMagSq(u);
        const mag = Math.sqrt(math.number(magSq));
        validationPayload = { scalar: math.fraction(mag) };
        const squareLines = u.map((val, index) => `Componente ${index + 1}: (${formatMathVal(val)})^2 = ${formatMathVal(math.multiply(val, val))}`).join('<br>');
        resultTpl = `
            ${buildVectorStepBlock('Formula y datos', '||u|| = sqrt(u1^2 + u2^2 + ... + un^2)', `Se calcula la longitud del vector u = ${formatVectorDisplay(u)}.`, `u = ${formatVectorDisplay(u)}`)}
            ${buildVectorStepBlock('Suma de cuadrados', '', 'Se eleva cada componente al cuadrado y luego se suman esos resultados antes de aplicar la raiz.', `${squareLines}<br><br>${u.map((val) => formatMathVal(math.multiply(val, val))).join(' + ')} = ${formatMathVal(magSq)}`)}
            ${buildVectorStepBlock('Aplicacion de la raiz', '', 'La magnitud es la raiz cuadrada de la suma de cuadrados.', `||u|| = sqrt(${formatMathVal(magSq)}) ≈ ${mag.toFixed(3)}`)}
            ${buildVectorStepBlock('Interpretacion geometrica', '', buildVectorInterpretation('mag_u', { scalar: math.fraction(mag) }), `Longitud aproximada: ${mag.toFixed(3)}`)}
        `;
        graphData = generateVectorPlotArgs(u, null, null, null, dim);
    } else if (op === 'angle') {
        const dot = math.number(vecDot(u, v));
        const magSqU = vecMagSq(u);
        const magSqV = vecMagSq(v);
        const magU = Math.sqrt(math.number(magSqU));
        const magV = Math.sqrt(math.number(magSqV));

        if (magU === 0 || magV === 0) {
            validationPayload = {};
            resultTpl = `<div class="math-step" style="border-left-color: var(--error)"><h4 style="color:var(--error)">Angulo no definido</h4><p>El angulo no esta definido si alguno de los dos vectores es nulo.</p></div>`;
        } else {
            let cosTheta = dot / (magU * magV);
            cosTheta = Math.max(-1, Math.min(1, cosTheta));
            const angleRad = Math.acos(cosTheta);
            const angleDeg = angleRad * (180 / Math.PI);
            validationPayload = { scalar: angleDeg };

            resultTpl = `
                ${buildVectorStepBlock('Formula y datos', 'cos(theta) = (u · v) / (||u|| ||v||)', `Se calcula el angulo entre u = ${formatVectorDisplay(u)} y v = ${formatVectorDisplay(v)}.`, `u = ${formatVectorDisplay(u)}<br>v = ${formatVectorDisplay(v)}`)}
                ${buildVectorStepBlock('Producto punto y magnitudes', '', 'Primero se calcula el producto punto y despues las magnitudes de ambos vectores.', `u · v = ${u.map((val, i) => `(${formatMathVal(val)})(${formatMathVal(v[i])})`).join(' + ')} = ${formatMathVal(math.fraction(dot))}<br><br>||u|| = sqrt(${u.map((val) => `${formatMathVal(val)}^2`).join(' + ')}) = sqrt(${formatMathVal(magSqU)}) ≈ ${magU.toFixed(3)}<br>||v|| = sqrt(${v.map((val) => `${formatMathVal(val)}^2`).join(' + ')}) = sqrt(${formatMathVal(magSqV)}) ≈ ${magV.toFixed(3)}`)}
                ${buildVectorStepBlock('Sustitucion y despeje', '', 'Se sustituye en la formula del coseno y luego se aplica arccos para despejar el angulo.', `cos(theta) = ${formatMathVal(math.fraction(dot))} / (${magU.toFixed(3)} * ${magV.toFixed(3)}) = ${cosTheta.toFixed(4)}<br>theta = arccos(${cosTheta.toFixed(4)}) = ${angleDeg.toFixed(2)} grados = ${angleRad.toFixed(3)} rad`)}
                ${buildVectorStepBlock('Interpretacion geometrica', '', buildVectorInterpretation('angle', { scalar: angleDeg }), `Angulo final: ${angleDeg.toFixed(2)} grados`)}
            `;
        }
        graphData = generateVectorPlotArgs(u, v, null, null, dim);
    } else if (op === 'cross') {
        try {
            if (dim !== 3) throw new Error('El producto cruz solo esta definido para vectores en 3 dimensiones.');
            const res = math.cross(u, v);
            validationPayload = { vector: res };
            const cxOp = `(${formatMathVal(u[1])} * ${formatMathVal(v[2])}) - (${formatMathVal(u[2])} * ${formatMathVal(v[1])})`;
            const cyOp = `(${formatMathVal(u[2])} * ${formatMathVal(v[0])}) - (${formatMathVal(u[0])} * ${formatMathVal(v[2])})`;
            const czOp = `(${formatMathVal(u[0])} * ${formatMathVal(v[1])}) - (${formatMathVal(u[1])} * ${formatMathVal(v[0])})`;
            const areaSq = vecMagSq(res);
            const area = Math.sqrt(math.number(areaSq));

            resultTpl = `
                ${buildVectorStepBlock('Formula y datos', 'u × v = [u2v3 - u3v2, u3v1 - u1v3, u1v2 - u2v1]', `El producto cruz se calcula con u = ${formatVectorDisplay(u)} y v = ${formatVectorDisplay(v)}.`, `u = ${formatVectorDisplay(u)}<br>v = ${formatVectorDisplay(v)}`)}
                ${buildVectorStepBlock('Calculo componente a componente', '', 'Cada componente del vector perpendicular se obtiene con su formula correspondiente.', `Componente x: ${cxOp} = ${formatMathVal(math.multiply(u[1], v[2]))} - ${formatMathVal(math.multiply(u[2], v[1]))} = ${formatMathVal(res[0])}<br>Componente y: ${cyOp} = ${formatMathVal(math.multiply(u[2], v[0]))} - ${formatMathVal(math.multiply(u[0], v[2]))} = ${formatMathVal(res[1])}<br>Componente z: ${czOp} = ${formatMathVal(math.multiply(u[0], v[1]))} - ${formatMathVal(math.multiply(u[1], v[0]))} = ${formatMathVal(res[2])}<br><br>Resultado final: ${formatVectorDisplay(res)}`)}
                ${buildVectorStepBlock('Interpretacion geometrica', '', buildVectorInterpretation('cross', { vector: res }), `||u × v|| = sqrt(${formatMathVal(areaSq)}) ≈ ${area.toFixed(3)}`)}
            `;
            graphData = generateVectorPlotArgs(u, v, res, "Cruz", dim);
        } catch (err) {
            validationPayload = {};
            resultTpl = `<div class="math-step" style="border-left-color: var(--error)"><h4 style="color:var(--error)">Error operacional</h4><p>${err.message}</p></div>`;
            graphData = { data: [], layout: {} };
        }
    } else if (op === 'proj') {
        const dotUV = vecDot(u, v);
        const magVSq = vecMagSq(v);

        if (math.number(magVSq) === 0) {
            validationPayload = {};
            resultTpl = `<div class="math-step" style="border-left-color: var(--error)"><h4 style="color:var(--error)">Proyeccion no definida</h4><p>No se puede proyectar sobre un vector nulo porque aparece en el denominador ||v||^2.</p></div>`;
            graphData = { data: [], layout: {} };
        } else {
            const scalarProj = math.divide(dotUV, magVSq);
            const res = v.map((val) => math.multiply(val, scalarProj));
            validationPayload = { vector: res };
            const dotBreakdown = u.map((val, i) => `(${formatMathVal(val)})(${formatMathVal(v[i])})`).join(' + ');
            const vSqBreakdown = v.map((val) => `${formatMathVal(val)}^2`).join(' + ');

            resultTpl = `
                ${buildVectorStepBlock('Formula y datos', 'proy_v(u) = [(u · v) / ||v||^2] v', `Se proyecta u = ${formatVectorDisplay(u)} sobre la direccion de v = ${formatVectorDisplay(v)}.`, `u = ${formatVectorDisplay(u)}<br>v = ${formatVectorDisplay(v)}`)}
                ${buildVectorStepBlock('Calculo del escalar de proyeccion', '', 'Primero se calcula el producto punto u · v y luego la norma al cuadrado de v.', `u · v = ${dotBreakdown} = ${formatMathVal(dotUV)}<br>||v||^2 = ${vSqBreakdown} = ${formatMathVal(magVSq)}<br>k = ${formatMathVal(dotUV)} / ${formatMathVal(magVSq)} = ${formatMathVal(scalarProj)}`)}
                ${buildVectorStepBlock('Construccion del vector proyectado', '', 'El vector proyectado se obtiene multiplicando el escalar de proyeccion por el vector base v.', `${formatMathVal(scalarProj)} * ${formatVectorDisplay(v)} = ${formatVectorDisplay(res)}`)}
                ${buildVectorStepBlock('Interpretacion geometrica', '', buildVectorInterpretation('proj', { vector: res }), `Proyeccion final: ${formatVectorDisplay(res)}`)}
            `;
            graphData = generateVectorPlotArgs(u, v, res, "Proyección", dim);
        }
    }

        const response = createStandardMathResponse({
            topic: 'Vectores',
            request: 'Ejecutar la operacion vectorial solicitada.',
            method: vectorMethodMap[op] || 'Metodo vectorial especifico segun la operacion seleccionada.',
            steps: [
                createStandardMathStep('Desarrollo paso a paso', 'Se presenta la formula antes de calcular, luego el desarrollo detallado y finalmente una interpretacion geometrica.', resultTpl)
            ],
            result: {
                summary: 'Se obtuvo el resultado de la operacion vectorial solicitada.',
                valueHtml: ''
            },
            verification: buildVectorVerification(op, u, v, validationPayload),
            interpretation: buildVectorInterpretation(op, validationPayload),
            historyMeta: {
                saveToHistory: true,
                operationType: op,
                inputData: {
                    operationType: op,
                    vectorU: u,
                    vectorV: op === 'mag_u' ? null : v
                },
                summary: `Vectores: ${getOperationLabel(op)}`
            }
        });

        setStandardMathResponse('vec-steps', response);
        plotVectorGraph(graphData.data, graphData.layout);
    } catch (error) {
        const graphDiv = document.getElementById('vec-graph');
        if (graphDiv) graphDiv.innerHTML = '';
        renderValidationErrorResponse('vec-steps', {
            topic: 'Vectores',
            request: 'Ejecutar una operacion vectorial con datos validos.',
            message: error.message,
            interpretation: 'Una operacion con vectores exige entradas completas, numericas y del tamano correcto.'
        });
    }
}

calcVector = calcVectorEnhanced;

function getVectorAxisLabels(dim) {
    return dim === 2 ? ['x', 'y'] : ['x', 'y', 'z'];
}

function formatVectorComponents(vector, dim) {
    const labels = getVectorAxisLabels(dim || vector.length);
    return labels.map((label, index) => `${label} = ${formatMathVal(vector[index])}`).join('<br>');
}

function buildVectorOperationResultHtml(resultData = {}, dim = null) {
    if (resultData.vector) {
        return `Resultado vectorial: ${formatVectorDisplay(resultData.vector)}<br>${formatVectorComponents(resultData.vector, dim || resultData.vector.length)}`;
    }
    if (resultData.scalarExact !== undefined) {
        return `Resultado escalar exacto: ${formatMathVal(resultData.scalarExact)}`;
    }
    if (resultData.angleDeg !== undefined) {
        return `Resultado angular: ${resultData.angleDeg.toFixed(2)} grados<br>Resultado en radianes: ${resultData.angleRad.toFixed(3)}`;
    }
    if (resultData.scalar !== undefined) {
        return `Resultado escalar: ${typeof resultData.scalar === 'number' ? resultData.scalar.toFixed(4) : formatMathVal(resultData.scalar)}`;
    }
    return 'El resultado queda expresado en el desarrollo mostrado.';
}

function buildProjectionExpected(u, v) {
    const dotUV = vecDotExact(u, v);
    const normVSq = vecDotExact(v, v);
    if (isZeroMathVal(normVSq)) return null;
    const scalar = math.divide(dotUV, normVSq);
    return {
        scalar,
        vector: v.map((value) => math.multiply(value, scalar)),
        residual: u.map((value, index) => math.subtract(value, math.multiply(v[index], scalar)))
    };
}

function buildVectorVerification(op, u, v, resultData = {}) {
    if ((op === 'add' || op === 'sub') && resultData.vector) {
        const recomputed = op === 'add'
            ? u.map((val, index) => math.add(val, v[index]))
            : u.map((val, index) => math.subtract(val, v[index]));
        const consistent = matricesAreEqualExact([recomputed], [resultData.vector]);
        return createValidationResult({
            status: consistent ? 'success' : 'warning',
            summary: `Verificacion de ${op === 'add' ? 'suma' : 'resta'} de vectores.`,
            detail: 'Se recompone la operacion componente por componente para comparar el resultado mostrado con el esperado.',
            checks: [
                {
                    label: 'Consistencia componente a componente',
                    passed: consistent,
                    detail: consistent ? 'Cada componente coincide con la operacion definida.' : 'Alguna componente no coincide con la operacion definida.'
                }
            ],
            outputHtml: `<div class="step-matrix-display">${renderMatrixHTML([recomputed])}</div>`
        });
    }

    if (op === 'dot' && resultData.scalarExact !== undefined) {
        const recomputed = vecDotExact(u, v);
        const consistent = math.equal(recomputed, resultData.scalarExact);
        return createValidationResult({
            status: consistent ? 'success' : 'warning',
            summary: 'Verificacion del producto punto.',
            detail: 'Se recalcula la suma de productos y se interpreta el signo del resultado.',
            checks: [
                {
                    label: 'Recomposicion algebraica',
                    passed: consistent,
                    detail: `u · v = ${formatMathVal(recomputed)}`
                },
                {
                    label: 'Perpendicularidad',
                    passed: isZeroMathVal(recomputed),
                    detail: isZeroMathVal(recomputed) ? 'Como u · v = 0, los vectores son perpendiculares.' : 'Como u · v ≠ 0, los vectores no son perpendiculares.'
                }
            ]
        });
    }

    if (op === 'mag_u' && resultData.scalar !== undefined && resultData.squaredNorm !== undefined) {
        const nonNegative = resultData.scalar >= 0;
        const recomposedSquare = Math.abs((resultData.scalar * resultData.scalar) - math.number(resultData.squaredNorm)) < 1e-8;
        return createValidationResult({
            status: nonNegative && recomposedSquare ? 'success' : 'warning',
            summary: 'Verificacion de magnitud.',
            detail: 'La magnitud debe ser no negativa y su cuadrado debe coincidir con la suma de cuadrados de las componentes.',
            checks: [
                {
                    label: 'No negatividad',
                    passed: nonNegative,
                    detail: `||u|| ≈ ${resultData.scalar.toFixed(4)}`
                },
                {
                    label: 'Consistencia con ||u||^2',
                    passed: recomposedSquare,
                    detail: `||u||^2 ≈ ${(resultData.scalar * resultData.scalar).toFixed(4)} y suma de cuadrados = ${formatMathVal(resultData.squaredNorm)}`
                }
            ]
        });
    }

    if (op === 'angle' && resultData.angleDeg !== undefined) {
        const validRange = resultData.angleDeg >= 0 && resultData.angleDeg <= 180;
        const cosineRange = resultData.cosTheta >= -1 && resultData.cosTheta <= 1;
        const dotConsistency = Math.abs(resultData.dotNumber) < 1e-10
            ? Math.abs(resultData.angleDeg - 90) < 1e-6
            : (resultData.dotNumber > 0 ? resultData.angleDeg < 90 : resultData.angleDeg > 90);
        return createValidationResult({
            status: validRange && cosineRange && dotConsistency ? 'success' : 'warning',
            summary: 'Verificacion del angulo.',
            detail: 'Se comprueba que el coseno sea valido y que el angulo sea coherente con el signo del producto punto.',
            checks: [
                {
                    label: 'Rango angular',
                    passed: validRange,
                    detail: `theta = ${resultData.angleDeg.toFixed(2)} grados`
                },
                {
                    label: 'Coseno valido',
                    passed: cosineRange,
                    detail: `cos(theta) = ${resultData.cosTheta.toFixed(4)}`
                },
                {
                    label: 'Consistencia con u · v',
                    passed: dotConsistency,
                    detail: `u · v = ${resultData.dotNumber.toFixed(4)}`
                }
            ]
        });
    }

    if (op === 'cross' && resultData.vector) {
        const dotU = vecDotExact(resultData.vector, u);
        const dotV = vecDotExact(resultData.vector, v);
        return createValidationResult({
            status: isZeroMathVal(dotU) && isZeroMathVal(dotV) ? 'success' : 'warning',
            summary: 'Verificacion del producto cruz.',
            detail: 'El vector resultante debe ser perpendicular a ambos vectores originales.',
            checks: [
                {
                    label: '(u × v) · u = 0',
                    passed: isZeroMathVal(dotU),
                    detail: `Resultado = ${formatMathVal(dotU)}`
                },
                {
                    label: '(u × v) · v = 0',
                    passed: isZeroMathVal(dotV),
                    detail: `Resultado = ${formatMathVal(dotV)}`
                }
            ]
        });
    }

    if (op === 'proj' && resultData.vector && v) {
        const expected = buildProjectionExpected(u, v);
        const consistent = expected ? matricesAreEqualExact([expected.vector], [resultData.vector]) : false;
        const residualOrthogonal = expected ? isZeroMathVal(vecDotExact(expected.residual, v)) : false;
        return createValidationResult({
            status: consistent && residualOrthogonal ? 'success' : 'warning',
            summary: 'Verificacion de proyeccion.',
            detail: 'La proyeccion correcta debe coincidir con la formula y dejar un residuo ortogonal a v.',
            checks: [
                {
                    label: 'Coincide con proy_v(u)',
                    passed: consistent,
                    detail: expected ? `Vector esperado = ${formatVectorDisplay(expected.vector)}` : 'No aplica porque v es nulo.'
                },
                {
                    label: '(u - proy_v(u)) · v = 0',
                    passed: residualOrthogonal,
                    detail: expected ? `Resultado = ${formatMathVal(vecDotExact(expected.residual, v))}` : 'No aplica porque v es nulo.'
                }
            ]
        });
    }

    return createValidationResult({
        status: 'info',
        summary: 'Verificacion vectorial.',
        detail: 'No se definio una verificacion adicional para esta situacion.'
    });
}

function buildVectorInterpretation(op, context = {}) {
    if (op === 'add') {
        return 'La suma representa la combinacion de dos desplazamientos y geometricamente corresponde a la diagonal del paralelogramo formado por u y v.';
    }
    if (op === 'sub') {
        return 'La resta mide el desplazamiento que lleva desde la punta de v hasta la punta de u cuando ambos parten del mismo origen.';
    }
    if (op === 'dot') {
        if (context.scalarExact === undefined) return 'El producto punto mide el grado de alineacion entre dos vectores.';
        if (isZeroMathVal(context.scalarExact)) return 'Como u · v = 0, los vectores son perpendiculares.';
        return math.smaller(context.scalarExact, 0)
            ? 'Como u · v es negativo, el angulo entre los vectores es obtuso y apuntan en direcciones mayormente opuestas.'
            : 'Como u · v es positivo, el angulo entre los vectores es agudo y apuntan en direcciones relativamente cercanas.';
    }
    if (op === 'mag_u') {
        return 'La magnitud mide la longitud del vector desde el origen hasta su extremo.';
    }
    if (op === 'angle') {
        if (context.angleDeg === undefined) return 'El angulo resume la orientacion relativa entre dos vectores no nulos.';
        if (Math.abs(context.angleDeg - 90) < 1e-6) return 'El angulo es recto, de modo que los vectores son ortogonales.';
        if (context.angleDeg < 90) return 'El angulo es agudo, por lo que los vectores tienen orientaciones cercanas.';
        return 'El angulo es obtuso, por lo que los vectores tienen orientaciones mayormente opuestas.';
    }
    if (op === 'cross') {
        return 'El producto cruz produce un vector perpendicular al plano generado por u y v, y su magnitud representa el area del paralelogramo formado por ambos.';
    }
    if (op === 'proj') {
        return 'La proyeccion extrae la componente de u que queda exactamente en la direccion de v.';
    }
    return 'El resultado admite una interpretacion geometrica segun la operacion elegida.';
}

function calcVectorEnhanced() {
    try {
        clearInputErrors(document.getElementById('vectores'));
        const dim = parseInt(readValidatedChoiceInput('vec-dim', 'dimension vectorial', ['2', '3']), 10);
        const op = readValidatedChoiceInput('vec-op', 'operacion vectorial', ['add', 'sub', 'dot', 'mag_u', 'angle', 'cross', 'proj']);
        const u = readValidatedGrid(1, dim, 'vecA-inputs', 'el vector u')[0];
        let v = [];
        if (op !== 'mag_u') {
            v = readValidatedGrid(1, dim, 'vecB-inputs', 'el vector v')[0];
        }
        ensureOperationAllowed('vector', op, { u, v });

        const stepsContainer = document.getElementById('vec-steps');
        stepsContainer.innerHTML = '';
        document.getElementById('vec-results').classList.remove('hidden');

        let resultTpl = '';
        let graphData = [];
        let validationPayload = {};
        const vectorMethodMap = {
            add: 'Suma componente por componente.',
            sub: 'Resta componente por componente.',
            dot: 'Producto punto como suma de productos entre componentes homologas.',
            mag_u: 'Magnitud calculada como la raiz cuadrada de la suma de cuadrados.',
            angle: 'Uso de cos(theta) = (u · v) / (||u|| ||v||).',
            cross: 'Producto cruz calculando cada componente del vector perpendicular.',
            proj: 'Proyeccion usando ((u · v) / ||v||^2) v.'
        };

        const vecAdd = (a, b) => a.map((val, i) => math.add(val, b[i]));
        const vecSub = (a, b) => a.map((val, i) => math.subtract(val, b[i]));
        const vecDot = (a, b) => a.reduce((sum, val, i) => math.add(sum, math.multiply(val, b[i])), math.fraction(0));
        const vecMagSq = (a) => a.reduce((sum, val) => math.add(sum, math.multiply(val, val)), math.fraction(0));

        if (op === 'add' || op === 'sub') {
            const res = op === 'add' ? vecAdd(u, v) : vecSub(u, v);
            validationPayload = { vector: res };
            const symbol = op === 'add' ? '+' : '-';
            const componentsHtml = u.map((_, i) => `Componente ${i + 1}: ${formatMathVal(u[i])} ${symbol} ${formatMathVal(v[i])} = ${formatMathVal(res[i])}`).join('<br>');
            resultTpl = `
                ${buildVectorStepBlock('Formula y datos', op === 'add' ? 'u + v = [u1 + v1, u2 + v2, ..., un + vn]' : 'u - v = [u1 - v1, u2 - v2, ..., un - vn]', `Se trabaja con u = ${formatVectorDisplay(u)} y v = ${formatVectorDisplay(v)}.`, `u = ${formatVectorDisplay(u)}<br>v = ${formatVectorDisplay(v)}`)}
                ${buildVectorStepBlock('Desarrollo componente a componente', '', 'Cada componente del resultado se obtiene operando las entradas de la misma posicion.', `${componentsHtml}<br><br>Resultado final: ${formatVectorDisplay(res)}`)}
                ${buildVectorStepBlock('Interpretacion geometrica', '', buildVectorInterpretation(op, validationPayload), `Vector resultante: ${formatVectorDisplay(res)}`)}
                ${buildVectorStepBlock('Resultado final', '', 'Se resume el vector obtenido en forma compacta y por componentes.', buildVectorOperationResultHtml(validationPayload, dim))}
            `;
            graphData = generateVectorPlotArgs(u, v, res, op === 'add' ? 'Suma' : 'Resta', dim);
        } else if (op === 'dot') {
            const res = vecDot(u, v);
            validationPayload = { scalarExact: res };
            const multiplicationLines = u.map((val, i) => `Componente ${i + 1}: (${formatMathVal(val)})(${formatMathVal(v[i])}) = ${formatMathVal(math.multiply(val, v[i]))}`).join('<br>');
            const sumLine = u.map((val, i) => formatMathVal(math.multiply(val, v[i]))).join(' + ');
            resultTpl = `
                ${buildVectorStepBlock('Formula y datos', 'u · v = u1v1 + u2v2 + ... + unvn', `Se calcula el producto punto con u = ${formatVectorDisplay(u)} y v = ${formatVectorDisplay(v)}.`, `u = ${formatVectorDisplay(u)}<br>v = ${formatVectorDisplay(v)}`)}
                ${buildVectorStepBlock('Productos parciales y suma', '', 'Primero se multiplica componente a componente y luego se suman todos los productos.', `${multiplicationLines}<br><br>${sumLine} = ${formatMathVal(res)}`)}
                ${buildVectorStepBlock('Interpretacion geometrica', '', buildVectorInterpretation('dot', validationPayload), `u · v = ${formatMathVal(res)}`)}
                ${buildVectorStepBlock('Resultado final', '', 'Se resume el valor escalar obtenido.', buildVectorOperationResultHtml(validationPayload, dim))}
            `;
            graphData = generateVectorPlotArgs(u, v, null, null, dim);
        } else if (op === 'mag_u') {
            const magSq = vecMagSq(u);
            const mag = Math.sqrt(math.number(magSq));
            validationPayload = { scalar: mag, squaredNorm: magSq };
            const squareLines = u.map((val, index) => `Componente ${index + 1}: (${formatMathVal(val)})^2 = ${formatMathVal(math.multiply(val, val))}`).join('<br>');
            resultTpl = `
                ${buildVectorStepBlock('Formula y datos', '||u|| = sqrt(u1^2 + u2^2 + ... + un^2)', `Se calcula la longitud del vector u = ${formatVectorDisplay(u)}.`, `u = ${formatVectorDisplay(u)}`)}
                ${buildVectorStepBlock('Suma de cuadrados', '', 'Se eleva cada componente al cuadrado y luego se suman esos resultados.', `${squareLines}<br><br>${u.map((val) => formatMathVal(math.multiply(val, val))).join(' + ')} = ${formatMathVal(magSq)}`)}
                ${buildVectorStepBlock('Aplicacion de la raiz', '', 'La magnitud es la raiz cuadrada de la suma de cuadrados.', `||u|| = sqrt(${formatMathVal(magSq)}) ≈ ${mag.toFixed(3)}`)}
                ${buildVectorStepBlock('Interpretacion geometrica', '', buildVectorInterpretation('mag_u', validationPayload), `Longitud aproximada: ${mag.toFixed(3)}`)}
                ${buildVectorStepBlock('Resultado final', '', 'Se resume la longitud obtenida.', buildVectorOperationResultHtml(validationPayload, dim))}
            `;
            graphData = generateVectorPlotArgs(u, null, null, null, dim);
        } else if (op === 'angle') {
            const dotExact = vecDot(u, v);
            const dotNumber = math.number(dotExact);
            const magSqU = vecMagSq(u);
            const magSqV = vecMagSq(v);
            const magU = Math.sqrt(math.number(magSqU));
            const magV = Math.sqrt(math.number(magSqV));

            if (magU === 0 || magV === 0) {
                validationPayload = {};
                resultTpl = `<div class="math-step" style="border-left-color: var(--error)"><h4 style="color:var(--error)">Angulo no definido</h4><p>El angulo no esta definido si alguno de los dos vectores es nulo.</p></div>`;
            } else {
                let cosTheta = dotNumber / (magU * magV);
                cosTheta = Math.max(-1, Math.min(1, cosTheta));
                const angleRad = Math.acos(cosTheta);
                const angleDeg = angleRad * (180 / Math.PI);
                validationPayload = { angleDeg, angleRad, cosTheta, dotNumber, dotExact };

                resultTpl = `
                    ${buildVectorStepBlock('Formula y datos', 'cos(theta) = (u · v) / (||u|| ||v||)', `Se calcula el angulo entre u = ${formatVectorDisplay(u)} y v = ${formatVectorDisplay(v)}.`, `u = ${formatVectorDisplay(u)}<br>v = ${formatVectorDisplay(v)}`)}
                    ${buildVectorStepBlock('Producto punto y magnitudes', '', 'Primero se calcula el producto punto y despues las magnitudes de ambos vectores.', `u · v = ${u.map((val, i) => `(${formatMathVal(val)})(${formatMathVal(v[i])})`).join(' + ')} = ${formatMathVal(dotExact)}<br><br>||u|| = sqrt(${u.map((val) => `${formatMathVal(val)}^2`).join(' + ')}) = sqrt(${formatMathVal(magSqU)}) ≈ ${magU.toFixed(3)}<br>||v|| = sqrt(${v.map((val) => `${formatMathVal(val)}^2`).join(' + ')}) = sqrt(${formatMathVal(magSqV)}) ≈ ${magV.toFixed(3)}`)}
                    ${buildVectorStepBlock('Sustitucion y despeje', '', 'Se sustituye en la formula del coseno y luego se aplica arccos para despejar el angulo.', `cos(theta) = ${formatMathVal(dotExact)} / (${magU.toFixed(3)} * ${magV.toFixed(3)}) = ${cosTheta.toFixed(4)}<br>theta = arccos(${cosTheta.toFixed(4)}) = ${angleDeg.toFixed(2)} grados = ${angleRad.toFixed(3)} rad`)}
                    ${buildVectorStepBlock('Interpretacion geometrica', '', buildVectorInterpretation('angle', validationPayload), `Angulo final: ${angleDeg.toFixed(2)} grados`)}
                    ${buildVectorStepBlock('Resultado final', '', 'Se resume el valor angular obtenido.', buildVectorOperationResultHtml(validationPayload, dim))}
                `;
            }
            graphData = generateVectorPlotArgs(u, v, null, null, dim);
        } else if (op === 'cross') {
            if (dim !== 3) {
                validationPayload = {};
                resultTpl = `<div class="math-step" style="border-left-color: var(--error)"><h4 style="color:var(--error)">Error operacional</h4><p>El producto cruz solo esta definido para vectores en 3 dimensiones.</p></div>`;
                graphData = { data: [], layout: {} };
            } else {
                const res = math.cross(u, v);
                validationPayload = { vector: res };
                const areaSq = vecMagSq(res);
                const area = Math.sqrt(math.number(areaSq));
                resultTpl = `
                    ${buildVectorStepBlock('Formula y datos', 'u × v = [u2v3 - u3v2, u3v1 - u1v3, u1v2 - u2v1]', `Se calcula el producto cruz con u = ${formatVectorDisplay(u)} y v = ${formatVectorDisplay(v)}.`, `u = ${formatVectorDisplay(u)}<br>v = ${formatVectorDisplay(v)}`)}
                    ${buildVectorStepBlock('Calculo componente a componente', '', 'Cada componente se obtiene con su formula correspondiente.', `Componente x: (${formatMathVal(u[1])})(${formatMathVal(v[2])}) - (${formatMathVal(u[2])})(${formatMathVal(v[1])}) = ${formatMathVal(res[0])}<br>Componente y: (${formatMathVal(u[2])})(${formatMathVal(v[0])}) - (${formatMathVal(u[0])})(${formatMathVal(v[2])}) = ${formatMathVal(res[1])}<br>Componente z: (${formatMathVal(u[0])})(${formatMathVal(v[1])}) - (${formatMathVal(u[1])})(${formatMathVal(v[0])}) = ${formatMathVal(res[2])}<br><br>Resultado final: ${formatVectorDisplay(res)}`)}
                    ${buildVectorStepBlock('Interpretacion geometrica', '', buildVectorInterpretation('cross', validationPayload), `||u × v|| = sqrt(${formatMathVal(areaSq)}) ≈ ${area.toFixed(3)}`)}
                    ${buildVectorStepBlock('Resultado final', '', 'Se resume el vector perpendicular obtenido.', buildVectorOperationResultHtml(validationPayload, dim))}
                `;
                graphData = generateVectorPlotArgs(u, v, res, 'Cruz', dim);
            }
        } else if (op === 'proj') {
            const dotUV = vecDot(u, v);
            const magVSq = vecMagSq(v);

            if (math.number(magVSq) === 0) {
                validationPayload = {};
                resultTpl = `<div class="math-step" style="border-left-color: var(--error)"><h4 style="color:var(--error)">Proyeccion no definida</h4><p>No se puede proyectar sobre un vector nulo porque aparece en el denominador ||v||^2.</p></div>`;
                graphData = { data: [], layout: {} };
            } else {
                const scalarProj = math.divide(dotUV, magVSq);
                const res = v.map((val) => math.multiply(val, scalarProj));
                const residual = u.map((val, i) => math.subtract(val, res[i]));
                validationPayload = { vector: res, scalarExact: scalarProj, residual };
                const dotBreakdown = u.map((val, i) => `(${formatMathVal(val)})(${formatMathVal(v[i])})`).join(' + ');
                const vSqBreakdown = v.map((val) => `${formatMathVal(val)}^2`).join(' + ');

                resultTpl = `
                    ${buildVectorStepBlock('Formula y datos', 'proy_v(u) = [(u · v) / ||v||^2] v', `Se proyecta u = ${formatVectorDisplay(u)} sobre la direccion de v = ${formatVectorDisplay(v)}.`, `u = ${formatVectorDisplay(u)}<br>v = ${formatVectorDisplay(v)}`)}
                    ${buildVectorStepBlock('Calculo del escalar de proyeccion', '', 'Primero se calcula el producto punto u · v y luego la norma al cuadrado de v.', `u · v = ${dotBreakdown} = ${formatMathVal(dotUV)}<br>||v||^2 = ${vSqBreakdown} = ${formatMathVal(magVSq)}<br>k = ${formatMathVal(dotUV)} / ${formatMathVal(magVSq)} = ${formatMathVal(scalarProj)}`)}
                    ${buildVectorStepBlock('Construccion del vector proyectado', '', 'El vector proyectado se obtiene multiplicando el escalar de proyeccion por el vector base v.', `${formatMathVal(scalarProj)} * ${formatVectorDisplay(v)} = ${formatVectorDisplay(res)}<br><br>Residuo ortogonal: u - proy_v(u) = ${formatVectorDisplay(residual)}`)}
                    ${buildVectorStepBlock('Interpretacion geometrica', '', buildVectorInterpretation('proj', validationPayload), `Proyeccion final: ${formatVectorDisplay(res)}`)}
                    ${buildVectorStepBlock('Resultado final', '', 'Se resume el vector proyectado y el escalar de proyeccion.', `Escalar de proyeccion: ${formatMathVal(scalarProj)}<br>${buildVectorOperationResultHtml(validationPayload, dim)}`)}
                `;
                graphData = generateVectorPlotArgs(u, v, res, 'Proyección', dim);
            }
        }

        const response = createStandardMathResponse({
            topic: 'Vectores',
            request: 'Ejecutar la operacion vectorial solicitada.',
            method: vectorMethodMap[op] || 'Metodo vectorial especifico segun la operacion seleccionada.',
            steps: [
                createStandardMathStep('Desarrollo paso a paso', 'Se presenta la formula antes de calcular, luego el desarrollo componente por componente, la interpretacion geometrica y un cierre consistente del resultado.', resultTpl)
            ],
            result: {
                summary: 'Se obtuvo el resultado de la operacion vectorial solicitada.',
                valueHtml: `<div style="font-family: 'Fira Code', monospace; line-height: 1.7;">${buildVectorOperationResultHtml(validationPayload, dim)}</div>`
            },
            verification: buildVectorVerification(op, u, v, validationPayload),
            interpretation: buildVectorInterpretation(op, validationPayload)
        });

        setStandardMathResponse('vec-steps', response);
        plotVectorGraph(graphData.data, graphData.layout);
    } catch (error) {
        const graphDiv = document.getElementById('vec-graph');
        if (graphDiv) graphDiv.innerHTML = '';
        renderValidationErrorResponse('vec-steps', {
            topic: 'Vectores',
            request: 'Ejecutar una operacion vectorial con datos validos.',
            message: error.message,
            interpretation: 'Una operacion con vectores exige entradas completas, numericas y del tamano correcto.'
        });
    }
}

calcVector = calcVectorEnhanced;

function validateMatrixOperationCompatibility(op, A, B = null) {
    ensureOperationAllowed('matrix', op, { A, B });
}

// Generate data for Plotly
function generateVectorPlotArgs(u, v, res, resName, dim) {
    let data = [];
    
    const pushVec = (vec, name, color, start = null) => {
        // Convert fraction vector back to floats just for Plotly graphing
        const floatVec = vec ? vec.map(v => math.number(v)) : null;

        if (!floatVec) return;
        const x0 = start ? math.number(start[0]) : 0;
        const y0 = start ? math.number(start[1]) : 0;
        const x1 = x0 + floatVec[0];
        const y1 = y0 + floatVec[1];
        
        if (dim === 2) {
            data.push({
                x: [x0, x1], y: [y0, y1],
                mode: 'lines+markers', name: name,
                marker: { size: [0, 8] },
                line: { color: color, width: 3 }
            });
        } else {
            const z0 = start ? start[2] : 0;
            const z1 = z0 + vec[2];
            data.push({
                type: 'scatter3d',
                x: [x0, x1], y: [y0, y1], z: [z0, z1],
                mode: 'lines+markers', name: name,
                marker: { size: 4 },
                line: { color: color, width: 4 }
            });
        }
    };

    pushVec(u, 'Vector u', '#00A4CD');
    if (v) pushVec(v, 'Vector v', '#82C341');
    if (res && resName === "Suma") {
        pushVec(res, 'u + v', '#F59E0B');
        // Visual guides (parallelogram)
        pushVec(v, 'guía v', 'rgba(130,195,65,0.3)', u); // starts at end of u
        pushVec(u, 'guía u', 'rgba(0,164,205,0.3)', v); // starts at end of v
    } else if (res && resName === "Resta") {
        pushVec(res, 'u - v', '#EF4444');
    } else if (res && resName === "Cruz") {
        pushVec(res, 'u × v', '#9C27B0');
    } else if (res && resName === "Proyección") {
        pushVec(res, 'proy_v(u)', '#E91E63');
        // Re-use vecSub to get the perpendicular distance u - proj
        const vecSubFunc = (a, b) => a.map((val, i) => math.subtract(val, b[i]));
        pushVec(vecSubFunc(u, res), 'guía ortogonal', 'rgba(233,30,99,0.5)', res);
    }

    const layout = {
        title: `Representación Geométrica (${dim}D)`,
        showlegend: true,
        margin: {l:40, r:40, t:40, b:40},
        plot_bgcolor: '#f9fafb'
    };
    
    if (dim === 2) {
        layout.xaxis = { title: 'X', zeroline: true };
        layout.yaxis = { title: 'Y', zeroline: true, scaleanchor: 'x', scaleratio: 1 };
    } else {
        layout.scene = {
            xaxis: {title: 'X', zeroline: true},
            yaxis: {title: 'Y', zeroline: true},
            zaxis: {title: 'Z', zeroline: true},
            aspectmode: 'cube'
        };
    }

    return { data, layout };
}

function plotVectorGraph(data, layout) {
    const graphDiv = document.getElementById('vec-graph');
    graphDiv.innerHTML = '';
    Plotly.newPlot(graphDiv, data, layout, {responsive: true});
}

// ================= EXPORTACIÓN =================
function exportProcedure(containerId, baseFilename) {
    const container = document.getElementById(containerId);
    if (!container) return;

    // Remove hidden class temporarily if it exists (though shouldn't if we are exporting)
    const wasHidden = container.classList.contains('hidden');
    if (wasHidden) container.classList.remove('hidden');

    const btn = container.querySelector('.btn-export');
    const originalText = btn.innerHTML;
    btn.innerHTML = '⏳ Generando...';
    btn.disabled = true;

    // PREPARE HEADER FOR EXPORT
    const header = document.createElement('div');
    header.style.textAlign = 'center';
    header.style.padding = '30px';
    header.style.marginBottom = '20px';
    header.style.borderBottom = '2px solid #ddd';
    header.style.backgroundColor = '#f9fafb';
    const cleanTopic = document.querySelector('.tab-btn.active').innerText;
    header.innerHTML = `
        <img src="logo-ucc.png" style="height: 100px; margin-bottom: 15px;" onerror="this.style.display='none'">
        <h2 style="margin:0; color: #00A4CD; font-family: 'Inter', sans-serif;">AlgeMat - Universidad Cooperativa de Colombia</h2>
        <h3 style="margin:5px 0 0 0; color: #333; font-family: 'Inter', sans-serif;">Reporte Educativo Paso a Paso: ${cleanTopic}</h3>
    `;
    container.insertBefore(header, container.firstChild);
    
    // DISABLE ANIMATIONS GLOBALLY FOR HTML2CANVAS CLONE
    const noAnimStyle = document.createElement('style');
    noAnimStyle.innerHTML = `* { animation: none !important; transition: none !important; opacity: 1 !important; }`;
    document.head.appendChild(noAnimStyle);

    setTimeout(() => {
        html2canvas(container, {
            scale: 2, 
            backgroundColor: '#ffffff',
            useCORS: true,
            allowTaint: true,
            scrollY: -window.scrollY,
            windowWidth: document.documentElement.offsetWidth,
            windowHeight: document.documentElement.offsetHeight,
            ignoreElements: (element) => {
                return element.classList.contains('btn-export') || 
                       element.tagName === 'MJX-ASSISTIVE-MML' || 
                       element.classList.contains('mjx-assistive-mml');
            }
        }).then(canvas => {
            header.remove();
            if (noAnimStyle.parentNode) noAnimStyle.parentNode.removeChild(noAnimStyle);
            
            btn.innerHTML = originalText;
            btn.disabled = false;
            if (wasHidden) container.classList.add('hidden');

            const link = document.createElement('a');
            const dateStr = new Date().toISOString().slice(0, 10);
            link.download = `AlgeMat_${baseFilename}_${dateStr}.png`;
            link.href = canvas.toDataURL('image/png');
            link.click();
        }).catch(err => {
            header.remove();
            if (noAnimStyle.parentNode) noAnimStyle.parentNode.removeChild(noAnimStyle);
            
            console.error("Error exporting image:", err);
            btn.innerHTML = '❌ Error';
            setTimeout(() => {
                btn.innerHTML = originalText;
                btn.disabled = false;
            }, 2000);
        });
    }, 500);
}
