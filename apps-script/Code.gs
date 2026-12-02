function doPost(e) {
  var p = e.parameter;
  if (!p.botcheck) {
    MailApp.sendEmail({
      to: "amandashiromani40@gmail.com",
      replyTo: p.email,
      subject: "New message from your portfolio: " + p.name,
      body: "Name: " + p.name + "\nEmail: " + p.email + "\n\nMessage:\n" + p.message
    });
  }
  return ContentService.createTextOutput(JSON.stringify({ success: true })).setMimeType(ContentService.MimeType.JSON);
}
