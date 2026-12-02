/**
 * Sajith & Nimanthi - Wedding RSVP + Wishes receiver
 *
 * Spreadsheet:
 * https://docs.google.com/spreadsheets/d/1f3UsDLpfREAcEtQEEvFZ4nPpTZrG_LmLIMvNzVfiXWI/edit
 *
 * Creates two sheets automatically, each with a styled header row:
 *   - "RSVP"   : every RSVP form submission
 *   - "Wishes" : every submission that includes a wish message
 *
 * Setup:
 *   1. Open the spreadsheet > Extensions > Apps Script, replace Code.gs with this file, Save.
 *   2. Run `setup` once from the editor (choose it in the function dropdown, click Run, allow access).
 *      This creates both sheets with headers straight away.
 *   3. Deploy > New deployment > type "Web app"
 *        Execute as: Me
 *        Who has access: Anyone
 *   4. Copy the Web app URL (ends in /exec) into VITE_GOOGLE_SCRIPT_URL in .env
 *      and in Vercel > Project > Settings > Environment Variables, then redeploy the site.
 *
 * After editing this script later, use Deploy > Manage deployments > Edit > New version
 * so the same /exec URL keeps working.
 */

const SPREADSHEET_ID = '1f3UsDLpfREAcEtQEEvFZ4nPpTZrG_LmLIMvNzVfiXWI';
const TIME_ZONE = 'Asia/Colombo';

const SHEETS = {
  rsvp: {
    name: 'RSVP',
    headers: ['Timestamp', 'Name', 'Attending', 'Guest Count', 'Wishes', 'Invited As', 'Language'],
    widths: [160, 200, 110, 100, 360, 220, 90],
    wrapColumn: 5,
  },
  wishes: {
    name: 'Wishes',
    headers: ['Timestamp', 'Name', 'Wish', 'Invited As', 'Language'],
    widths: [160, 200, 420, 220, 90],
    wrapColumn: 3,
  },
};

function doPost(e) {
  const lock = LockService.getScriptLock();
  lock.waitLock(10000);

  try {
    const p = (e && e.parameter) || {};
    const action = String(p.action || 'rsvp').trim().toLowerCase();

    if (action === 'rsvp') return json_(saveRsvp_(p));
    if (action === 'wish') return json_(saveWish_(p));

    return json_({ ok: false, error: 'Unknown action: ' + action });
  } catch (err) {
    return json_({ ok: false, error: String(err) });
  } finally {
    lock.releaseLock();
  }
}

// Opening the /exec URL in a browser shows this - handy to confirm the deployment works.
function doGet() {
  setup();
  return json_({ ok: true, message: 'Sajith & Nimanthi RSVP endpoint is running' });
}

// Run once from the Apps Script editor to create both sheets with headers right away.
function setup() {
  getSheet_(SHEETS.rsvp);
  getSheet_(SHEETS.wishes);
}

function saveRsvp_(p) {
  const name = clean_(p.name);
  if (!name) return { ok: false, error: 'Name is required' };

  const attending = String(p.attending || '').toLowerCase() === 'yes' || Number(p.guests || 0) > 0;
  const guests = attending ? Math.max(1, Number(p.guests || 1)) : 0;
  const wish = clean_(p.message);
  const invitedAs = clean_(p.invitedAs);
  const language = clean_(p.language);
  const timestamp = now_();

  getSheet_(SHEETS.rsvp).appendRow([
    timestamp,
    name,
    attending ? 'Yes (ඔව්)' : 'No (නැත)',
    guests,
    wish,
    invitedAs,
    language,
  ]);

  if (wish) {
    getSheet_(SHEETS.wishes).appendRow([timestamp, name, wish, invitedAs, language]);
  }

  return { ok: true, message: 'RSVP saved' };
}

// Stand-alone wish (for a separate wishes form, if one is added later).
function saveWish_(p) {
  const name = clean_(p.name);
  const wish = clean_(p.message);
  if (!name || !wish) return { ok: false, error: 'Name and message are required' };

  getSheet_(SHEETS.wishes).appendRow([now_(), name, wish, clean_(p.invitedAs), clean_(p.language)]);
  return { ok: true, message: 'Wish saved' };
}

// Returns the sheet, creating it and its header row if missing.
function getSheet_(config) {
  const ss = SpreadsheetApp.openById(SPREADSHEET_ID);
  let sheet = ss.getSheetByName(config.name);
  if (!sheet) sheet = ss.insertSheet(config.name);

  if (sheet.getLastRow() === 0) {
    const cols = config.headers.length;
    sheet.appendRow(config.headers);
    sheet.getRange(1, 1, 1, cols)
      .setFontWeight('bold')
      .setBackground('#b98a2f')
      .setFontColor('#ffffff')
      .setHorizontalAlignment('center');
    sheet.setFrozenRows(1);
    config.widths.forEach(function (width, i) {
      sheet.setColumnWidth(i + 1, width);
    });
    sheet.getRange(1, config.wrapColumn, sheet.getMaxRows(), 1).setWrap(true);
  }
  return sheet;
}

function now_() {
  return Utilities.formatDate(new Date(), TIME_ZONE, 'yyyy-MM-dd HH:mm:ss');
}

// Trims input and stops values like "=SUM(...)" being treated as formulas.
function clean_(value) {
  const text = String(value == null ? '' : value).trim();
  return /^[=+\-@]/.test(text) ? "'" + text : text;
}

function json_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON);
}
