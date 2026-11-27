import { ApplyOptions } from '@sapphire/decorators';
import { Listener } from '@sapphire/framework';
import { EmbedBuilder, GatewayDispatchEvents, type GatewayMessageUpdateDispatch } from 'discord.js';
import { getMessage, updateMessage } from '../db/messages.ts';
import { getServerConfig } from '../config.ts';

@ApplyOptions<Listener.Options>(({ container }) => ({
  emitter: container.client.ws,
  event: GatewayDispatchEvents.MessageUpdate,
}))
export class MessageUpdateEditLogListener extends Listener {
  public async run(data: GatewayMessageUpdateDispatch['d']) {
    this.container.logger.debug(`UPDATE: ${JSON.stringify(data)}`);
    if (data.author.bot) {
      return;
    }

    const editLogChannelId = getServerConfig(data.guild_id)?.editLog?.editLogChannelId;
    if (!editLogChannelId) {
      this.container.logger.info(`A message was edited, but edit logs are not enabled: ${JSON.stringify(data)}`);
      return;
    }

    const oldMsg = await getMessage(data.id);
    if (!oldMsg) {
      this.container.logger.info(`A message was updated, but we don't have the original: ${JSON.stringify(data)}`);
      return;
    }

    const author = await this.container.client.users.fetch(oldMsg.author.id);
    const logChannel = await this.container.client.channels.fetch(editLogChannelId);

    const embed = new EmbedBuilder()
      .setColor(0xffaa00)
      .setAuthor({ name: author.displayName, iconURL: author.avatarURL() || undefined })
      .setDescription(
        oldMsg.content +
          `\n-# [(go to message)](https://discord.com/channels/${oldMsg.guildId}/${oldMsg.channelId}/${oldMsg.id})`,
      )
      .setFooter({ text: 'Message Edited' })
      .setTimestamp(new Date());

    if (logChannel?.isSendable()) {
      await logChannel.send({ embeds: [embed] });
    }

    await updateMessage({
      ...oldMsg,
      content: data.content,
    });
  }
}
