---
title: Data notes
description: Units, missing values and what actually gets sent.
sidebar:
  order: 4
---

The schema says what *can* be sent. This page is what we have seen the game
send, on LIVE 4.10 unless stated.

## Missing values

- **proto3 omits zero values.** A health of 0 arrives as a missing `current`.
  Use the field's presence (`optional` / has-field), not the zero default.
- **Float max (`3.4028235e38`) means "no value".** `altitude` was always float max;
  `radar_altitude` is float max when there's nothing below. Treat it as unavailable.

## Units

The game sends no units; these are **inferred** from recorded values.

| Field | Inferred unit | Confidence | Evidence |
|---|---|---|---|
| `external_temperature` | °C | high | reads −273.15 (absolute zero) in vacuum |
| `atmospheric_density` | kg/m³ | high | tops out at 1.2, sea-level air |
| `heading` | degrees | high | values like 252–283, too large for radians |
| `health`, `hunger`, `thirst` | 0–100 | high | `Gauge.max` is 100 |
| `hydrogen_fuel`, `boost.output`, `boost.reserves` | 0–1 | medium | full tank reads 1; little variation seen |
| `oxygen`, `pressure` | 0–1 | low | stayed at 1 in testing |
| `speed` | m/s | medium | up to ~1220; not yet compared with the HUD |
| `g_meter` | G | medium-low | spikes to ~70 on impact |
| `vertical_speed_indicator`, `body_temperature` | m/s, °C | guess | `body_temperature.max` is a meaningless 100 |

Units can differ between fields of the same message. Don't assume one scale.

## Never populated (LIVE 4.10)

- all of `force_feedback`, `turret` and `doors`
- `transformation`, `quantum_fuel`, `manufacturer`, weapon `preset_*`
- cruise mode, the advanced HUD flags, gravity generators, radiation, intoxication

There are **no hull or shield fields** in 4.10 at all; they arrive in 5.0
(`vehicle.health`, `vehicle.shields`). The annunciator states (`shld`, `thr`,
`prox`, `wpn`) do change and are the closest 4.10 stand-in for damage.

## Events

Only `ACTOR_LEAVE_SEAT` fired in testing. `ACTOR_ENTER_SEAT`, `DEAD`, `DOWNED`,
`SPAWN` and `RESPAWN` never fired, even across a death and respawn. `GameEvent`
carries only `type`. Detect death from health reaching 0.

## Ship identity

`vehicle.name` is `<class>_<entityId>`, alongside `class_name` and `type`.
`manufacturer` is always empty. There is no position data.

## Not yet tested

Ground vehicles, 5.0 behaviour in a live session (events, units, actions), and the
PTU action triggers.
