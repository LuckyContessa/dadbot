# Dadbot

Dadbot is a bot designed for Dad's Own Discord. Obey the server.

## Layout

`./bot/` is the root for the bot itself. It's written in Typescript using the [Sapphire framework](https://sapphirejs.dev/). Sapphire has a
convention-based project layout. Commands go in `./bot/src/commands/`, interaction handlers in `./bot/src/interaction-handlers`, listeners
go in `./bot/src/listeners` and API routes go in `./bot/src/routes`. Our custom code for accessing the database is in `./bot/src/db`.

`./common/` is where code that is common between the frontend and the bot lives. These are interfaces and type definitions for server config
and data model that the bot serves and the frontend consumes.

`./dashboard/` is the root for the bot's frontend. This is a typical [Vite project](https://vite.dev/) using React.

`./data/` is where any persistent data is stored. This includes server config (see `example-config.yml`) and the database file itself.

## Bot Functionality

Dadbot has several slash commands:

- `/clear <num>` - Purge the most recent `num` messages from a channel. Requires `ManageMessages` permissions.
- `/close` - Closes a ticket and archives the transcript. Must be called from within a ticket channel. Requires `ManageChannels` and `ManageMessages` permissions.
- `/highlow` - Starts a guessing game. Predict whether the next number will be higher or lower than the previous.
- `/ping` - A health check command. Dadbot will respond if it's alive.
- `/report <topic>` - Report a user's behavior, described in `topic`. Mods can then open a ticket or dismiss the report.

Dadbot can also be configured to report when messages have been edited or deleted. The previous version will show up in a specific channel for monitoring.

Dadbot also serves as the backend for the dashboard. Users viewing the dashboard load information directly from the running dadbot instance. The
purpose of the dashboard is to make bot configuration and monitoring easier.

## Contact

Reach out to `@contessa` on discord if you have questions or concerns.