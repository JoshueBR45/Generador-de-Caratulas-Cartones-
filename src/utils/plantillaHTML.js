import { LOGO_ANT_BASE64 } from './logoBase64.js';
import { INSTITUCION, VALOR_DOCUMENTAL, CONSERVACION } from './constantes.js';

/**
 * Genera el HTML que replica con precisión milimétrica la carátula de la ANT de Excel.
 * Estructura de 8 columnas basada directamente en la plantilla oficial "CARATULAS 2020.xlsx".
 *
 * @param {Object} datos
 * @returns {string} HTML listo para convertir a PDF horizontal A4
 */
export function generarPlantillaHTML(datos) {
  const {
    descripcionDocumental = '',
    numeroExpediente = '',
    fechaApertura = '',
    fechaCierre = '',
    noFojas = '',
    noTomo = '',
  } = datos || {};

  const marcarX = (valor) => (valor ? 'X' : '');

  return `<!DOCTYPE html>
<html lang="es">
<head>
  <meta charset="UTF-8">
  <title>Carátula ANT</title>
  <style>
    @page {
      size: A4 landscape;
      margin: 18mm 20mm;
    }

    * {
      margin: 0;
      padding: 0;
      box-sizing: border-box;
      -webkit-print-color-adjust: exact;
      print-color-adjust: exact;
    }

    body {
      font-family: Calibri, Arial, Helvetica, sans-serif;
      background-color: #ffffff;
      color: #000000;
      width: 100%;
    }

    .caratula-container {
      width: 100%;
      max-width: 255mm;
      margin: 0 auto;
    }

    .caratula-tabla {
      width: 100%;
      border-collapse: collapse;
      border: 2px solid #000000;
      table-layout: fixed;
      background: #ffffff;
    }

    .caratula-tabla td {
      border: 1px solid #000000;
      vertical-align: middle;
      color: #000000;
      padding: 3px 5px;
      overflow: hidden;
    }

    /* Etiquetas principales (labels) */
    .lbl {
      font-weight: bold;
      text-align: center;
      font-size: 14pt;
      line-height: 1.2;
      background: #ffffff;
    }

    /* Valores de datos */
    .val {
      text-align: center;
      font-size: 14pt;
      background: #ffffff;
    }

    /* Opciones de texto alineadas a la izquierda */
    .opt-lbl {
      font-weight: bold;
      font-size: 14pt;
      text-align: left;
      padding-left: 6px;
      line-height: 1.2;
    }

    /* Casillas de marca X */
    .chk {
      text-align: center;
      font-size: 14pt;
      font-weight: bold;
    }

    /* Celda del Logo ANT */
    .logo-td {
      text-align: center;
      vertical-align: middle;
      padding: 3px 6px;
    }

    .logo-img {
      max-width: 175px;
      max-height: 50px;
      width: auto;
      height: auto;
      display: block;
      margin: 0 auto;
      object-fit: contain;
    }

    /* Título principal institucional */
    .titulo-inst {
      text-align: center;
      font-size: 14pt;
      font-weight: bold;
      letter-spacing: 0.3px;
    }
  </style>
</head>
<body>
  <div class="caratula-container">
    <table class="caratula-tabla">
      <colgroup>
        <!-- Col A: 28.2% -->
        <col style="width: 28.2%;" />
        <!-- Col B: 9.8% -->
        <col style="width: 9.8%;" />
        <!-- Col C: 14.1% -->
        <col style="width: 14.1%;" />
        <!-- Col D: 19.1% -->
        <col style="width: 19.1%;" />
        <!-- Col E: 4.9% -->
        <col style="width: 4.9%;" />
        <!-- Col F: 14.1% -->
        <col style="width: 14.1%;" />
        <!-- Col G: 4.3% -->
        <col style="width: 4.3%;" />
        <!-- Col H: 5.5% -->
        <col style="width: 5.5%;" />
      </colgroup>

      <!-- Fila 1: Logo ANT + AGENCIA NACIONAL DE TRÁNSITO -->
      <tr style="height: 52px;">
        <td class="logo-td">
          <img src="${LOGO_ANT_BASE64}" class="logo-img" alt="Logo ANT" />
        </td>
        <td colspan="7" class="titulo-inst">
          ${INSTITUCION.nombre}
        </td>
      </tr>

      <!-- Fila 2: Sección Documental -->
      <tr style="height: 36px;">
        <td class="lbl">
          Sección<br>Documental
        </td>
        <td colspan="7" class="val">
          ${INSTITUCION.seccionDocumental}
        </td>
      </tr>

      <!-- Fila 3: Subsección Documental -->
      <tr style="height: 36px;">
        <td class="lbl">
          Subsección<br>Documental
        </td>
        <td colspan="7" class="val">
          ${INSTITUCION.subseccionDocumental}
        </td>
      </tr>

      <!-- Fila 4: Serie Documental / Subserie Documental -->
      <tr style="height: 40px;">
        <td class="lbl">
          Serie Documental
        </td>
        <td colspan="2" class="val" style="line-height: 1.2;">
          Emision de Titulos<br>Habilitantes
        </td>
        <td colspan="2" class="lbl">
          Subserie Documental
        </td>
        <td colspan="3" class="val">
          ${INSTITUCION.subserieDocumental}
        </td>
      </tr>

      <!-- Fila 5: Descripción Documental -->
      <tr style="height: 40px;">
        <td class="lbl">
          Descripción<br>Documental
        </td>
        <td colspan="7" class="val">
          ${(descripcionDocumental || '').toUpperCase()}
        </td>
      </tr>

      <!-- Fila 6: Número de Expediente -->
      <tr style="height: 38px;">
        <td class="lbl">
          Número de<br>Expediente
        </td>
        <td colspan="7" class="val">
          ${numeroExpediente}
        </td>
      </tr>

      <!-- Fila 7: Fecha de Apertura / Fecha de Cierre -->
      <tr style="height: 38px;">
        <td class="lbl">
          Fecha de<br>Apertura
        </td>
        <td colspan="2" class="val">
          ${fechaApertura}
        </td>
        <td colspan="2" class="lbl">
          Fecha de Cierre
        </td>
        <td colspan="3" class="val">
          ${fechaCierre}
        </td>
      </tr>

      <!-- Fila 8: Valor Documental / Condiciones de Acceso (3 sub-filas) -->
      <tr style="height: 26px;">
        <td rowspan="3" class="lbl">
          Valor<br>Documental
        </td>
        <td rowspan="3" colspan="2" class="val">
          &nbsp;
        </td>
        <td rowspan="3" colspan="2" class="lbl">
          Condiciones de Acceso
        </td>
        <td colspan="2" class="opt-lbl">
          Reservado
        </td>
        <td class="chk">
          ${marcarX(VALOR_DOCUMENTAL.condicionesAcceso.reservado)}
        </td>
      </tr>
      <tr style="height: 26px;">
        <td colspan="2" class="opt-lbl">
          Confidencial
        </td>
        <td class="chk">
          ${marcarX(VALOR_DOCUMENTAL.condicionesAcceso.confidencial)}
        </td>
      </tr>
      <tr style="height: 26px;">
        <td colspan="2" class="opt-lbl">
          Público
        </td>
        <td class="chk">
          ${marcarX(VALOR_DOCUMENTAL.condicionesAcceso.publico)}
        </td>
      </tr>

      <!-- Fila 9: Plazo de Conservación / Destino Final / Fojas / Tomo (2 sub-filas) -->
      <tr style="height: 28px;">
        <td rowspan="2" class="lbl">
          Plazo de<br>Conservación
        </td>
        <td rowspan="2" class="val">
          ${CONSERVACION.plazo}
        </td>
        <td rowspan="2" class="lbl">
          Destino Final
        </td>
        <td class="opt-lbl">
          Conservación
        </td>
        <td class="chk">
          ${marcarX(CONSERVACION.destinoFinal.conservacion)}
        </td>
        <td class="opt-lbl">
          No de Fojas
        </td>
        <td colspan="2" class="val">
          ${noFojas}
        </td>
      </tr>
      <tr style="height: 28px;">
        <td class="opt-lbl">
          Eliminación
        </td>
        <td class="chk">
          ${marcarX(CONSERVACION.destinoFinal.eliminacion)}
        </td>
        <td class="opt-lbl">
          No de Tomo
        </td>
        <td colspan="2" class="val" style="white-space: nowrap;">
          ${noTomo}
        </td>
      </tr>
    </table>
  </div>
</body>
</html>`.trim();
}

/**
 * Genera el HTML para imprimir múltiples carátulas en lote (horizontal A4).
 * @param {Array<Object>} listaCaratulas
 * @returns {string}
 */
export function generarPlantillaLoteHTML(listaCaratulas) {
  const marcarX = (valor) => (valor ? 'X' : '');

  const tablas = listaCaratulas.map((datos, index) => {
    const {
      descripcionDocumental = '',
      numeroExpediente = '',
      fechaApertura = '',
      fechaCierre = '',
      noFojas = '',
      noTomo = '',
    } = datos || {};

    const esUltima = index === listaCaratulas.length - 1;

    return `
  <div class="caratula-container" style="${!esUltima ? 'page-break-after: always;' : ''}">
    <table class="caratula-tabla">
      <colgroup>
        <col style="width: 28.2%;" />
        <col style="width: 9.8%;" />
        <col style="width: 14.1%;" />
        <col style="width: 19.1%;" />
        <col style="width: 4.9%;" />
        <col style="width: 14.1%;" />
        <col style="width: 4.3%;" />
        <col style="width: 5.5%;" />
      </colgroup>

      <!-- Fila 1: Logo ANT + AGENCIA NACIONAL DE TRÁNSITO -->
      <tr style="height: 52px;">
        <td class="logo-td">
          <img src="${LOGO_ANT_BASE64}" class="logo-img" alt="Logo ANT" />
        </td>
        <td colspan="7" class="titulo-inst">
          ${INSTITUCION.nombre}
        </td>
      </tr>

      <!-- Fila 2: Sección Documental -->
      <tr style="height: 36px;">
        <td class="lbl">
          Sección<br>Documental
        </td>
        <td colspan="7" class="val">
          ${INSTITUCION.seccionDocumental}
        </td>
      </tr>

      <!-- Fila 3: Subsección Documental -->
      <tr style="height: 36px;">
        <td class="lbl">
          Subsección<br>Documental
        </td>
        <td colspan="7" class="val">
          ${INSTITUCION.subseccionDocumental}
        </td>
      </tr>

      <!-- Fila 4: Serie Documental / Subserie Documental -->
      <tr style="height: 40px;">
        <td class="lbl">
          Serie Documental
        </td>
        <td colspan="2" class="val" style="line-height: 1.2;">
          Emision de Titulos<br>Habilitantes
        </td>
        <td colspan="2" class="lbl">
          Subserie Documental
        </td>
        <td colspan="3" class="val">
          ${INSTITUCION.subserieDocumental}
        </td>
      </tr>

      <!-- Fila 5: Descripción Documental -->
      <tr style="height: 40px;">
        <td class="lbl">
          Descripción<br>Documental
        </td>
        <td colspan="7" class="val">
          ${(descripcionDocumental || '').toUpperCase()}
        </td>
      </tr>

      <!-- Fila 6: Número de Expediente -->
      <tr style="height: 38px;">
        <td class="lbl">
          Número de<br>Expediente
        </td>
        <td colspan="7" class="val">
          ${numeroExpediente}
        </td>
      </tr>

      <!-- Fila 7: Fecha de Apertura / Fecha de Cierre -->
      <tr style="height: 38px;">
        <td class="lbl">
          Fecha de<br>Apertura
        </td>
        <td colspan="2" class="val">
          ${fechaApertura}
        </td>
        <td colspan="2" class="lbl">
          Fecha de Cierre
        </td>
        <td colspan="3" class="val">
          ${fechaCierre}
        </td>
      </tr>

      <!-- Fila 8: Valor Documental / Condiciones de Acceso (3 sub-filas) -->
      <tr style="height: 26px;">
        <td rowspan="3" class="lbl">
          Valor<br>Documental
        </td>
        <td rowspan="3" colspan="2" class="val">
          &nbsp;
        </td>
        <td rowspan="3" colspan="2" class="lbl">
          Condiciones de Acceso
        </td>
        <td colspan="2" class="opt-lbl">
          Reservado
        </td>
        <td class="chk">
          ${marcarX(VALOR_DOCUMENTAL.condicionesAcceso.reservado)}
        </td>
      </tr>
      <tr style="height: 26px;">
        <td colspan="2" class="opt-lbl">
          Confidencial
        </td>
        <td class="chk">
          ${marcarX(VALOR_DOCUMENTAL.condicionesAcceso.confidencial)}
        </td>
      </tr>
      <tr style="height: 26px;">
        <td colspan="2" class="opt-lbl">
          Público
        </td>
        <td class="chk">
          ${marcarX(VALOR_DOCUMENTAL.condicionesAcceso.publico)}
        </td>
      </tr>

      <!-- Fila 9: Plazo de Conservación / Destino Final / Fojas / Tomo (2 sub-filas) -->
      <tr style="height: 28px;">
        <td rowspan="2" class="lbl">
          Plazo de<br>Conservación
        </td>
        <td rowspan="2" class="val">
          ${CONSERVACION.plazo}
        </td>
        <td rowspan="2" class="lbl">
          Destino Final
        </td>
        <td class="opt-lbl">
          Conservación
        </td>
        <td class="chk">
          ${marcarX(CONSERVACION.destinoFinal.conservacion)}
        </td>
        <td class="opt-lbl">
          No de Fojas
        </td>
        <td colspan="2" class="val">
          ${noFojas}
        </td>
      </tr>
      <tr style="height: 28px;">
        <td class="opt-lbl">
          Eliminación
        </td>
        <td class="chk">
          ${marcarX(CONSERVACION.destinoFinal.eliminacion)}
        </td>
        <td class="opt-lbl">
          No de Tomo
        </td>
        <td colspan="2" class="val" style="white-space: nowrap;">
          ${noTomo}
        </td>
      </tr>
    </table>
  </div>
    `;
  }).join('\n');

  return `<!DOCTYPE html>
<html lang="es">
<head>
  <meta charset="UTF-8">
  <title>Carátulas ANT - Lote</title>
  <style>
    @page {
      size: A4 landscape;
      margin: 18mm 20mm;
    }

    * {
      margin: 0;
      padding: 0;
      box-sizing: border-box;
      -webkit-print-color-adjust: exact;
      print-color-adjust: exact;
    }

    body {
      font-family: Calibri, Arial, Helvetica, sans-serif;
      background-color: #ffffff;
      color: #000000;
      width: 100%;
    }

    .caratula-container {
      width: 100%;
      max-width: 255mm;
      margin: 0 auto;
    }

    .caratula-tabla {
      width: 100%;
      border-collapse: collapse;
      border: 2px solid #000000;
      table-layout: fixed;
      background: #ffffff;
    }

    .caratula-tabla td {
      border: 1px solid #000000;
      vertical-align: middle;
      color: #000000;
      padding: 3px 5px;
      overflow: hidden;
    }

    .lbl {
      font-weight: bold;
      text-align: center;
      font-size: 14pt;
      line-height: 1.2;
      background: #ffffff;
    }

    .val {
      text-align: center;
      font-size: 14pt;
      background: #ffffff;
    }

    .opt-lbl {
      font-weight: bold;
      font-size: 14pt;
      text-align: left;
      padding-left: 6px;
      line-height: 1.2;
    }

    .chk {
      text-align: center;
      font-size: 14pt;
      font-weight: bold;
    }

    .logo-td {
      text-align: center;
      vertical-align: middle;
      padding: 3px 6px;
    }

    .logo-img {
      max-width: 175px;
      max-height: 50px;
      width: auto;
      height: auto;
      display: block;
      margin: 0 auto;
      object-fit: contain;
    }

    .titulo-inst {
      text-align: center;
      font-size: 14pt;
      font-weight: bold;
      letter-spacing: 0.3px;
    }
  </style>
</head>
<body>
  ${tablas}
</body>
</html>`.trim();
}
