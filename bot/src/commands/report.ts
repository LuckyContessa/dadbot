import { Command, container } from '@sapphire/framework';
import {
  ActionRowBuilder,
  AttachmentBuilder,
  type BaseMessageOptions,
  ButtonBuilder,
  ButtonStyle,
  Colors,
  EmbedBuilder,
  MessageFlags,
} from 'discord.js';
import { getConfig } from '../config.ts';
import { createTicket, getTicketByReport, type Ticket } from '../db/tickets.ts';

export class ReportCommand extends Command {
  public constructor(context: Command.LoaderContext, options: Command.Options) {
    super(context, {
      ...options,
      name: 'report',
      description: 'Notify the moderators of something they should address',
      options: ['topic'],
    });
  }

  public override registerApplicationCommands(registry: Command.Registry) {
    const guildIds = getConfig().servers.map((s) => s.guildId);

    registry.registerChatInputCommand(
      (builder) => {
        builder
          .setName(this.name)
          .setDescription(this.description)
          .addStringOption((o) =>
            o
              .setName('topic')
              .setDescription('How can the mods help?')
              .setMinLength(4)
              .setMaxLength(30)
              .setRequired(true),
          );
      },
      { idHints: [], guildIds },
    );
  }

  public override async chatInputRun(interaction: Command.ChatInputCommandInteraction) {
    const reportConfig = getConfig().servers.find((s) => s.guildId == interaction.guildId)?.reports;
    if (!reportConfig) {
      return interaction.reply({ content: 'Reports are not enabled on this server.', flags: [MessageFlags.Ephemeral] });
    }

    const topic = interaction.options.getString('topic');
    if (!topic) {
      return interaction.reply({
        content: "Try again, but tell us what you're reporting.",
        flags: [MessageFlags.Ephemeral],
      });
    }

    await interaction.deferReply({ flags: [MessageFlags.Ephemeral] });
    const reportChannel = await this.container.client.channels.fetch(reportConfig.reportChannelId);
    if (reportChannel?.isSendable()) {
      const msg = await reportChannel.send({ content: 'Incoming report...' });
      await createTicket(msg.id, interaction.user.id, topic);
      const ticket = await getTicketByReport(msg.id);
      if (ticket) {
        await msg.edit(await renderReport(ticket));
      } else {
        this.container.logger.error('Error creating ticket!');
      }
    }

    await interaction.editReply({
      content: "I've let the mods know. They'll follow up if they need more information.",
    });
  }
}

const statusInfo: Record<string, [string, string, number]> = {
  'pending-review': ['New Report', 'Considered', Colors.Red],
  dismissed: ['Report Dismissed', 'Dismissed', Colors.Grey],
  open: ['Ticket Opened', 'Opened', Colors.Green],
  closed: ['Ticket Closed', 'Closed', Colors.DarkGreen],
};

export async function renderReport(ticket: Ticket): Promise<BaseMessageOptions> {
  const embed = new EmbedBuilder();

  const [title, action, color] = statusInfo[ticket.status] ?? ['Unknown Ticket Status', Colors.Grey];
  embed
    .setTitle(title)
    .setDescription(`Topic: ${ticket.topic}`)
    .setColor(color || null)
    .setTimestamp(new Date());

  const reporter = await container.client.users.fetch(ticket.reportingUserId);
  embed.setAuthor({
    name: reporter.displayName,
    iconURL: reporter.avatarURL() ?? undefined,
  });

  if (ticket.status !== 'pending-review' && ticket.confirmingUserId) {
    const confirmer = await container.client.users.fetch(ticket.confirmingUserId);
    embed.setFooter({
      text: `${action} by ${confirmer.displayName}`,
      iconURL: confirmer.avatarURL() ?? undefined,
    });
  }

  const actionButtons = [
    new ActionRowBuilder<ButtonBuilder>().addComponents(
      new ButtonBuilder().setCustomId('dismiss').setLabel('Dismiss').setEmoji('❌').setStyle(ButtonStyle.Secondary),
      new ButtonBuilder()
        .setCustomId('create-channel')
        .setLabel('Create Channel')
        .setEmoji('📝')
        .setStyle(ButtonStyle.Primary),
    ),
  ];
  const components = ticket.status === 'pending-review' ? actionButtons : [];
  const files = ticket.archive
    ? [new AttachmentBuilder(Buffer.from(ticket.archive, 'utf-8'), { name: `Ticket-${ticket.id}-Archive.txt` })]
    : undefined;

  return {
    content: '',
    embeds: [embed],
    files,
    components,
  };
}
