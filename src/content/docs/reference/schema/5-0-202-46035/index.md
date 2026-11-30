---
title: "sc-alpha-5.0.0 (PTU)"
description: "Telemetry schema for Star Citizen build 5.0.202.46035."
sidebar:
  label: "sc-alpha-5.0.0 (PTU)"
  order: 20
---

:::note[Generated]
Generated from the `sctelemetry` snapshot for build `5.0.202.46035` (schema hash `26fc796bf043`). Do not edit by hand.
:::

| | |
|---|---|
| Build (exe FileVersion) | `5.0.202.46035` |
| Game branch | `sc-alpha-5.0.0` |
| Current on | PTU |
| Extracted from | PTU install, 2026-11-30 |
| Schema hash | `26fc796bf0432b8d7b0320131bbe67cc0ea4333cad84548d3dea1202355467b9` |
| Messages / enums | 47 / 14 |

- [Messages](messages/)
- [Enums](enums/)

## RPCs

Service `sc.game.telemetry.v1.GameTelemetryService`

| RPC | Request | Response | Streaming |
|---|---|---|---|
| `TelemetryStream` | [`TelemetryStreamRequest`](messages/#telemetrystreamrequest) | [`TelemetryStreamResponse`](messages/#telemetrystreamresponse) | server |
| `TriggerGameAction` | [`TriggerGameActionRequest`](messages/#triggergameactionrequest) | [`TriggerGameActionResponse`](messages/#triggergameactionresponse) | unary |
| `ListTriggerableActions` | [`ListTriggerableActionsRequest`](messages/#listtriggerableactionsrequest) | [`ListTriggerableActionsResponse`](messages/#listtriggerableactionsresponse) | unary |

## Stream frame

Each `TelemetryStream` message is a `TelemetryStreamResponse` with these top-level sections:

| Field | # | Type |
|---|---|---|
| `header` | 1 | [`FrameHeader`](messages/#frameheader) |
| `vehicle` | 3 | [`VehicleFrame`](messages/#vehicleframe) |
| `weapons` | 4 | [`WeaponsFrame`](messages/#weaponsframe) |
| `events` | 5 | [`EventsFrame`](messages/#eventsframe) |
| `actor` | 6 | [`ActorFrame`](messages/#actorframe) |
| `force_feedback` | 7 | [`ForceFeedbackFrame`](messages/#forcefeedbackframe) |
| `turret` | 8 | [`TurretFrame`](messages/#turretframe) |
| `game` | 9 | [`GameFrame`](messages/#gameframe) |

