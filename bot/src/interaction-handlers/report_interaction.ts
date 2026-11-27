import { InteractionHandler, InteractionHandlerTypes } from '@sapphire/framework';
import { ButtonInteraction, ChannelType, MessageFlags, PermissionFlagsBits } from 'discord.js';
import slugify from 'slugify';
import { getTicketByReport, updateTicket } from '../db/tickets.ts';
import { renderReport } from '../commands/report.ts';
import { getConfig } from '../config.ts';

export class ReportHandler extends InteractionHandler {
  public constructor(ctx: InteractionHandler.LoaderContext, options: InteractionHandler.Options) {
    super(ctx, {
      ...options,
      interactionHandlerType: InteractionHandlerTypes.Button,
    });
  }

  public override parse(interaction: ButtonInteraction) {
    if (!['dismiss', 'create-channel'].includes(interaction.customId)) {
      return this.none();
    }

    return this.some();
  }

  public async run(interaction: ButtonInteraction) {
    interaction.deferReply({ flags: [MessageFlags.Ephemeral] });

    const messageId = interaction.message.id;
    const ticket = await getTicketByReport(messageId);
    if (!ticket) {
      this.container.logger.error(`Error loading ticket for messageId ${messageId}`);
      return;
    }

    ticket.confirmingUserId = interaction.user.id;

    if (interaction.customId == 'dismiss') {
      ticket.status = 'dismissed';
      await updateTicket(ticket);
      await interaction.message.edit(await renderReport(ticket));
    } else if (interaction.customId == 'create-channel') {
      const config = getConfig().servers.find((s) => s.guildId == interaction.guildId);
      const categoryId = config?.reports?.ticketCategoryId;
      if (categoryId) {
        const channel = await interaction.guild?.channels.create({
          name: slugify(ticket.id + ' ' + ticket.topic),
          type: ChannelType.GuildText,
          topic: `Ticket ${ticket.id}: ${ticket.topic}`,
          parent: categoryId,
          // Permissions do not start synced, so for safety we have to hide
          // the channel from everyone at first
          permissionOverwrites: [
            {
              id: interaction.guild.roles.everyone,
              deny: [PermissionFlagsBits.ViewChannel],
            },
          ],
        });
        // This syncs permissions to the category, allowing mods to view/send
        await channel?.lockPermissions();
        // Finally, allow the reporting user themselves to interact with the channel
        await channel?.permissionOverwrites.create(ticket.reportingUserId, { ViewChannel: true, SendMessages: true });

        if (channel) {
          ticket.status = 'open';
          ticket.ticketChannelId = channel?.id;
          await updateTicket(ticket);
          await interaction.message.edit(await renderReport(ticket));
        } else {
          return interaction.editReply({ content: 'Failed to create channel.' });
        }
      } else {
        return interaction.editReply({ content: "You don't have a ticket section defined." });
      }
    }
    interaction.editReply({ content: 'Successfully created a new ticket channel.' });
  }
}
