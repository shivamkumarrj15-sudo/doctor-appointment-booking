/**
 * GrowthPulse — Google Sheets Backend + Gmail Auto-Responder (Apps Script)
 *
 * Domain: growthpulse.qzz.io (DigitalPlat FreeDomain)
 * Setup:
 * 1. Open your Google Sheet -> Extensions > Apps Script and paste this file.
 * 2. Run `installSheetsAndEmailTriggers()` once and authorize Gmail + Sheets permissions.
 * 3. Deploy > New deployment > Web App (Execute as: Me, Who has access: Anyone).
 * 4. Paste the Web App URL into your isolated Admin Console (admin.growthpulse.qzz.io).
 */

const CONFIG = {
  BRAND_NAME: 'GrowthPulse',
  PRIMARY_DOMAIN: 'growthpulse.qzz.io',
  ROUTING_EMAIL: 'routing@growthpulse.qzz.io',
  AUTO_REPLY_LABEL: 'GrowthPulse-AutoReplied',
  SHEETS: {
    TELEMETRY: 'CRM_Telemetry',
    REVIEWS: 'Reviews',
    LEADS: 'Leads',
    TEAM_NOTIFICATIONS: 'Team_Notifications',
    ADS: 'Website_Ads_Events',
    EMAIL_LOGS: 'Email_AutoResponder_Log',
  },
};

function getOrCreateSheet_(name, headers) {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sheet = ss.getSheetByName(name);
  if (!sheet) {
    sheet = ss.insertSheet(name);
    if (headers && headers.length > 0) {
      sheet.appendRow(headers);
      sheet.getRange(1, 1, 1, headers.length).setFontWeight('bold');
    }
  }
  return sheet;
}

function ensureAllSheets_() {
  const telemetry = getOrCreateSheet_(CONFIG.SHEETS.TELEMETRY, [
    'Metric',
    'Count',
    'LastUpdated',
  ]);
  if (telemetry.getLastRow() < 2) {
    telemetry.appendRow(['totalVisitors', 0, new Date().toISOString()]);
    telemetry.appendRow(['totalFeedbacks', 0, new Date().toISOString()]);
    telemetry.appendRow(['totalLeads', 0, new Date().toISOString()]);
    telemetry.appendRow(['autoRepliesSent', 0, new Date().toISOString()]);
  }

  getOrCreateSheet_(CONFIG.SHEETS.REVIEWS, [
    'ReviewID',
    'Timestamp',
    'Name',
    'Role',
    'Rating',
    'Recommend',
    'ServiceTag',
    'Message',
    'TimeOnSiteSec',
    'AutoRewardPercent',
    'RewardStatus',
    'Verified',
  ]);

  getOrCreateSheet_(CONFIG.SHEETS.LEADS, [
    'LeadID',
    'Timestamp',
    'Name',
    'Email',
    'Channel',
    'Complaint',
    'TimeOnSiteSec',
    'Plan',
    'Services',
    'Requirement',
    'SolutionProvided',
    'HandlerEmail',
    'FeedbackGiven',
    'PartialInfo',
    'MissingFields',
    'SimpleSEO_Keywords',
    'AISEO_Keywords',
    'AutoReplySent',
  ]);

  getOrCreateSheet_(CONFIG.SHEETS.TEAM_NOTIFICATIONS, [
    'NotificationID',
    'Timestamp',
    'LeadID',
    'UserName',
    'UserEmail',
    'Channel',
    'TimeOnSiteSec',
    'HandlerEmail',
    'Requirement',
    'SolutionProvided',
    'MissingFields',
    'Status',
  ]);

  getOrCreateSheet_(CONFIG.SHEETS.ADS, ['Timestamp', 'EventType', 'AdID', 'Placement']);

  getOrCreateSheet_(CONFIG.SHEETS.EMAIL_LOGS, [
    'Timestamp',
    'Direction',
    'RecipientEmail',
    'Subject',
    'ThreadId',
    'Status',
    'Analysis',
  ]);
}

function incrementMetric_(metricName, delta) {
  const sheet = getOrCreateSheet_(CONFIG.SHEETS.TELEMETRY, ['Metric', 'Count', 'LastUpdated']);
  const values = sheet.getDataRange().getValues();
  for (let i = 1; i < values.length; i++) {
    if (values[i][0] === metricName) {
      const nextVal = Number(values[i][1] || 0) + delta;
      sheet.getRange(i + 1, 2).setValue(nextVal);
      sheet.getRange(i + 1, 3).setValue(new Date().toISOString());
      return nextVal;
    }
  }
  sheet.appendRow([metricName, delta, new Date().toISOString()]);
  return delta;
}

function jsonOutput_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(
    ContentService.MimeType.JSON
  );
}

function doGet(e) {
  ensureAllSheets_();
  const action = (e && e.parameter && e.parameter.action) || 'state';
  if (action !== 'state') {
    return jsonOutput_({ ok: true, brand: CONFIG.BRAND_NAME });
  }

  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const telemetrySheet = ss.getSheetByName(CONFIG.SHEETS.TELEMETRY);
  const reviewsSheet = ss.getSheetByName(CONFIG.SHEETS.REVIEWS);

  const telemetryMap = {};
  const tRows = telemetrySheet.getDataRange().getValues();
  for (let i = 1; i < tRows.length; i++) {
    telemetryMap[tRows[i][0]] = Number(tRows[i][1] || 0);
  }

  const rRows = reviewsSheet.getDataRange().getValues();
  const reviews = [];
  for (let i = rRows.length - 1; i >= 1; i--) {
    const row = rRows[i];
    if (!row[0]) continue;
    reviews.push({
      id: String(row[0]),
      createdAt: String(row[1]),
      name: String(row[2] || 'unknown'),
      role: String(row[3]),
      rating: Number(row[4] || 5),
      recommend: String(row[5]).toLowerCase() !== 'false',
      serviceTag: String(row[6]),
      message: String(row[7]),
      timeSpentOnSiteSec: Number(row[8] || 0),
      autoRewardPercent: 2,
      rewardStatus: 'Auto-Credited 2%',
      verified: String(row[11]).toLowerCase() !== 'false',
      syncedToSheet: true,
    });
  }

  return jsonOutput_({
    ok: true,
    totalVisitors: telemetryMap.totalVisitors || 0,
    totalFeedbacks: reviews.length,
    reviews: reviews,
  });
}

function doPost(e) {
  ensureAllSheets_();
  const body = JSON.parse((e && e.postData && e.postData.contents) || '{}');
  const eventType = body.eventType || 'unknown';
  const payload = body.payload || {};
  const now = new Date().toISOString();
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const routingEmail = body.routingEmail || CONFIG.ROUTING_EMAIL;
  const brand = body.brandName || CONFIG.BRAND_NAME;
  const teamEmails = Array.isArray(body.contactTeamEmails) ? body.contactTeamEmails : [];
  const supportEmail = body.customerSupportEmail || '';

  if (eventType === 'visit') {
    const visitors = incrementMetric_('totalVisitors', 1);
    return jsonOutput_({ ok: true, totalVisitors: visitors });
  }

  if (eventType === 'feedback') {
    const visitorName = (payload.name && String(payload.name).trim()) || 'unknown';
    const reviewsSheet = ss.getSheetByName(CONFIG.SHEETS.REVIEWS);
    reviewsSheet.appendRow([
      payload.reviewId || 'REV-' + Date.now(),
      now,
      visitorName,
      payload.role || 'Client',
      payload.rating || 5,
      Boolean(payload.recommend),
      payload.serviceTag || 'Digital Services',
      payload.message || '',
      Number(payload.timeSpentOnSiteSec || 0),
      2,
      'Auto-Credited 2%',
      true,
    ]);
    incrementMetric_('totalFeedbacks', 1);

    if (payload.email && body.autoResponderEnabled !== false) {
      const subject = brand + ' — Feedback Received (2% Offer Noted)';
      GmailApp.sendEmail(
        payload.email,
        subject,
        'Thank you for sharing feedback with ' + brand + '. Your feedback has been logged cleanly.',
        { name: brand, replyTo: routingEmail }
      );
      logEmailEvent_('Feedback Record', payload.email, subject, '', 'Feedback');
    }
    return jsonOutput_({ ok: true, reviewLogged: true, autoRewardPercent: 2 });
  }

  if (eventType === 'lead') {
    const leadId = payload.leadId || 'LD-' + Date.now();
    const visitorName = (payload.name && String(payload.name).trim()) || 'unknown';
    const simpleKws = Array.isArray(payload.simpleSeoKeywords)
      ? payload.simpleSeoKeywords.join(', ')
      : '';
    const aiKws = Array.isArray(payload.aiSeoKeywords)
      ? payload.aiSeoKeywords.join(', ')
      : '';
    const channelLabel = payload.channel || 'Website Email';
    const missingStr = Array.isArray(payload.missingFields)
      ? payload.missingFields.join(', ')
      : '';

    const leadsSheet = ss.getSheetByName(CONFIG.SHEETS.LEADS);
    leadsSheet.appendRow([
      leadId,
      now,
      visitorName,
      payload.email || '',
      channelLabel,
      payload.isComplaint ? 'Yes' : 'No',
      Number(payload.timeSpentOnSiteSec || 0),
      payload.selectedPlan || 'Not Selected',
      Array.isArray(payload.selectedServices) ? payload.selectedServices.join(', ') : '',
      payload.clientRequirement || payload.notes || '',
      payload.solutionProvided || '',
      payload.assignedHandlerEmail || '',
      payload.feedbackGiven || 'None Yet',
      payload.isPartial === false ? 'Complete' : 'Partial / Missing',
      missingStr,
      simpleKws,
      aiKws,
      Boolean(payload.email && body.autoResponderEnabled !== false),
    ]);
    incrementMetric_('totalLeads', 1);

    const notifSheet = ss.getSheetByName(CONFIG.SHEETS.TEAM_NOTIFICATIONS);
    notifSheet.appendRow([
      'NTF-' + Date.now(),
      now,
      leadId,
      visitorName,
      payload.email || '',
      channelLabel,
      Number(payload.timeSpentOnSiteSec || 0),
      payload.assignedHandlerEmail || '',
      payload.clientRequirement || payload.notes || '',
      payload.solutionProvided || '',
      missingStr,
      payload.isPartial === false ? 'Reported to Admin' : 'Pending Team Action',
    ]);

    // Notify configured Contact Team owners + Customer Support inbox
    const targets = [routingEmail].concat(teamEmails).concat([supportEmail]);
    const validTargets = [];
    for (let i = 0; i < targets.length; i++) {
      const t = String(targets[i] || '').trim();
      if (t && t.indexOf('@') !== -1 && validTargets.indexOf(t) === -1) {
        validTargets.push(t);
      }
    }
    if (validTargets.length > 0) {
      GmailApp.sendEmail(
        validTargets.join(','),
        '[' + brand + ' Team Alert ' + leadId + '] ' + visitorName + ' via ' + channelLabel,
        'Client Arrived via ' +
          channelLabel +
          '\nVisitor Name: ' +
          visitorName +
          '\nTime on Site: ' +
          (payload.timeSpentOnSiteSec || 0) +
          's' +
          '\nRequirement: ' +
          (payload.clientRequirement || payload.notes || '') +
          '\nSimple-SEO: ' +
          simpleKws +
          '\nAI-SEO: ' +
          aiKws
      );
    }

    if (payload.email && body.autoResponderEnabled !== false) {
      const replySubject =
        body.autoReplySubject || 'Re: ' + brand + ' — Inquiry Logged & Team Reviewing';
      const replyBody =
        body.autoReplyBody ||
        'Thank you for reaching out to ' +
          brand +
          '. Our Contact Team has logged your inquiry and will reply shortly.';

      GmailApp.sendEmail(payload.email, replySubject, replyBody, {
        name: brand,
        replyTo: routingEmail,
      });
      logEmailEvent_('Auto-Reply', payload.email, replySubject, '', aiKws || simpleKws || 'General');
    }
    return jsonOutput_({ ok: true, leadLogged: true, teamNotified: true });
  }

  if (eventType === 'team_status') {
    const notifSheet = ss.getSheetByName(CONFIG.SHEETS.TEAM_NOTIFICATIONS);
    notifSheet.appendRow([
      'UPD-' + Date.now(),
      now,
      payload.leadId || '',
      payload.userName || 'unknown',
      '',
      payload.channel || 'Update',
      0,
      payload.assignedHandlerEmail || '',
      payload.clientRequirement || '',
      payload.solutionProvided || '',
      Array.isArray(payload.missingFields) ? payload.missingFields.join(', ') : '',
      payload.status || 'Reported to Admin',
    ]);
    return jsonOutput_({ ok: true, teamUpdated: true });
  }

  if (eventType === 'ad_click' || eventType === 'ad_impression') {
    const adsSheet = ss.getSheetByName(CONFIG.SHEETS.ADS);
    adsSheet.appendRow([now, eventType, payload.adId || '', payload.placement || 'front']);
    return jsonOutput_({ ok: true });
  }

  if (eventType === 'test_auto_reply' && payload.recipientEmail) {
    const subj = body.autoReplySubject || 'Re: ' + brand + ' — Inquiry Logged & Team Reviewing';
    const text =
      body.autoReplyBody ||
      'Thank you for contacting ' +
        brand +
        '. This is a live verification test confirming your automated reply works cleanly.';
    GmailApp.sendEmail(payload.recipientEmail, subj, text, {
      name: brand,
      replyTo: routingEmail,
    });
    logEmailEvent_('Auto-Reply', payload.recipientEmail, subj, '', 'Test');
    return jsonOutput_({ ok: true, tested: true });
  }

  return jsonOutput_({ ok: true });
}

function analyzeInquiryIntent_(text) {
  const lower = String(text || '').toLowerCase();
  if (lower.indexOf('ai') !== -1 || lower.indexOf('chatgpt') !== -1 || lower.indexOf('gemini') !== -1) {
    return 'AI SEO & Automation';
  }
  if (lower.indexOf('price') !== -1 || lower.indexOf('cost') !== -1 || lower.indexOf('timeline') !== -1) {
    return 'Pricing & Timeline';
  }
  if (lower.indexOf('support') !== -1 || lower.indexOf('issue') !== -1 || lower.indexOf('complaint') !== -1) {
    return 'Support / Complaint';
  }
  if (lower.indexOf('seo') !== -1 || lower.indexOf('map') !== -1 || lower.indexOf('rank it') !== -1) {
    return 'Google Map SEO & Ads';
  }
  if (lower.indexOf('auto') !== -1 || lower.indexOf('whatsapp') !== -1 || lower.indexOf('email') !== -1) {
    return 'Automation & CRM';
  }
  return 'General Inquiry';
}

function logEmailEvent_(direction, recipient, subject, threadId, analysisCategory) {
  const sheet = getOrCreateSheet_(CONFIG.SHEETS.EMAIL_LOGS, [
    'Timestamp',
    'Direction',
    'RecipientEmail',
    'Subject',
    'ThreadId',
    'Status',
    'Analysis',
  ]);
  sheet.appendRow([
    new Date().toISOString(),
    direction,
    recipient,
    subject,
    threadId,
    'Auto-Sent',
    analysisCategory || 'General Inquiry',
  ]);
  incrementMetric_('autoRepliesSent', 1);
}

function autoRespondInboundEmails() {
  ensureAllSheets_();
  let label = GmailApp.getUserLabelByName(CONFIG.AUTO_REPLY_LABEL);
  if (!label) {
    label = GmailApp.createLabel(CONFIG.AUTO_REPLY_LABEL);
  }

  const threads = GmailApp.search(
    'is:unread in:inbox -label:' + CONFIG.AUTO_REPLY_LABEL + ' -category:promotions -category:social',
    0,
    20
  );

  for (let i = 0; i < threads.length; i++) {
    try {
      const thread = threads[i];
      const messages = thread.getMessages();
      const lastMessage = messages[messages.length - 1];
      const from = (lastMessage.getFrom() || '').toLowerCase();

      if (
        !from ||
        from.indexOf('noreply') !== -1 ||
        from.indexOf('no-reply') !== -1 ||
        from.indexOf('mailer-daemon') !== -1
      ) {
        thread.addLabel(label);
        continue;
      }

      const subject = lastMessage.getSubject() || '';
      const bodyText = lastMessage.getPlainBody() || '';
      const category = analyzeInquiryIntent_(subject + ' ' + bodyText);

      const replyBody =
        'Hello,\n\n' +
        'Thank you for reaching out to ' +
        CONFIG.BRAND_NAME +
        '. Our Contact Team has been alerted (' +
        category +
        ') and is preparing your exact roadmap right now.\n\n' +
        'Best regards,\n' +
        CONFIG.BRAND_NAME +
        ' Team';

      thread.reply(replyBody);
      thread.addLabel(label);
      logEmailEvent_('Inbound Reply', from, subject, thread.getId(), category);
    } catch (err) {
      Logger.log('Auto-reply error on thread index ' + i + ': ' + err);
    }
  }
}

function installSheetsAndEmailTriggers() {
  ensureAllSheets_();
  const triggers = ScriptApp.getProjectTriggers();
  for (let i = 0; i < triggers.length; i++) {
    if (triggers[i].getHandlerFunction() === 'autoRespondInboundEmails') {
      ScriptApp.deleteTrigger(triggers[i]);
    }
  }
  ScriptApp.newTrigger('autoRespondInboundEmails').timeBased().everyMinutes(5).create();
}
