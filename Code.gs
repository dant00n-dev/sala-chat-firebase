const SPREADSHEET_ID = 'COLE_O_ID_DA_PLANILHA';
const SHEET_NAME = 'Mensagens';
const MAX_MESSAGES_PER_ROOM = 200;
const MAX_ROWS_TO_SCAN = 5000;

function doGet() {
  return HtmlService.createHtmlOutputFromFile('index')
    .setTitle('Frequência — Chat por Sala');
}

function getMessages(room) {
  const validRoom = validateRoom_(room);
  const sheet = getMessageSheet_();
  const lastRow = sheet.getLastRow();
  if (lastRow < 2) return [];

  const firstRow = Math.max(2, lastRow - MAX_ROWS_TO_SCAN + 1);
  const values = sheet.getRange(firstRow, 1, lastRow - firstRow + 1, 7).getValues();
  return values
    .filter(row => String(row[0]) === validRoom)
    .slice(-MAX_MESSAGES_PER_ROOM)
    .map(row => ({
      room: String(row[0]),
      nick: String(row[1]),
      clientId: String(row[2]),
      text: String(row[3]),
      type: String(row[4]),
      enc: Number(row[5]) === 1 ? 1 : 0,
      ts: row[6] instanceof Date ? row[6].getTime() : Number(row[6]) || 0
    }));
}

function sendMessage(payload) {
  if (!payload || typeof payload !== 'object') {
    throw new Error('Mensagem inválida.');
  }

  const room = validateRoom_(payload.room);
  const nick = String(payload.nick || '').trim();
  const clientId = String(payload.clientId || '');
  const text = String(payload.text || '').trim();
  const type = payload.type === 'system' ? 'system' : 'msg';

  if (!nick || nick.length > 20) throw new Error('Apelido inválido.');
  if (!/^[a-zA-Z0-9_-]{8,64}$/.test(clientId)) throw new Error('Sessão inválida.');
  if (!text || text.length > 500) throw new Error('Mensagem vazia ou longa demais.');

  const lock = LockService.getScriptLock();
  const sheet = getMessageSheet_();
  lock.waitLock(5000);
  try {
    const row = sheet.getLastRow() + 1;
    sheet.getRange(row, 1, 1, 6).setNumberFormat('@');
    sheet.getRange(row, 1, 1, 7).setValues([[
      room,
      nick,
      clientId,
      text,
      type,
      payload.enc === 1 ? 1 : 0,
      new Date()
    ]]);
  } finally {
    lock.releaseLock();
  }

  return { ok: true };
}

function validateRoom_(room) {
  const value = String(room || '').trim().toUpperCase();
  if (!/^[A-Z0-9]{1,6}$/.test(value)) {
    throw new Error('Sala inválida.');
  }
  return value;
}

function getMessageSheet_() {
  if (!SPREADSHEET_ID || SPREADSHEET_ID === 'COLE_O_ID_DA_PLANILHA') {
    throw new Error('Configure o ID da planilha em Code.gs.');
  }

  const spreadsheet = SpreadsheetApp.openById(SPREADSHEET_ID);
  let sheet = spreadsheet.getSheetByName(SHEET_NAME);
  if (sheet && sheet.getLastRow() > 0) return sheet;

  const lock = LockService.getScriptLock();
  lock.waitLock(5000);
  try {
    sheet = spreadsheet.getSheetByName(SHEET_NAME);
    if (!sheet) sheet = spreadsheet.insertSheet(SHEET_NAME);
    if (sheet.getLastRow() === 0) {
      sheet.getRange(1, 1, 1, 7).setValues([[
        'Sala', 'Apelido', 'Sessão', 'Mensagem', 'Tipo', 'Ofuscada', 'Data'
      ]]);
      sheet.setFrozenRows(1);
    }
    return sheet;
  } finally {
    lock.releaseLock();
  }
}
