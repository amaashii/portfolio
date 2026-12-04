var CV_SHEET_NAME = "CV Downloads";
var CV_SHEET_HEADERS = ["Timestamp", "Date", "Time", "User Agent"];

function getOrCreateCvDownloadsSheet() {
  var ss = SpreadsheetApp.getActiveSpreadsheet();

  if (!ss) {
    var props = PropertiesService.getScriptProperties();
    var savedId = props.getProperty("CV_DOWNLOADS_SPREADSHEET_ID");
    if (savedId) {
      try {
        ss = SpreadsheetApp.openById(savedId);
      } catch (err) {
        ss = null;
      }
    }

    if (!ss) {
      var files = DriveApp.getFilesByName(CV_SHEET_NAME);
      while (files.hasNext()) {
        var file = files.next();
        if (file.getMimeType() === MimeType.GOOGLE_SHEETS) {
          ss = SpreadsheetApp.openById(file.getId());
          break;
        }
      }
    }

    if (!ss) {
      ss = SpreadsheetApp.create(CV_SHEET_NAME);
      var defaultSheet = ss.getSheets()[0];
      if (defaultSheet) {
        defaultSheet.setName(CV_SHEET_NAME);
      }
    }

    props.setProperty("CV_DOWNLOADS_SPREADSHEET_ID", ss.getId());
  }

  var sheet = ss.getSheetByName(CV_SHEET_NAME);
  if (!sheet) {
    sheet = ss.insertSheet(CV_SHEET_NAME);
  }

  if (sheet.getLastRow() === 0) {
    sheet.appendRow(CV_SHEET_HEADERS);
  }

  return sheet;
}

function handleCvDownload(p) {
  var sheet = getOrCreateCvDownloadsSheet();
  var timestamp = p.time || new Date().toISOString();
  var dt = new Date(timestamp);
  if (isNaN(dt.getTime())) {
    dt = new Date();
    timestamp = dt.toISOString();
  }
  var tz = Session.getScriptTimeZone() || "UTC";
  var dateStr = Utilities.formatDate(dt, tz, "yyyy-MM-dd");
  var timeStr = Utilities.formatDate(dt, tz, "HH:mm:ss");
  var userAgent = p.userAgent || "";

  sheet.appendRow([timestamp, dateStr, timeStr, userAgent]);
}

function handleContact(p) {
  if (!p.botcheck) {
    MailApp.sendEmail({
      to: "amandashiromani40@gmail.com",
      replyTo: p.email,
      subject: "New message from your portfolio: " + p.name,
      body: "Name: " + p.name + "\nEmail: " + p.email + "\n\nMessage:\n" + p.message
    });
  }
}

function doPost(e) {
  var p = (e && e.parameter) ? e.parameter : {};
  var type = p.type || "contact";

  if (type === "cv_download") {
    handleCvDownload(p);
  } else if (type === "contact") {
    handleContact(p);
  }

  return ContentService
    .createTextOutput(JSON.stringify({ success: true }))
    .setMimeType(ContentService.MimeType.JSON);
}
