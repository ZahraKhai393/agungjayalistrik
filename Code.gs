const INVENTORY_SPREADSHEET_ID_KEY = 'INVENTORY_SPREADSHEET_ID';
const INVENTORY_SHEET_NAME = 'Inventory';
const INVENTORY_HEADERS = ['id', 'nama', 'stok', 'satuan', 'harga'];

function doGet() {
  return HtmlService.createHtmlOutputFromFile('Index')
    .setTitle('Inventory - Agung Jaya Listrik');
}

function setupInventorySpreadsheet() {
  const properties = PropertiesService.getScriptProperties();
  const savedId = properties.getProperty(INVENTORY_SPREADSHEET_ID_KEY);
  if (savedId) {
    const savedSpreadsheet = SpreadsheetApp.openById(savedId);
    ensureInventorySheet_(savedSpreadsheet);
    return savedSpreadsheet.getUrl();
  }

  const spreadsheet = SpreadsheetApp.create('Inventory Agung Jaya Listrik');
  ensureInventorySheet_(spreadsheet);
  properties.setProperty(INVENTORY_SPREADSHEET_ID_KEY, spreadsheet.getId());
  return spreadsheet.getUrl();
}

function getInventory() {
  const sheet = getInventorySheet_();
  const lastRow = sheet.getLastRow();
  if (lastRow < 2) return [];

  return sheet.getRange(2, 1, lastRow - 1, INVENTORY_HEADERS.length)
    .getValues()
    .filter(row => row[0] !== '')
    .map(row => ({
      id: String(row[0]),
      nama: String(row[1]),
      stok: Number(row[2]),
      satuan: String(row[3]),
      harga: Number(row[4])
    }));
}

function saveInventory(item) {
  const data = validateInventoryItem_(item);
  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    const sheet = getInventorySheet_();
    const rowIndex = data.id ? findInventoryRow_(sheet, data.id) : -1;
    if (data.id && rowIndex === -1) {
      throw new Error('Barang tidak ditemukan. Muat ulang halaman lalu coba lagi.');
    }

    const id = data.id || Utilities.getUuid();
    const row = [[id, data.nama, data.stok, data.satuan, data.harga]];
    if (rowIndex === -1) {
      sheet.appendRow(row[0]);
    } else {
      sheet.getRange(rowIndex, 1, 1, INVENTORY_HEADERS.length).setValues(row);
    }
    SpreadsheetApp.flush();
    return { id: id };
  } finally {
    lock.releaseLock();
  }
}

function deleteInventory(id) {
  const itemId = String(id || '').trim();
  if (!itemId) throw new Error('ID barang tidak valid.');

  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    const sheet = getInventorySheet_();
    const rowIndex = findInventoryRow_(sheet, itemId);
    if (rowIndex === -1) throw new Error('Barang tidak ditemukan di spreadsheet.');
    sheet.deleteRow(rowIndex);
    SpreadsheetApp.flush();
    return true;
  } finally {
    lock.releaseLock();
  }
}

function importInventory(items) {
  if (!Array.isArray(items) || items.length === 0) {
    throw new Error('File cadangan tidak berisi daftar barang.');
  }

  const seenIds = new Set();
  const rows = items.map(item => {
    const data = validateInventoryItem_(item);
    const id = data.id || Utilities.getUuid();
    if (seenIds.has(id)) throw new Error('File cadangan memiliki ID barang duplikat.');
    seenIds.add(id);
    return [id, data.nama, data.stok, data.satuan, data.harga];
  });

  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    const sheet = getInventorySheet_();
    if (sheet.getLastRow() > 1) {
      throw new Error('Import hanya tersedia jika tab Inventory masih kosong.');
    }
    sheet.getRange(2, 1, rows.length, INVENTORY_HEADERS.length).setValues(rows);
    SpreadsheetApp.flush();
    return rows.length;
  } finally {
    lock.releaseLock();
  }
}

function getInventorySheet_() {
  const spreadsheetId = PropertiesService.getScriptProperties()
    .getProperty(INVENTORY_SPREADSHEET_ID_KEY);
  if (!spreadsheetId) {
    throw new Error('Spreadsheet belum disiapkan. Jalankan setupInventorySpreadsheet terlebih dahulu.');
  }

  const spreadsheet = SpreadsheetApp.openById(spreadsheetId);
  const sheet = spreadsheet.getSheetByName(INVENTORY_SHEET_NAME);
  if (!sheet) throw new Error('Tab Inventory tidak ditemukan di spreadsheet.');
  return sheet;
}

function ensureInventorySheet_(spreadsheet) {
  let sheet = spreadsheet.getSheetByName(INVENTORY_SHEET_NAME);
  if (!sheet) sheet = spreadsheet.insertSheet(INVENTORY_SHEET_NAME);
  sheet.getRange(1, 1, 1, INVENTORY_HEADERS.length).setValues([INVENTORY_HEADERS]);
  sheet.setFrozenRows(1);
  sheet.getRange('C:C').setNumberFormat('#,##0.###');
  sheet.getRange('E:E').setNumberFormat('"Rp" #,##0.00');
  return sheet;
}

function findInventoryRow_(sheet, id) {
  const lastRow = sheet.getLastRow();
  if (lastRow < 2) return -1;
  const ids = sheet.getRange(2, 1, lastRow - 1, 1).getDisplayValues();
  const index = ids.findIndex(row => row[0] === id);
  return index === -1 ? -1 : index + 2;
}

function validateInventoryItem_(item) {
  if (!item || typeof item !== 'object') throw new Error('Data barang tidak valid.');
  const nama = String(item.nama || '').trim();
  const satuan = String(item.satuan || '').trim();
  const stok = Number(item.stok);
  const harga = Number(item.harga);

  if (!nama) throw new Error('Nama barang wajib diisi.');
  if (!satuan) throw new Error('Satuan wajib diisi.');
  if (!Number.isFinite(stok) || stok < 0) throw new Error('Stok harus berupa angka nol atau lebih.');
  if (!Number.isFinite(harga) || harga < 0) throw new Error('Harga harus berupa angka nol atau lebih.');

  return {
    id: String(item.id || '').trim(),
    nama: nama,
    stok: stok,
    satuan: satuan,
    harga: harga
  };
}
