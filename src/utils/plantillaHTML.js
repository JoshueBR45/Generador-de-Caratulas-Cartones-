import { LOGO_ANT_BASE64 } from './logoBase64.js';
import { INSTITUCION } from './constantes.js';

/**
 * Genera el HTML de UNA carátula (tabla).
 * Se usa internamente para construir las páginas con 2 carátulas cada una.
 */
function generarTablaHTML(datos) {
  const {
    nroExpedientes = '',
    fechaInicio = '',
    fechaFin = '',
  } = datos || {};

  return `
    <table class="caratula-tabla">
      <colgroup>
        <col style="width: 27%;" />
        <col style="width: 25%;" />
        <col style="width: 27%;" />
        <col style="width: 21%;" />
      </colgroup>

      <!-- Fila 1: Logo ANT + AGENCIA NACIONAL DE TRÁNSITO -->
      <tr>
        <td style="
          text-align: center;
          vertical-align: middle;
          padding: 6px 8px;
          background: #ffffff;
          height: 62px;
          -webkit-print-color-adjust: exact;
          print-color-adjust: exact;
          color-adjust: exact;
        ">
          <img
            src="${LOGO_ANT_BASE64}"
            alt="Logo ANT"
            style="
              max-width: 125px;
              max-height: 52px;
              width: auto;
              height: auto;
              display: block;
              margin: 0 auto;
              -webkit-print-color-adjust: exact;
              print-color-adjust: exact;
              color-adjust: exact;
              filter: none;
              opacity: 1;
            "
          />
        </td>
        <td colspan="3" style="
          text-align: center;
          font-size: 16pt;
          font-weight: bold;
          vertical-align: middle;
          letter-spacing: 0.2px;
          background: #ffffff;
        ">
          ${INSTITUCION.nombre}
        </td>
      </tr>

      <!-- Fila 2: Sección Documental -->
      <tr style="height: 44px;">
        <td class="lbl">Sección<br>Documental</td>
        <td colspan="3" class="val">${INSTITUCION.seccionDocumental}</td>
      </tr>

      <!-- Fila 3: Subsección Documental -->
      <tr style="height: 44px;">
        <td class="lbl">Subsección<br>documental</td>
        <td colspan="3" class="val">${INSTITUCION.subseccionDocumental}</td>
      </tr>

      <!-- Fila 4: Serie Documental / Subserie Documental -->
      <tr style="height: 50px;">
        <td class="lbl">Serie<br>Documental</td>
        <td class="val" style="line-height: 1.25;">Emision de Titulos<br>Habilitantes</td>
        <td class="lbl">Subserie<br>Documental</td>
        <td class="val">${INSTITUCION.subserieDocumental}</td>
      </tr>

      <!-- Fila 5 y 6: Nro. Expedientes + Fecha Inicio / Fecha Fin -->
      <tr style="height: 52px;">
        <td rowspan="2" class="lbl">Nro.<br>Expedientes</td>
        <td rowspan="2" class="val" style="font-size: 16pt; font-weight: bold;">${nroExpedientes}</td>
        <td class="lbl">Fecha Inicio</td>
        <td class="val">${fechaInicio}</td>
      </tr>
      <tr style="height: 52px;">
        <td class="lbl">Fecha Fin</td>
        <td class="val">${fechaFin}</td>
      </tr>
    </table>
  `;
}

/**
 * CSS compartido para todas las plantillas.
 * Tamaño: A4 (210 x 297 mm), orientación vertical.
 * La página se divide en dos mitades idénticas de 148.5mm cada una,
 * con cada carátula perfectamente centrada en su mitad para doblar y cortar.
 */
const ESTILOS_COMUNES = `
  @page {
    size: A4 portrait;
    margin: 0;
  }

  * {
    margin: 0;
    padding: 0;
    box-sizing: border-box;
    -webkit-print-color-adjust: exact !important;
    print-color-adjust: exact !important;
    color-adjust: exact !important;
  }

  html, body {
    font-family: Arial, Calibri, Helvetica, sans-serif;
    background-color: #ffffff !important;
    color: #000000;
    width: 210mm;
    margin: 0 auto;
    padding: 0;
    -webkit-print-color-adjust: exact !important;
    print-color-adjust: exact !important;
    color-adjust: exact !important;
  }

  /* Una página A4 contiene 2 mitades exactas */
  .pagina {
    width: 210mm;
    height: 297mm;
    max-height: 297mm;
    display: flex;
    flex-direction: column;
    box-sizing: border-box;
    page-break-inside: avoid;
    overflow: hidden;
  }

  /* Cada mitad mide exactamente 148.5mm (mitad de 297mm) */
  .mitad {
    width: 100%;
    height: 148.5mm;
    max-height: 148.5mm;
    display: flex;
    justify-content: center;
    align-items: center;
    padding: 0 14mm;
    box-sizing: border-box;
  }

  /* Línea guía punteada para doblar y cortar por la mitad exacta */
  .mitad-superior {
    border-bottom: 1px dashed #b0b0b0;
  }

  .caratula-tabla {
    width: 100%;
    border-collapse: collapse;
    border: 2px solid #000000;
    table-layout: fixed;
    background: #ffffff !important;
  }

  .caratula-tabla td {
    border: 1.5px solid #000000;
    vertical-align: middle;
    color: #000000;
    padding: 5px 8px;
    overflow: hidden;
    background: #ffffff !important;
    -webkit-print-color-adjust: exact !important;
    print-color-adjust: exact !important;
    color-adjust: exact !important;
  }

  /* Etiquetas principales - TAMAÑO 16pt */
  .lbl {
    font-weight: bold;
    text-align: center;
    font-size: 16pt;
    line-height: 1.2;
  }

  /* Valores - TAMAÑO 16pt */
  .val {
    text-align: center;
    font-size: 16pt;
  }

  /* Forzar colores en impresión para TODAS las imágenes */
  img {
    -webkit-print-color-adjust: exact !important;
    print-color-adjust: exact !important;
    color-adjust: exact !important;
    filter: none !important;
    opacity: 1 !important;
  }
`;

/**
 * Genera el HTML con DOS carátulas iguales en una sola página A4 portrait.
 * Cada una centrada en su mitad exacta (148.5mm) para doblar y cortar.
 *
 * @param {Object} datos - Campos: nroExpedientes, fechaInicio, fechaFin
 * @returns {string} HTML listo para PDF
 */
export function generarPlantillaHTML(datos) {
  const tablaHTML = generarTablaHTML(datos);

  return `<!DOCTYPE html>
<html lang="es">
<head>
  <meta charset="UTF-8">
  <title>Carátulas Cartones ANT</title>
  <style>${ESTILOS_COMUNES}</style>
</head>
<body>
  <div class="pagina">
    <div class="mitad mitad-superior">
      ${tablaHTML}
    </div>
    <div class="mitad">
      ${tablaHTML}
    </div>
  </div>
</body>
</html>`.trim();
}

/**
 * Genera el HTML para imprimir múltiples carátulas en lote.
 * Agrupa de 2 en 2 por página (A4 portrait).
 *
 * @param {Array<Object>} listaCaratulas
 * @returns {string}
 */
export function generarPlantillaLoteHTML(listaCaratulas) {
  // Agrupar en pares de 2
  const paginas = [];
  for (let i = 0; i < listaCaratulas.length; i += 2) {
    const par = [listaCaratulas[i], listaCaratulas[i + 1]].filter(Boolean);
    paginas.push(par);
  }

  const paginasHTML = paginas.map((par, idx) => {
    const esUltima = idx === paginas.length - 1;
    const mitadesHTML = par.map((datos, indexEnPar) => {
      const esSuperior = indexEnPar === 0 && par.length > 1;
      return `
      <div class="mitad ${esSuperior ? 'mitad-superior' : ''}">
        ${generarTablaHTML(datos)}
      </div>`;
    }).join('\n');

    return `
  <div class="pagina" style="${!esUltima ? 'page-break-after: always;' : ''}">
    ${mitadesHTML}
  </div>`;
  }).join('\n');

  return `<!DOCTYPE html>
<html lang="es">
<head>
  <meta charset="UTF-8">
  <title>Carátulas Cartones ANT - Lote</title>
  <style>${ESTILOS_COMUNES}</style>
</head>
<body>
  ${paginasHTML}
</body>
</html>`.trim();
}
