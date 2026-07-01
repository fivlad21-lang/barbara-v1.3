import type { VercelRequest, VercelResponse } from "@vercel/node";
import { escapeMarkdown, sendTelegramMessage } from "./_lib/telegram.js";

// Helper functions for validation
function isValidEmail(email: string): boolean {
  const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return re.test(email);
}

function isValidPhone(phone: string): boolean {
  // Allow numbers, spaces, plus, hyphens, and parentheses
  const re = /^[+\s()0-9-]+$/;
  return re.test(phone) && phone.trim().length >= 5;
}

function isValidDate(dateStr: string): boolean {
  const d = new Date(dateStr);
  return !isNaN(d.getTime());
}

function validateReservationRequest(data: any): { 
  isValid: boolean; 
  errors: string[] 
} {
  const errors: string[] = [];
  const required = ["name", "phone", "date", "time", "guests"];
  
  for (const field of required) {
    if (data[field] === undefined || data[field] === null || String(data[field]).trim() === "") {
      errors.push(`${field} is required`);
    }
  }
  
  // Email validation (optional field)
  if (data.email && typeof data.email === "string" && !isValidEmail(data.email)) {
    errors.push("Invalid email format");
  }
  
  // Phone validation
  if (data.phone && typeof data.phone === "string" && !isValidPhone(data.phone)) {
    errors.push("Invalid phone number format");
  }
  
  // Date validation
  if (data.date && typeof data.date === "string" && !isValidDate(data.date)) {
    errors.push("Invalid date format");
  }

  // Guests validation
  if (data.guests !== undefined && data.guests !== null) {
    const guestsNum = Number(data.guests);
    if (isNaN(guestsNum) || guestsNum <= 0) {
      errors.push("Guests must be a positive number");
    }
  }
  
  return {
    isValid: errors.length === 0,
    errors
  };
}

/**
 * Parses various time formats into total minutes from midnight.
 * Supports: "08:00", "8:00", "8:00 AM", "10:30 PM", "22:00:00", etc.
 */
function parseTimeToMinutes(timeStr: string): number | null {
  const cleanStr = timeStr.trim().toUpperCase();
  
  // Try to match 12-hour format with AM/PM: e.g. "8:00 AM", "10:30 PM", "8:00PM", "08:00 AM"
  const ampmMatch = cleanStr.match(/^(\d{1,2}):(\d{2})\s*(AM|PM)$/);
  if (ampmMatch) {
    let hour = parseInt(ampmMatch[1], 10);
    const minute = parseInt(ampmMatch[2], 10);
    const ampm = ampmMatch[3];
    
    if (hour < 1 || hour > 12 || minute < 0 || minute > 59) {
      return null;
    }
    
    if (ampm === "PM" && hour !== 12) {
      hour += 12;
    } else if (ampm === "AM" && hour === 12) {
      hour = 0;
    }
    
    return hour * 60 + minute;
  }
  
  // Try to match 24-hour format: e.g. "08:00", "8:00", "22:00", "22:00:00"
  const hhmmMatch = cleanStr.match(/^(\d{1,2}):(\d{2})(?::\d{2})?$/);
  if (hhmmMatch) {
    const hour = parseInt(hhmmMatch[1], 10);
    const minute = parseInt(hhmmMatch[2], 10);
    
    if (hour < 0 || hour > 23 || minute < 0 || minute > 59) {
      return null;
    }
    
    return hour * 60 + minute;
  }
  
  return null;
}

export default async function handler(req: VercelRequest, res: VercelResponse) {
  // Ensure the route responds only to POST requests
  if (req.method !== "POST") {
    res.setHeader("Allow", ["POST"]);
    return res.status(405).json({
      success: false,
      error: `Method ${req.method} not allowed`,
    });
  }

  // Structured request log for Vercel
  console.log("[Reservation API] Incoming request:", {
    method: req.method,
    headers: {
      "content-type": req.headers["content-type"],
      "user-agent": req.headers["user-agent"],
    },
    timestamp: new Date().toISOString()
  });

  try {
    // 1. Environment variables check
    const botToken = process.env.TELEGRAM_BOT_TOKEN;
    const chatId = process.env.TELEGRAM_CHAT_ID;

    if (!botToken || !chatId) {
      console.error("[Reservation API Error] Missing Telegram configuration:", {
        botToken: botToken ? "configured" : "missing",
        chatId: chatId ? "configured" : "missing"
      });
      return res.status(500).json({
        success: false,
        error: "Server configuration error: Missing Telegram credentials",
        missing: [
          !botToken && "TELEGRAM_BOT_TOKEN",
          !chatId && "TELEGRAM_CHAT_ID"
        ].filter(Boolean)
      });
    }

    // 2. Safe request body normalization layer
    let body: any;
    if (req.body === undefined || req.body === null) {
      body = {};
    } else if (typeof req.body === "string") {
      try {
        body = JSON.parse(req.body);
      } catch (parseError: any) {
        console.error("[Reservation API Parsing Error] Body is string but failed to parse as JSON:", {
          rawBody: req.body,
          error: parseError?.message || parseError
        });
        return res.status(400).json({
          success: false,
          error: "Invalid request payload: Failed to parse request body as JSON.",
          details: [parseError?.message || "JSON syntax error"]
        });
      }
    } else if (typeof req.body === "object") {
      body = req.body;
    } else {
      body = {};
    }

    // 3. Safe destructuring and value coercion to completely avoid type crashes
    const name = body.name !== undefined && body.name !== null ? String(body.name).trim() : "";
    const phone = body.phone !== undefined && body.phone !== null ? String(body.phone).trim() : "";
    const date = body.date !== undefined && body.date !== null ? String(body.date).trim() : "";
    const time = body.time !== undefined && body.time !== null ? String(body.time).trim() : "";
    const guests = body.guests !== undefined && body.guests !== null ? String(body.guests).trim() : "";
    const comment = body.comment !== undefined && body.comment !== null ? String(body.comment).trim() : "";

    const normalizedData = { name, phone, date, time, guests, comment };

    // 4. Input validation
    const validation = validateReservationRequest(normalizedData);
    if (!validation.isValid) {
      console.warn("[Reservation API Validation Failed] Normalized input was invalid:", {
        errors: validation.errors,
        input: { ...normalizedData, phone: phone ? "[REDACTED]" : "" } // Sanitized log
      });
      return res.status(400).json({
        success: false,
        error: "Validation failed",
        details: validation.errors
      });
    }

    // 5. Business Hours Validation (08:00 <= reservation time < 22:00)
    const minutesFromMidnight = parseTimeToMinutes(time);
    if (minutesFromMidnight === null) {
      console.warn("[Reservation API Validation Failed] Unparseable time format received:", { time });
      return res.status(400).json({
        success: false,
        error: "Validation failed",
        details: ["Invalid reservation time format. Please provide time in HH:mm or hh:mm AM/PM format."]
      });
    }

    const MIN_OPERATING_MINUTES = 8 * 60;  // 08:00
    const MAX_OPERATING_MINUTES = 22 * 60; // 22:00 (10:00 PM)

    if (minutesFromMidnight < MIN_OPERATING_MINUTES || minutesFromMidnight >= MAX_OPERATING_MINUTES) {
      console.warn(`[Reservation API Validation Failed] Booking time ${time} is outside operating hours (08:00 - 22:00).`);
      return res.status(400).json({
        success: false,
        error: "Reservations are only accepted between 08:00 and 22:00."
      });
    }

    // 6. Format the markdown message safely (all values are guaranteed to be strings here)
    const formattedMessage = `🍽 *NEW RESERVATION*
    
👤 *Name:*
${escapeMarkdown(name)}

📞 *Phone:*
${escapeMarkdown(phone)}

📅 *Date:*
${escapeMarkdown(date)}

⏰ *Time:*
${escapeMarkdown(time)}

👥 *Guests:*
${escapeMarkdown(guests)}

💬 *Comment:*
${comment ? escapeMarkdown(comment) : "None"}`;

    console.log("[Reservation API] Notification message prepared. Dispatching to Telegram...");

    // 7. Send notification via Telegram Bot API with isolated error handling
    let sent = false;
    try {
      sent = await sendTelegramMessage(chatId, formattedMessage);
    } catch (telegramError: any) {
      console.error("[Reservation API Error] Critical failure calling sendTelegramMessage:", {
        error: telegramError?.message || telegramError,
        stack: telegramError?.stack
      });
      // Fall through to the check below
    }

    if (!sent) {
      console.error("[Reservation API Error] Telegram message delivery reported false or failed.");
      return res.status(502).json({
        success: false,
        error: "Failed to send reservation notification to Telegram."
      });
    }

    console.log("[Reservation API] Notification sent successfully. Reservation confirmed.");

    // Return 201 Created on success
    return res.status(201).json({
      success: true,
      message: "Reservation created successfully"
    });
  } catch (error: any) {
    console.error("[Reservation API Unhandled Error] A catastrophic exception was caught:", {
      error: error?.message || error,
      stack: error?.stack,
      timestamp: new Date().toISOString()
    });
    
    return res.status(500).json({
      success: false,
      error: "Internal server error inside reservation handler.",
      details: process.env.NODE_ENV === "development" ? error?.message : undefined
    });
  }
}
