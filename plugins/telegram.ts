import { readFileSync } from "node:fs"
import { parseEnv } from "node:util"
import notifier from "@hamzaabili/opencode-telegram-notify"

export default {
  id: notifier.id,
  setup(ctx: Parameters<typeof notifier.setup>[0]) {
    // Read only this config's secrets, without exporting them to shell tools.
    let env
    try {
      env = parseEnv(readFileSync(new URL("../.env", import.meta.url), "utf8"))
    } catch {
      console.warn("Telegram notifications disabled: cannot load the OpenCode .env")
      return
    }
    const botToken = env.TELEGRAM_BOT_TOKEN
    const chatId = env.TELEGRAM_CHAT_ID
    if (!botToken || !chatId || !/^[1-9]\d*$/.test(chatId)) {
      console.warn("Telegram notifications require a bot token and private chat ID")
      return
    }

    const options = {
      // In a private bot chat the chat ID is the human sender's user ID.
      telegram: { botToken, chatId, allowedUserIds: [chatId] },
      interactions: false,
      hideCommands: true,
      events: { idle: true, permission: false, question: false, error: false, usage: false },
      idleDebounceMs: 5000,
      idleCooldownMs: 0,
    }
    return notifier.setup(Promise.resolve(ctx).then(client =>
      Object.create(client, { options: { value: options } })
    ))
  },
}
