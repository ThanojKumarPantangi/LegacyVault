import axios from "axios";
import { env } from "../config/env.js";

/**
 * Reusable layout for modern, dark-themed email templates
 */
/**
 * Reusable layout for modern, responsive email templates with Light/Dark mode support
 */
const generateEmailTemplate = (content) => `
<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <!-- These meta tags are required to enable dark mode in supported email clients -->
  <meta name="color-scheme" content="light dark">
  <meta name="supported-color-schemes" content="light dark">
  
  <style>
    /* 
     * BASE STYLES (LIGHT MODE DEFAULT)
     * We default to light mode because clients that don't support media queries will fall back to this.
     */
    body { margin: 0; padding: 0; background-color: #f3f4f6; font-family: 'Helvetica Neue', Helvetica, Arial, sans-serif; -webkit-font-smoothing: antialiased; }
    .wrapper { width: 100%; table-layout: fixed; background-color: #f3f4f6; padding-bottom: 40px; }
    .main { background-color: #ffffff; margin: 40px auto; max-width: 600px; border-radius: 8px; border: 1px solid #e5e7eb; overflow: hidden; color: #374151; }
    .header { padding: 30px; text-align: center; border-bottom: 1px solid #e5e7eb; background-color: #ffffff; }
    .header h1 { margin: 0; color: #111827; font-size: 24px; font-weight: 600; letter-spacing: 1px; }
    .header h1 span { color: #6366F1; } /* Indigo accent for Vault */
    .body-content { padding: 30px; line-height: 1.6; font-size: 16px; }
    .body-content h3 { color: #111827; margin-top: 0; font-size: 20px; font-weight: 500; }
    .body-content p { margin: 0 0 15px 0; color: #4b5563; }
    .highlight { color: #111827; font-weight: bold; }
    .info-box { background-color: #f8fafc; border-left: 4px solid #6366F1; padding: 15px 20px; border-radius: 0 6px 6px 0; margin: 20px 0; }
    .footer { padding: 20px; text-align: center; font-size: 12px; color: #6b7280; border-top: 1px solid #e5e7eb; background-color: #f9fafb; }
    .footer p { margin: 5px 0; }
    .btn { display: inline-block; background-color: #6366F1; color: #ffffff !important; text-decoration: none; padding: 12px 24px; border-radius: 6px; font-weight: 600; margin-top: 15px; text-align: center; }
    .btn:hover { background-color: #4F46E5; }
    .status-approved { color: #10B981; font-weight: bold; }
    .status-rejected { color: #EF4444; font-weight: bold; }
    .border-approved { border-left-color: #10B981; }
    .border-rejected { border-left-color: #EF4444; }
    .border-warning { border-left-color: #F59E0B; }

    /* 
     * DARK MODE OVERRIDES
     * Uses !important to ensure email clients apply these over the defaults when in dark mode
     */
    @media (prefers-color-scheme: dark) {
      body, .wrapper { background-color: #121212 !important; }
      .main { background-color: #1e1e1e !important; border-color: #333333 !important; color: #e0e0e0 !important; }
      .header { background-color: #181818 !important; border-bottom-color: #333333 !important; }
      .header h1 { color: #ffffff !important; }
      .body-content h3 { color: #ffffff !important; }
      .body-content p { color: #cccccc !important; }
      .highlight { color: #ffffff !important; }
      .info-box { background-color: #252525 !important; }
      .footer { background-color: #181818 !important; border-top-color: #333333 !important; color: #777777 !important; }
      /* Status/Border colors usually look fine in both, but you can override here if needed */
    }
  </style>
</head>
<body>
  <div class="wrapper">
    <div class="main">
      <div class="header">
        <h1>Legacy<span>Vault</span></h1>
      </div>
      <div class="body-content">
        ${content}
      </div>
      <div class="footer">
        <p>This is an automated message from LegacyVault. Please do not reply.</p>
        <p>&copy; ${new Date().getFullYear()} LegacyVault. All rights reserved.</p>
      </div>
    </div>
  </div>
</body>
</html>
`;


export let emailHook = null;
export const setEmailHook = (hook) => {
  emailHook = hook;
};

const EMAIL_RATE_LIMIT_WINDOW_MS = 15 * 60 * 1000; // 15 minutes
const EMAIL_RATE_LIMIT_MAX = 5; // max emails per recipient per window
const emailSendTimestamps = new Map();

/**
 * Enforces a sliding-window per-recipient rate limit on outbound emails.
 */
const enforceEmailRateLimit = (to) => {
  const recipients = (Array.isArray(to) ? to : [to])
    .filter(Boolean)
    .map((email) => String(email).toLowerCase().trim());

  const now = Date.now();
  const windowStart = now - EMAIL_RATE_LIMIT_WINDOW_MS;

  for (const recipient of recipients) {
    const recent = (emailSendTimestamps.get(recipient) || []).filter((ts) => ts > windowStart);

    if (recent.length >= EMAIL_RATE_LIMIT_MAX) {
      emailSendTimestamps.set(recipient, recent);
      const err = new Error("Too many emails sent to this address. Please try again later.");
      err.statusCode = 429;
      err.errorCode = "EMAIL_RATE_LIMIT_EXCEEDED";
      throw err;
    }

    recent.push(now);
    emailSendTimestamps.set(recipient, recent);
  }

  // Prune stale entries from other recipients to keep map bounded
  if (emailSendTimestamps.size > 1000) {
    for (const [key, timestamps] of emailSendTimestamps.entries()) {
      const active = timestamps.filter((ts) => ts > windowStart);
      if (active.length === 0) {
        emailSendTimestamps.delete(key);
      } else {
        emailSendTimestamps.set(key, active);
      }
    }
  }
};

/**
 * Sends an email using Brevo's API. Logs to console as fallback in development if API key is missing.
 */
export const sendEmail = async ({ to, subject, html, attachments }) => {
  if (emailHook) {
    return await emailHook({ to, subject, html, attachments });
  }

  enforceEmailRateLimit(to);

  try {
    // Development/Test Fallback when Brevo configuration is missing
    if (!env.BREVO_API_KEY || !env.MAIL_FROM || !env.MAIL_FROM_NAME) {
      if (env.NODE_ENV === "development" || env.NODE_ENV === "test") {
        console.log(`
          ====== [SIMULATED EMAIL LOG] ======
          To: ${to}
          Subject: ${subject}
          Content: ${html.replace(/<[^>]*>/g, " ")}
          Attachments count: ${attachments ? attachments.length : 0}
          ====================================
        `);
        return { message: "Simulated email sent successfully (dev fallback)" };
      }
      throw new Error("Brevo SMTP credentials are not fully configured in the environment");
    }

    if (!to) throw new Error("Receiver email (to) is missing");
    if (!subject) throw new Error("Email subject is missing");
    if (!html) throw new Error("Email html is missing");

    const toList = Array.isArray(to)
      ? to.map((email) => ({ email }))
      : [{ email: to }];

    const payload = {
      sender: {
        name: env.MAIL_FROM_NAME,
        email: env.MAIL_FROM,
      },
      to: toList,
      subject,
      htmlContent: html,
    };

    if (attachments && attachments.length > 0) {
      payload.attachment = attachments;
      payload.attachments = attachments;
    }

    const response = await axios.post(
      "https://api.brevo.com/v3/smtp/email",
      payload,
      {
        headers: {
          accept: "application/json",
          "content-type": "application/json",
          "api-key": env.BREVO_API_KEY,
        },
      }
    );

    return response.data;
  } catch (err) {
    console.error("Brevo email error:", err?.response?.data || err.message);
    throw new Error(err?.response?.data?.message || "Failed to send email");
  }
};

/**
 * Sends notification when owner inactivity is detected (Step 1).
 * strictly NO asset/document/sensitive details.
 */
export const sendOwnerAvailabilityCheck = async (ownerEmail, ownerName, respondUrl) => {
  const subject = "LegacyVault Availability Confirmation";
  const html = generateEmailTemplate(`
    <h3>Hello ${ownerName},</h3>
    <p>We noticed that you have not recently logged into your LegacyVault account.</p>
    
    <div class="info-box">
      <p style="margin: 0;">Are you available? Please log in or click the button below to confirm your availability and keep your account active.</p>
    </div>
    
    <a href="${respondUrl}" class="btn">Confirm I am Available</a>
  `);
  
  return await sendEmail({ to: ownerEmail, subject, html });
};

/**
 * Sends notification when owner confirms availability.
 * strictly NO asset/document/sensitive details.
 */
export const sendOwnerAvailableConfirmation = async (ownerEmail, ownerName) => {
  const subject = "LegacyVault Availability Confirmed";
  const html = generateEmailTemplate(`
    <h3>Hello ${ownerName},</h3>
    <p>You have successfully confirmed that you are available.</p>
    
    <div class="info-box border-approved">
      <p style="margin: 0;">Please log in to LegacyVault to keep your account active.</p>
    </div>
    
    <a href="${env.CLIENT_URL || "http://localhost:5173"}/login" class="btn" style="background-color: #10B981;">Log in to LegacyVault</a>
  `);
  
  return await sendEmail({ to: ownerEmail, subject, html });
};

/**
 * Sends availability check to nominee (Step 2).
 * strictly NO owner assets, document details, property details, or passwords.
 */
export const sendNomineeAvailabilityCheck = async (nomineeEmail, nomineeName, availableUrl, unavailableUrl) => {
  const subject = "LegacyVault Availability Confirmation";
  const html = generateEmailTemplate(`
    <h3>Hello ${nomineeName},</h3>
    <p>We are trying to confirm the availability of a LegacyVault account owner.</p>
    
    <div class="info-box border-warning">
      <p style="margin: 0;">Is the account owner currently available? Please select the appropriate response below.</p>
    </div>
    
    <div style="margin-top: 25px; display: flex; gap: 15px; flex-wrap: wrap;">
      <a href="${availableUrl}" class="btn" style="background-color: #10B981; margin: 0; padding: 12px 20px;">Owner is Available</a>
      <a href="${unavailableUrl}" class="btn" style="background-color: #EF4444; margin: 0; padding: 12px 20px;">Owner is Not Available</a>
    </div>
  `);
  
  return await sendEmail({ to: nomineeEmail, subject, html });
};

/**
 * Sends notification when nominee responds that owner is available.
 * strictly NO asset/document/sensitive details.
 */
export const sendNomineeOwnerAvailableNotification = async (nomineeEmail, nomineeName, ownerName) => {
  const subject = "LegacyVault Availability Notice";
  const html = generateEmailTemplate(`
    <h3>Hello ${nomineeName},</h3>
    <p>The LegacyVault account owner (<span class="highlight">${ownerName}</span>) has been confirmed available.</p>
    
    <div class="info-box border-approved">
      <p style="margin: 0;">Please ask the owner to log in to LegacyVault to keep their account active.</p>
    </div>
  `);
  
  return await sendEmail({ to: nomineeEmail, subject, html });
};

/**
 * Sends released documents directly to the nominee via email.
 */
export const sendReleasedAssetsEmail = async (nomineeEmail, nomineeName, attachments = []) => {
  const subject = "LegacyVault — Your Inheritance Documents Have Been Released";
  const html = generateEmailTemplate(`
    <h3>Hello ${nomineeName},</h3>
    <p>We are writing to inform you that the owner's configured inheritance workflow has completed.</p>
    
    <div class="info-box border-approved">
      <p style="margin: 0;">The authorized inheritance documents have been released automatically after the required verification and timeout process. They are attached to this email.</p>
    </div>
    
    <p>You are not required to log in to LegacyVault to receive these documents, but you may optionally log in to access them securely at any time.</p>
  `);
  
  return await sendEmail({ to: nomineeEmail, subject, html, attachments });
};

export const sendSignupVerificationEmail = async (email, name, verificationUrl) => {
  const subject = "Verify Your LegacyVault Account";
  const html = generateEmailTemplate(`
    <h3>Hello ${name},</h3>
    <p>Thank you for registering an account on LegacyVault.</p>
    <div class="info-box">
      <p style="margin: 0;">Please click the button below to verify your email address and activate your account.</p>
    </div>
    <a href="${verificationUrl}" class="btn">Verify Email Address</a>
  `);
  return await sendEmail({ to: email, subject, html });
};

export const sendNomineeVerificationEmail = async (email, name, verificationUrl) => {
  const subject = "LegacyVault Trusted Nominee Verification";
  const html = generateEmailTemplate(`
    <h3>Hello ${name},</h3>
    <p>You have been added as a trusted nominee in LegacyVault.</p>
    <div class="info-box border-warning">
      <p style="margin: 0;">To confirm your registration, please verify your email address by clicking the button below.</p>
    </div>
    <a href="${verificationUrl}" class="btn">Verify Nominee Email</a>
  `);
  return await sendEmail({ to: email, subject, html });
};

export const sendPasswordResetEmail = async (email, name, resetUrl) => {
  const subject = "LegacyVault Password Reset Request";
  const html = generateEmailTemplate(`
    <h3>Hello ${name},</h3>
    <p>We received a request to reset the password for your LegacyVault account.</p>
    <div class="info-box border-warning">
      <p style="margin: 0 0 10px 0;">This reset link will expire in 30 minutes.</p>
      <p style="margin: 0; color: #777;">If you did not request a password reset, you can safely ignore this email.</p>
    </div>
    <a href="${resetUrl}" class="btn">Reset Password</a>
  `);
  return await sendEmail({ to: email, subject, html });
};