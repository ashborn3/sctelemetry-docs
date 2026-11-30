---
title: Enable telemetry
description: Turn on the game's telemetry service on LIVE and PTU.
sidebar:
  order: 1
---

The telemetry service is off by default. How you enable it depends on the channel.

## LIVE (4.10)

Set this environment variable for your Windows user, then **fully restart the RSI
Launcher** (quit it from the tray, not just close the window):

```
GRPC_CLIENT_SERVER_ENABLED=true
```

For example, in PowerShell:

```powershell
[Environment]::SetEnvironmentVariable("GRPC_CLIENT_SERVER_ENABLED", "true", "User")
```

This sets it under `HKCU\Environment`. Verified on 4.10.

## PTU (5.0)

Add to `StarCitizen\PTU\user.cfg`:

```
server.game.telemetry.enabled = 1
server.game.telemetry.trigger.actions.enabled = 1
```

The second line is only needed for `TriggerGameAction`.

:::caution[Not yet verified]
These cvars exist only in the 5.0 exe, and this is the reported way to enable 5.0.
We have not yet confirmed it in a live 5.0 session.
:::

## Check that it is running

After launch, `Game.log` in the channel folder contains a line like:

```
[sc.game.telemetry.v1.GameTelemetryService]: 127.0.0.1:2942 [Insecure]
```

The port is usually `2942`; some setups report `50051`. Use the port from this line.

## Other cvars

Both the 4.10 and 5.0 exes also contain `server.game.telemetry.stream.interval.ms`,
`server.game.telemetry.generate.without.clients` and `server.game.telemetry.test.data`.
We have not documented their effect yet.
