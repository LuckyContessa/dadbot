import { db } from './db.ts';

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
db.prepare(
  `CREATE TABLE IF NOT EXISTS tickets(
    id INTEGER PRIMARY KEY ASC, 
    reportMessageId TEXT, 
    reportingUserId TEXT,
    status TEXT, 
    topic TEXT, 
    confirmingUserId TEXT NULLABLE,
    ticketChannelId TEXT NULLABLE,
    archive TEXT NULLABLE
);`,
).run();
db.prepare(`CREATE INDEX IF NOT EXISTS tickets_reportmessageid_index ON tickets (reportMessageId)`);
db.prepare(`CREATE INDEX IF NOT EXISTS tickets_ticketchannelid_index ON tickets (ticketChannelId)`);

const getTicketStatement = db.prepare('SELECT * FROM tickets WHERE reportMessageId = ?');
export function getTicketByReport(reportMessageId: string): Ticket | undefined {
  return getTicketStatement.get(reportMessageId) as Ticket | undefined;
}
const getTicketByChannelIdStatement = db.prepare('SELECT * FROM tickets WHERE ticketChannelId = ?');
export function getTicketByChannel(ticketChannelId: string): Ticket | undefined {
  return getTicketByChannelIdStatement.get(ticketChannelId) as Ticket | undefined;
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
