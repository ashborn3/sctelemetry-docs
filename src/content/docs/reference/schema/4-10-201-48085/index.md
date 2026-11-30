---
title: "sc-alpha-4.10.0 (LIVE)"
description: "Telemetry schema for Star Citizen build 4.10.201.48085."
sidebar:
  label: "sc-alpha-4.10.0 (LIVE)"
  order: 30
---

:::note[Generated]
Generated from the `sctelemetry` snapshot for build `4.10.201.48085` (schema hash `d43427ea35bf`). Do not edit by hand.
:::

| | |
|---|---|
| Build (exe FileVersion) | `4.10.201.48085` |
| Game branch | `sc-alpha-4.10.0` |
| Current on | LIVE |
| Extracted from | LIVE install, 2026-11-30 |
| Schema hash | `d43427ea35bf6876fb2edcc2ba5a5bbd3535d16f4815aeda3c1ab7285cbc2f04` |
| Messages / enums | 28 / 9 |

- [Messages](messages/)
- [Enums](enums/)

## RPCs

Service `sc.game.telemetry.v1.GameTelemetryService`

| RPC | Request | Response | Streaming |
|---|---|---|---|
| `TelemetryStream` | [`TelemetryStreamRequest`](messages/#telemetrystreamrequest) | [`TelemetryStreamResponse`](messages/#telemetrystreamresponse) | server |

## Stream frame

Each `TelemetryStream` message is a `TelemetryStreamResponse` with these top-level sections:

| Field | # | Type |
|---|---|---|
| `vehicle` | 3 | [`VehicleFrame`](messages/#vehicleframe) |
| `weapons` | 4 | [`WeaponsFrame`](messages/#weaponsframe) |
| `events` | 5 | [`EventsFrame`](messages/#eventsframe) |
| `actor` | 6 | [`ActorFrame`](messages/#actorframe) |
| `force_feedback` | 7 | [`ForceFeedbackFrame`](messages/#forcefeedbackframe) |
| `turret` | 8 | [`TurretFrame`](messages/#turretframe) |

