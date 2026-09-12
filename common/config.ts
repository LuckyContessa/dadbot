/** Top level config object, stored in a config.yml */
export interface Config {
  /** Switch into development mode */
  devMode?: boolean;
  /** The url on which dadbot should listen */
  homeUrl?: string;
  /** Secret discord bot token */
  botToken?: string;
  /** Secret discord clientId */
  clientId?: string;
  /** Secret discord client secret */
  clientSecret?: string;
  /** Bot owner has access to everything */
  ownerUserId?: string;
  /** Per-server configuration */
  servers: ServerConfig[];
}

/** Per-server configuration */
export interface ServerConfig {
  /** The discord guildId, right click > copy server info */
  guildId: string;
  /** String name for the role determining who can change settings */
  managerRole: string;
  /** Settings for edit tracking */
  editLog?: EditLogConfig;
  /** Settings for reaction roles */
  reactionRoles?: ReactionRolesConfig;
  /** Settings for reports */
  reports?: ReportsConfig;
}

/** Settings for edit tracking */
export interface EditLogConfig {
  /** The channelId where notifications will appear, right click > copy channel id */
  editLogChannelId: string;
}

/** Settings for reaction roles */
export interface ReactionRolesConfig {
  /** A source of roles, I guess */
  sources?: ReactionRoleSource[];
}

/** A source of roles, I guess */
export interface ReactionRoleSource {
  /** The message on which one must react */
  messageId: string;
  /** The channel the message is in */
  channelId: string;
  /** Map of reaction name to role name */
  roles: Record<ReactionName, RoleName>;
}

/** The reaction that will result in a role */
export type ReactionName = string;
/** The role that will be assigned */
export type RoleName = string;

export interface ReportsConfig {
  /** The channel in which mods see the report */
  reportChannelId: string;
  /** The category where ticket channels get created */
  ticketCategoryId: string;
  /** Ticket content gets archived in this channel */
  archiveChannelId: string;
}
