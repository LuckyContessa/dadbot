import { ticketsTable } from './schema.ts';
import { db } from './db.ts';
import { eq } from 'drizzle-orm';

export type TicketStatus = 'pending-review' | 'dismissed' | 'open' | 'closed';
export interface Ticket {
  id?: number;
  reportMessageId: string;
  reportingUserId: string;
  status: TicketStatus;
  topic: string;
  confirmingUserId: string | null;
  ticketChannelId: string | null;
  archive: string | null;
}

export async function getTicketByReport(reportMessageId: string): Promise<Ticket | undefined> {
  const tickets = await db.select().from(ticketsTable).where(eq(ticketsTable.reportMessageId, reportMessageId));
  return tickets[0];
}

export async function getTicketByChannel(ticketChannelId: string): Promise<Ticket | undefined> {
  const tickets = await db.select().from(ticketsTable).where(eq(ticketsTable.ticketChannelId, ticketChannelId));
  return tickets[0];
}

export async function updateTicket(ticket: Ticket) {
  await db
    .update(ticketsTable)
    .set({
      status: ticket.status,
      topic: ticket.topic,
      ticketChannelId: ticket.ticketChannelId,
      archive: ticket.archive,
      confirmingUserId: ticket.confirmingUserId,
    })
    .where(eq(ticketsTable.id, ticket.id!));
}

export async function createTicket(reportMessageId: string, reportingUserId: string, topic: string) {
  const status = 'pending-review';
  await db.insert(ticketsTable).values({
    reportMessageId,
    reportingUserId,
    status,
    topic,
  });
}
