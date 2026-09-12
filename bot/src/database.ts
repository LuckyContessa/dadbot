import Database from 'better-sqlite3';
import { Message } from '@dadbot/common';

const db = Database('../data/data.db');

export interface DbMessage {
  id?: number;
  discord_id: string;
  channel_id: string;
  server_id: string;
  author: string;
  content: string;
  timestamp: number;
}
db.prepare(`CREATE TABLE IF NOT EXISTS messages(
    id INTEGER PRIMARY KEY ASC, 
    discord_id TEXT, 
    channel_id TEXT, 
    server_id TEXT, 
    author TEXT, 
    content TEXT, 
    timestamp NUMERIC
);`).run();
db.prepare(`CREATE INDEX IF NOT EXISTS messages_id_index ON messages (id)`);

function fromDbMessage(msg?: DbMessage): Message | undefined {
  if (!msg) return undefined;
  return {
    id: msg.discord_id,
    channelId: msg.channel_id,
    guildId: msg.server_id,
    author: { id: msg.author },
    content: msg.content,
    createdTimestamp: msg.timestamp,
  };
}
function toDbMessage(msg?: Message): DbMessage | undefined {
  if (!msg) return undefined;
  return {
    discord_id: msg.id,
    channel_id: msg.channelId,
    server_id: msg.guildId,
    author: msg.author.id,
    content: msg.content,
    timestamp: msg.createdTimestamp,
  };
}

// TODO: Sweep older messages

const getMessageStatement = db.prepare('SELECT * FROM messages WHERE discord_id = ?');
export function getMessage(discordId: string): Message | undefined {
  return fromDbMessage(getMessageStatement.get(discordId));
}

const updateMessageStatement = db.prepare('UPDATE messages SET content = $content, timestamp = $timestamp WHERE discord_id = $discord_id');
export function updateMessage(msg: Message) {
  updateMessageStatement.run(toDbMessage(msg));
}

const insertMessageStatement = db.prepare(
  'INSERT INTO messages (discord_id, channel_id, server_id, author, content, timestamp) VALUES ($discord_id, $channel_id, $server_id, $author, $content, $timestamp)',
);
export function saveMessage(msg: Message) {
  insertMessageStatement.run(toDbMessage(msg));
}

export type TicketStatus = 'pending-review' | 'dismissed' | 'open' | 'closed';
export interface Ticket {
  id?: number;
  reportMessageId: string;
  reportingUserId: string;
  status: TicketStatus;
  topic: string;
  confirmingUserId?: string;
  ticketChannelId?: string;
  archive?: string;
}
db.prepare(`CREATE TABLE IF NOT EXISTS tickets(
    id INTEGER PRIMARY KEY ASC, 
    reportMessageId TEXT, 
    reportingUserId TEXT,
    status TEXT, 
    topic TEXT, 
    confirmingUserId TEXT NULLABLE,
    ticketChannelId TEXT NULLABLE,
    archive TEXT NULLABLE
);`).run();
db.prepare(`CREATE INDEX IF NOT EXISTS tickets_reportmessageid_index ON tickets (reportMessageId)`);
db.prepare(`CREATE INDEX IF NOT EXISTS tickets_ticketchannelid_index ON tickets (ticketChannelId)`);

const getTicketStatement = db.prepare('SELECT * FROM tickets WHERE reportMessageId = ?');
export function getTicketByReport(reportMessageId: string): Ticket {
  return getTicketStatement.get(reportMessageId);
}
const getTicketByChannelIdStatement = db.prepare('SELECT * FROM tickets WHERE ticketChannelId = ?');
export function getTicketByChannel(ticketChannelId: string): Ticket {
  return getTicketByChannelIdStatement.get(ticketChannelId);
}

const updateTicketStatement = db.prepare(
  'UPDATE tickets SET status = $status, topic = $topic, ticketChannelId = $ticketChannelId, archive = $archive WHERE id = $id',
);
export function updateTicket(ticket: Ticket) {
  updateTicketStatement.run(ticket);
}

const insertTicketStatement = db.prepare(
  'INSERT INTO tickets (reportMessageId, reportingUserId, status, topic) VALUES ($reportMessageId, $reportingUserId, $status, $topic)',
);
export function createTicket(reportMessageId: string, reportingUserId: string, topic: string) {
  const status = 'pending-review';
  insertTicketStatement.run({ reportMessageId, reportingUserId, status, topic });
}
