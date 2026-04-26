import { storage } from "./adapter";
import { CallStatus } from "./types";

const KEY_PREFIX = "zien_called_today_";

function keyFor(date: string): string {
  return `${KEY_PREFIX}${date}`;
}

/** Get today's (or any date's) call status. */
export async function getCallStatus(date: string): Promise<CallStatus> {
  const raw = await storage.get<string>(keyFor(date));
  return { date, completed: raw === "true" };
}

/** Mark a call as completed for the given date. */
export async function markCallComplete(date: string): Promise<void> {
  await storage.set(keyFor(date), "true");
}
