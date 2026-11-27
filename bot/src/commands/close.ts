import { Command } from '@sapphire/framework';
import { MessageFlags, PermissionFlagsBits } from 'discord.js';
import { getConfig } from '../config.ts';
import { getTicketByChannel, updateTicket } from '../db/tickets.ts';
import { isGuildBasedChannel } from '@sapphire/discord.js-utilities';
import { renderReport } from './report.ts';

export class CloseCommand extends Command {
  public constructor(context: Command.LoaderContext, options: Command.Options) {
    super(context, {
      ...options,
      name: 'close',
      description: 'Closes a ticket and archives the transcript',
      requiredUserPermissions: PermissionFlagsBits.ManageChannels | PermissionFlagsBits.ManageMessages,
    });
  }

  public override registerApplicationCommands(registry: Command.Registry) {
    const guildIds = getConfig().servers.map((s) => s.guildId);

    registry.registerChatInputCommand(
      (builder) => {
        builder
          .setName(this.name)
          .setDescription(this.description)
          .setDefaultMemberPermissions(PermissionFlagsBits.ManageChannels | PermissionFlagsBits.ManageMessages);
      },
      { idHints: [], guildIds },
    );
  }

  public override async chatInputRun(interaction: Command.ChatInputCommandInteraction) {
    const reportConfig = getConfig().servers.find((s) => s.guildId == interaction.guildId)?.reports;
    if (!reportConfig) {
      return interaction.reply({ content: 'Reports are not enabled on this server.', flags: [MessageFlags.Ephemeral] });
    }

    const channelId = interaction.channelId;
    const ticket = await getTicketByChannel(channelId);
    if (!ticket || !isGuildBasedChannel(interaction.channel)) {
      return interaction.reply({
        content: 'You must run this command from within the ticket channel.',
        flags: [MessageFlags.Ephemeral],
      });
    }

    await interaction.reply({ content: 'Hang tight, archiving ticket...', flags: [MessageFlags.Ephemeral] });
    const reportChannel = await this.container.client.channels.fetch(reportConfig.reportChannelId);
    if (reportChannel?.isSendable()) {
      const reportMessage = await reportChannel.messages.fetch(ticket.reportMessageId);
      const ticketMsgs = await interaction.channel?.messages.fetch();
      let archive = `Ticket ${ticket.id} Transcript | Channel: ${interaction.channel.name}`;
      ticketMsgs
        ?.reverse()
        .forEach(
          (m) =>
            (archive += `\n[${new Date(m.createdTimestamp).toLocaleString()}][${m.author.displayName}] ${m.content}`),
        );
      ticket.archive = archive;
      ticket.status = 'closed';
      ticket.confirmingUserId = interaction.user.id;
      await updateTicket(ticket);

      await reportMessage.edit(await renderReport(ticket));
      await interaction.channel.delete();
    }
  }
}
