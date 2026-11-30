---
title: Connecting
description: Address, stream behaviour, multiple clients and remote access.
sidebar:
  order: 2
---

## Address

- `127.0.0.1:<port>` from `Game.log`, usually `2942`.
- Plain gRPC over HTTP/2, **no TLS and no authentication**.
- **Loopback only.** The game listens on `127.0.0.1`, not on your LAN address.
  Other devices can't connect, and opening a firewall or router port does not
  change that. (Verified on LIVE 4.10.)
- **No server reflection.** Tools like `grpcurl` need the schema supplied; get it
  from the [schema reference](../../reference/schema/) or with `sctel schema dump`.

## RPCs

| RPC | Builds | |
|---|---|---|
| `TelemetryStream` | all | server-streaming frames |
| `ListTriggerableActions` | 5.0+ | actions you may trigger |
| `TriggerGameAction` | 5.0+ | trigger an action (`action_name`, optional `hold_ms`) |

## Stream behaviour (LIVE 4.10)

- No frames in the main menu. Frames start when you spawn.
- About **16.6 frames per second** (~60 ms apart).
- The `vehicle` section appears ~7 s after you sit in a pilot seat and disappears
  when you leave it.
- **Multiple clients work.** Two concurrent streams received identical frames.

## Remote access

Because the service is loopback only, reaching it from another device needs
something on the gaming PC to relay it:

| Option | Notes |
|---|---|
| `netsh interface portproxy` | No code; Windows admin. Exposes the raw API. |
| A TCP relay (socat, a small program) | Exposes the raw API. |
| SSH tunnel (`ssh -L 2942:127.0.0.1:2942 you@pc`) | Encrypted and authenticated. |
| A bridge that re-serves decoded data | Can be read-only and require a token. Planned in `sctelemetry`. |

:::danger
The API has no authentication, and from 5.0 it can trigger in-game actions.
Do not relay it raw beyond a network you trust, and never expose it to the internet.
:::
