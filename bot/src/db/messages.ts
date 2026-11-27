import type { Message } from '@dadbot/common';

import { db } from './db.ts';
import { messagesTable } from './schema.ts';
import { eq } from 'drizzle-orm';

export interface DbMessage {
  id?: number;
  discordId: string;
  channelId: string;
  serverId: string;
  author: string;
  content: string;
  createdTimestamp: number;
}

function fromDbMessage(msg?: DbMessage): Message | undefined {
  if (!msg) return undefined;
  return {
    id: msg.discordId,
    channelId: msg.channelId,
    guildId: msg.serverId,
    author: { id: msg.author },
    content: msg.content,
    createdTimestamp: msg.createdTimestamp,
  };
}
function toDbMessage(msg?: Message): DbMessage | undefined {
  if (!msg) return undefined;
  return {
    discordId: msg.id,
    channelId: msg.channelId,
    serverId: msg.guildId,
    author: msg.author.id,
    content: msg.content,
    createdTimestamp: msg.createdTimestamp,
  };
}

// TODO: Sweep older messages
export async function getMessage(discordId: string): Promise<Message | undefined> {
  const dbMessages = await db.select().from(messagesTable).where(eq(messagesTable.discordId, discordId));
  return fromDbMessage(dbMessages[0]);
}

export async function updateMessage(msg: Message) {
  const dbMessage = toDbMessage(msg)!;
  await db
    .update(messagesTable)
    .set({
      content: dbMessage.content,
      createdTimestamp: dbMessage.createdTimestamp,
    })
    .where(eq(messagesTable.discordId, dbMessage.discordId));
}

export async function saveMessage(msg: Message) {
  const dbMessage = toDbMessage(msg)!;
  await db.insert(messagesTable).values({
    discordId: dbMessage.discordId,
    channelId: dbMessage.channelId,
    serverId: dbMessage.serverId,
    author: dbMessage.author,
    content: dbMessage.content,
    createdTimestamp: dbMessage.createdTimestamp,
  });
}
