/**
 * API da lista de presentes. A planilha continua sendo a base dos dados e o site
 * lê e grava nela por este script.
 *
 * Como publicar: veja "Lista de presentes" no DEPLOY.md.
 *
 * GET           -> { ok: true, gifts: [...] }  (nunca devolve "Reservado por")
 * POST reserve  -> { id, name }                -> { ok: true, gift, token }
 * POST confirm  -> { id, token }               -> { ok: true, gift }
 * POST cancel   -> { id, token }               -> { ok: true, gift }
 * POST delivery -> { id, token }               -> { ok: true, delivery }
 * Erros         -> { ok: false, error: "código", gift? }
 *
 * O Apps Script não permite definir o status HTTP, então o erro vai no corpo.
 * O site envia o POST como text/plain para o navegador não fazer preflight de CORS,
 * que o Apps Script não atende.
 */

var SHEET_NAME = "Lista de Presentes";

var COLUMNS = {
  id: "Nº",
  category: "Categoria",
  title: "Presente",
  description: "Descrição / Sugestão",
  price: "Valor estimado",
  url: "Link de compra",
  status: "Status",
  reservedBy: "Reservado por",
  image: "Imagem", // opcional
};

var STATUS = { available: "Disponível", reserved: "Reservado", purchased: "Comprado" };

/**
 * Endereço de entrega, mostrado só a quem reservou. Fica nas propriedades do script,
 * e não aqui, porque este arquivo é público no GitHub.
 */
var DELIVERY_PROPERTY = "ENDERECO_ENTREGA";

function doGet() {
  return respond_(function () {
    var table = readTable_();
    return { ok: true, gifts: table.rows.map(toPublicGift_) };
  });
}

function doPost(e) {
  return respond_(function () {
    var body = JSON.parse(e.postData.contents);
    if (body.action === "delivery") return delivery_(body); // só leitura: dispensa a trava
    var lock = LockService.getScriptLock();
    // A trava impede que duas pessoas reservem o mesmo item ao mesmo tempo.
    if (!lock.tryLock(15000)) return { ok: false, error: "busy" };
    try {
      if (body.action === "reserve") return reserve_(body);
      if (body.action === "confirm") return setByOwner_(body, STATUS.purchased);
      if (body.action === "cancel") return setByOwner_(body, STATUS.available);
      return { ok: false, error: "invalid_action" };
    } finally {
      SpreadsheetApp.flush();
      lock.releaseLock();
    }
  });
}

function reserve_(body) {
  var name = cleanName_(body.name);
  if (name.length < 2) return { ok: false, error: "invalid_name" };

  var table = readTable_();
  var row = findRow_(table, body.id);
  if (!row) return { ok: false, error: "not_found" };
  if (row.status !== STATUS.available) {
    return { ok: false, error: "unavailable", gift: toPublicGift_(row) };
  }

  var token = Utilities.getUuid();
  PropertiesService.getScriptProperties().setProperty(tokenKey_(row.id), token);
  writeRow_(table, row, STATUS.reserved, name);
  return { ok: true, gift: toPublicGift_(row), token: token };
}

/** Só quem fez a reserva, com o código guardado no navegador, altera o item pelo site. */
function setByOwner_(body, status) {
  var table = readTable_();
  var row = findRow_(table, body.id);
  if (!row) return { ok: false, error: "not_found" };

  var properties = PropertiesService.getScriptProperties();
  if (!isOwner_(row, body.token)) return { ok: false, error: "forbidden", gift: toPublicGift_(row) };

  // Depois de comprado, desistir pelo site não libera mais o item.
  if (row.status === STATUS.purchased && status === STATUS.available) {
    return { ok: false, error: "already_purchased", gift: toPublicGift_(row) };
  }

  if (status === STATUS.available) {
    properties.deleteProperty(tokenKey_(row.id));
    writeRow_(table, row, status, "");
  } else {
    writeRow_(table, row, status, row.reservedBy);
  }
  return { ok: true, gift: toPublicGift_(row) };
}

function delivery_(body) {
  var row = findRow_(readTable_(), body.id);
  if (!row) return { ok: false, error: "not_found" };
  if (!isOwner_(row, body.token)) return { ok: false, error: "forbidden" };
  var address = PropertiesService.getScriptProperties().getProperty(DELIVERY_PROPERTY);
  return { ok: true, delivery: address || "" };
}

/** Se os noivos liberaram o item na planilha, a reserva antiga deixa de valer. */
function isOwner_(row, token) {
  var saved = PropertiesService.getScriptProperties().getProperty(tokenKey_(row.id));
  return Boolean(saved) && saved === String(token) && row.status !== STATUS.available;
}

function readTable_() {
  var sheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(SHEET_NAME);
  if (!sheet) throw new Error('Aba "' + SHEET_NAME + '" não encontrada.');

  var range = sheet.getDataRange();
  var values = range.getDisplayValues();
  var formulas = range.getFormulas();
  var richTexts = range.getRichTextValues();
  var headerIndex = -1;
  for (var i = 0; i < values.length; i++) {
    if (String(values[i][0]).trim() === COLUMNS.id) {
      headerIndex = i;
      break;
    }
  }
  if (headerIndex < 0) throw new Error('Cabeçalho "' + COLUMNS.id + '" não encontrado.');

  var headers = values[headerIndex].map(function (header) {
    return String(header).trim();
  });
  var columns = {};
  Object.keys(COLUMNS).forEach(function (key) {
    columns[key] = headers.indexOf(COLUMNS[key]);
    if (columns[key] < 0 && key !== "image") {
      throw new Error('Coluna "' + COLUMNS[key] + '" não encontrada.');
    }
  });

  var rows = [];
  for (var r = headerIndex + 1; r < values.length; r++) {
    var cells = values[r];
    var linkAt = function (column) {
      return column < 0 ? "" : linkFrom_(cells[column], formulas[r][column], richTexts[r][column]);
    };
    var id = String(cells[columns.id]).trim();
    var title = String(cells[columns.title]).trim();
    if (!id || !title) continue;
    rows.push({
      sheetRow: r + 1,
      id: id,
      category: String(cells[columns.category]).trim(),
      title: title,
      description: String(cells[columns.description]).trim(),
      price: String(cells[columns.price]).trim(),
      url: linkAt(columns.url),
      image: linkAt(columns.image),
      status: normalizeStatus_(cells[columns.status]),
      reservedBy: String(cells[columns.reservedBy]).trim(),
    });
  }
  return { sheet: sheet, columns: columns, rows: rows };
}

function writeRow_(table, row, status, reservedBy) {
  table.sheet.getRange(row.sheetRow, table.columns.status + 1).setValue(status);
  table.sheet.getRange(row.sheetRow, table.columns.reservedBy + 1).setValue(reservedBy);
  row.status = status;
  row.reservedBy = reservedBy;
}

function findRow_(table, id) {
  var wanted = String(id);
  for (var i = 0; i < table.rows.length; i++) {
    if (table.rows[i].id === wanted) return table.rows[i];
  }
  return null;
}

function toPublicGift_(row) {
  return {
    id: row.id,
    category: row.category,
    title: row.title,
    description: row.description,
    price: row.price,
    url: row.url,
    image: row.image,
    status: row.status === STATUS.purchased ? "purchased" : row.status === STATUS.reserved ? "reserved" : "available",
  };
}

/**
 * Endereço de uma célula, em qualquer forma que os noivos usarem: o endereço puro,
 * uma fórmula HYPERLINK ou IMAGE, ou um texto com link inserido (Ctrl+K).
 */
function linkFrom_(display, formula, richText) {
  var text = String(display).trim();
  if (/^https?:\/\//i.test(text)) return text;
  var inFormula = /"(https?:\/\/[^"]+)"/i.exec(String(formula || ""));
  if (inFormula) return inFormula[1];
  return (richText && richText.getLinkUrl()) || "";
}

function normalizeStatus_(value) {
  var status = String(value).trim().toLowerCase();
  if (status.indexOf("comprad") === 0) return STATUS.purchased;
  if (status.indexOf("reservad") === 0) return STATUS.reserved;
  return STATUS.available;
}

/** Limpa o nome e impede que ele seja interpretado como fórmula pela planilha. */
function cleanName_(value) {
  var name = String(value == null ? "" : value)
    .replace(/[\u0000-\u001f\u007f]/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, 80);
  return /^[=+\-@]/.test(name) ? "'" + name : name;
}

function tokenKey_(id) {
  return "token:" + id;
}

function respond_(handler) {
  var result;
  try {
    result = handler();
  } catch (error) {
    console.error(error);
    result = { ok: false, error: "server_error" };
  }
  return ContentService.createTextOutput(JSON.stringify(result)).setMimeType(ContentService.MimeType.JSON);
}
