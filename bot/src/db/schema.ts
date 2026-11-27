import { integer, numeric, sqliteTable, text, uniqueIndex } from 'drizzle-orm/sqlite-core';
import type { TicketStatus } from './tickets';

export const messagesTable = sqliteTable(
  'messages',
  {
    id: integer().primaryKey({ autoIncrement: true }),
    discordId: text('discord_id').notNull(),
    channelId: text('channel_id').notNull(),
    serverId: text('server_id').notNull(),
    author: text().notNull(),
    content: text().notNull(),
    createdTimestamp: numeric('timestamp', { mode: 'number' }).notNull(),
  },
  (table) => [uniqueIndex('messages_id_index').on(table.id)],
);

export const ticketsTable = sqliteTable(
  'tickets',
  {
    id: integer().primaryKey({ autoIncrement: true }),
    reportMessageId: text().notNull(),
    reportingUserId: text().notNull(),
    status: text().notNull().$type<TicketStatus>(),
    topic: text().notNull(),
    ticketChannelId: text(),
    archive: text(),
    confirmingUserId: text(),
  },
  (table) => [
    uniqueIndex('tickets_reportmessageid_index').on(table.reportMessageId),
    uniqueIndex('tickets_ticketchannelid_index').on(table.ticketChannelId),
  ],
);
