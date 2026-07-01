/**
 * Telegram Bot API client and helper functions
 */

export interface TelegramMessage {
  message_id: number;
  chat: {
    id: number;
    type: string;
    first_name?: string;
    last_name?: string;
    username?: string;
  };
  from?: {
    id: number;
    is_bot: boolean;
    first_name?: string;
    last_name?: string;
    username?: string;
  };
  text?: string;
  date: number;
}

export interface TelegramUpdate {
  update_id: number;
  message?: TelegramMessage;
  edited_message?: TelegramMessage;
}

/**
 * Escapes characters for Telegram Markdown format
 */
export function escapeMarkdown(text: any): string {
  if (text === undefined || text === null) return "";
  const str = String(text);
  // In Telegram Markdown, escape specific characters
  return str.replace(/[_*`\[\]()]/g, "\\$&");
}

/**
 * Send a message via Telegram Bot API
 */
export async function sendTelegramMessage(chatId: string | number, text: string, parseMode: "Markdown" | "HTML" | null = "Markdown"): Promise<boolean> {
  const token = process.env.TELEGRAM_BOT_TOKEN;
  if (!token) {
    console.error("[Telegram Error] TELEGRAM_BOT_TOKEN environment variable is not defined.");
    return false;
  }

  const url = `https://api.telegram.org/bot${token}/sendMessage`;

  try {
    const response = await fetch(url, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        chat_id: chatId,
        text,
        ...(parseMode ? { parse_mode: parseMode } : {}),
      }),
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error(`[Telegram API Error] Status: ${response.status}, Details: ${errorText}`);
      return false;
    }

    return true;
  } catch (error) {
    console.error("[Telegram Network Error]", error);
    return false;
  }
}

/**
 * Extracts chat ID and text from an incoming Telegram webhook update
 */
export function parseWebhookUpdate(body: any): { chatId: number | null; text: string | null } {
  if (!body || typeof body !== "object") {
    return { chatId: null, text: null };
  }

  const update = body as TelegramUpdate;
  const message = update.message || update.edited_message;

  if (!message || !message.chat || typeof message.chat.id !== "number") {
    return { chatId: null, text: null };
  }

  return {
    chatId: message.chat.id,
    text: message.text || null,
  };
}
