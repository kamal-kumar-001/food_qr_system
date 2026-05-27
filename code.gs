function doGet() {
  return ContentService
    .createTextOutput("Food QR API Running")
    .setMimeType(ContentService.MimeType.TEXT);
}

const SHEET_NAME = "Guests";
const LOG_SHEET = "ScanLog";

function doPost(e) {

  try {

    const data = JSON.parse(e.postData.contents);

    const guestId = String(data.guestId || "").trim();
    const meal = String(data.meal || "").trim();
    const volunteer = String(data.volunteer || "Unknown").trim();

    const result = processScan(
      guestId,
      meal,
      volunteer
    );

    return ContentService
      .createTextOutput(JSON.stringify(result))
      .setMimeType(ContentService.MimeType.JSON);

  } catch(err) {

    return ContentService
      .createTextOutput(JSON.stringify({
        success:false,
        message:err.toString()
      }))
      .setMimeType(ContentService.MimeType.JSON);

  }

}

function processScan(guestId, meal, volunteer) {

  const lock = LockService.getScriptLock();

  lock.waitLock(5000);

  try {

    const ss =
      SpreadsheetApp.getActiveSpreadsheet();

    const sheet =
      ss.getSheetByName(SHEET_NAME);

    const logSheet =
      ss.getSheetByName(LOG_SHEET);

    if(!guestId) {
      return {
        success:false,
        message:"Invalid QR Code"
      };
    }

    const lastRow =
      sheet.getLastRow();
    const lastCol =
      sheet.getLastColumn();

    if(lastRow < 2) {
      return {
        success:false,
        message:"No Guests Found"
      };
    }

    const headers =
      sheet
        .getRange(1, 1, 1, lastCol)
        .getValues()[0]
        .map(function(header) {
          return String(header || "").trim();
        });

    const guestIdCol =
      findHeader(headers, ["GuestID", "Guest ID", "ID"]);
    const nameCol =
      findHeader(headers, ["Name", "GuestName", "Guest Name"]);
    const mealCol =
      findHeader(headers, [meal]);

    if(guestIdCol < 1 || nameCol < 1) {
      return {
        success:false,
        message:"GuestID or Name column missing"
      };
    }

    if(mealCol < 1) {
      return {
        success:false,
        message:"Invalid Meal"
      };
    }

    const timeCol =
      findHeader(headers, [meal + "_Time", meal + " Time"]) || mealCol + 1;
    const data =
      sheet
        .getRange(2, 1, lastRow - 1, lastCol)
        .getValues();
    const now =
      new Date();
    const dateText =
      Utilities.formatDate(now, Session.getScriptTimeZone(), "dd.MM");
    const timeText =
      Utilities.formatDate(now, Session.getScriptTimeZone(), "h.mm a");

    for(let i = 0; i < data.length; i++) {

      if(String(data[i][guestIdCol - 1]).trim() == guestId) {

        const alreadyUsed =
          data[i][mealCol - 1];
        const guestName =
          String(data[i][nameCol - 1] || "").trim() || guestId;

        if(alreadyUsed === true) {
          const previousScan =
            formatDateTime(data[i][timeCol - 1]);

          logSheet.appendRow([
            now,
            dateText,
            timeText,
            guestId,
            guestName,
            meal,
            volunteer,
            "DUPLICATE",
            previousScan
          ]);

          return {
            success:false,
            message:"Already Collected",
            name:guestName,
            guestId:guestId,
            previousScan:previousScan
          };

        }

        sheet
          .getRange(i + 2, mealCol)
          .setValue(true);

        sheet
          .getRange(i + 2, timeCol)
          .setValue(now)
          .setNumberFormat("dd.mm h.mm AM/PM");

        logSheet.appendRow([
          now,
          dateText,
          timeText,
          guestId,
          guestName,
          meal,
          volunteer,
          "ALLOWED",
          ""
        ]);

        return {
          success:true,
          message:"Allowed",
          name:guestName,
          guestId:guestId,
          scannedAt:formatDateTime(now)
        };

      }

    }

    return {
      success:false,
      message:"Guest Not Found",
      name:guestId,
      guestId:guestId
    };

  } catch(err) {

    return {
      success:false,
      message:err.toString()
    };

  } finally {

    lock.releaseLock();

  }

}

function findHeader(headers, names) {

  for(let i = 0; i < headers.length; i++) {

    const header =
      String(headers[i] || "").trim().toLowerCase();

    for(let j = 0; j < names.length; j++) {

      if(header === String(names[j] || "").trim().toLowerCase()) {
        return i + 1;
      }

    }

  }

  return 0;

}

function formatDateTime(value) {

  if(!value) {
    return "";
  }

  const date =
    value instanceof Date ? value : new Date(value);

  if(isNaN(date.getTime())) {
    return "";
  }

  return Utilities.formatDate(
    date,
    Session.getScriptTimeZone(),
    "'At' h.mm a, 'on' dd.MM"
  );

}
