import { ApplyOptions } from '@sapphire/decorators';
import { Listener } from '@sapphire/framework';
import { EmbedBuilder, GatewayDispatchEvents, type GatewayMessageDeleteDispatch } from 'discord.js';
import { getMessage } from '../db/messages.ts';
import { getServerConfig } from '../config.ts';

@ApplyOptions<Listener.Options>(({ container }) => ({
  emitter: container.client.ws,
  event: GatewayDispatchEvents.MessageDelete,
}))
export class MessageDeleteEditLogListener extends Listener {
  public async run(data: GatewayMessageDeleteDispatch['d']) {
    this.container.logger.debug(`EDIT: ${JSON.stringify(data)}`);
    const msg = await getMessage(data.id);
    if (!msg) {
      this.container.logger.info(`A message was deleted, but we don't have the original: ${JSON.stringify(data)}`);
      return;
    }

    const editLogChannelId = getServerConfig(msg.guildId)?.editLog?.editLogChannelId;
    if (!editLogChannelId) {
      // Edit logs not enabled for this message
      this.container.logger.info(`A message was deleted, but delete logs are not enabled: ${JSON.stringify(data)}`);
      return;
    }

    const author = await this.container.client.users.fetch(msg.author.id);
    const editLogChannel = await this.container.client.channels.fetch(editLogChannelId);

    const embed = new EmbedBuilder()
      .setColor(0xff0000)
      .setAuthor({ name: author.displayName, iconURL: author.avatarURL() || undefined })
      .setDescription(
        msg.content + `\n-# [(go to channel)](https://discord.com/channels/${msg.guildId}/${msg.channelId})`,
      )
      .setFooter({ text: 'Message Deleted' })
      .setTimestamp(new Date());

    if (editLogChannel?.isSendable()) {
      await editLogChannel.send({ embeds: [embed] });
    }
  }
}
