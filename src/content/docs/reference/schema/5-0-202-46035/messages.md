---
title: "Messages: sc-alpha-5.0.0 (PTU)"
sidebar:
  label: "Messages"
  order: 21
---

:::note[Generated]
Generated from the `sctelemetry` snapshot for build `5.0.202.46035` (schema hash `26fc796bf043`). Do not edit by hand.
:::

## ActorContract

| Field | # | Type | Label |
|---|---|---|---|
| `revision` | 1 | `uint32` |  |
| `details` | 2 | [`ContractDetails`](#contractdetails) | optional |

## ActorEnvironment

| Field | # | Type | Label |
|---|---|---|---|
| `external_temperature` | 1 | `float` |  |
| `ambient_radiation_rate` | 2 | `float` |  |
| `breathable_atmosphere` | 3 | `bool` |  |

## ActorFrame

| Field | # | Type | Label |
|---|---|---|---|
| `vitals` | 1 | [`ActorVitals`](#actorvitals) |  |
| `state` | 2 | [`ActorState`](#actorstate) |  |
| `environment` | 3 | [`ActorEnvironment`](#actorenvironment) |  |

## ActorLocation

| Field | # | Type | Label |
|---|---|---|---|
| `hierarchy` | 1 | [`LocationName`](#locationname) | repeated |
| `jurisdiction` | 2 | [`LocationName`](#locationname) | optional |
| `armistice_zone` | 3 | `bool` |  |

## ActorState

| Field | # | Type | Label |
|---|---|---|---|
| `locomotion` | 1 | [`ActorLocomotionState`](../enums/#actorlocomotionstate) |  |
| `crew_role` | 2 | [`ActorCrewRole`](../enums/#actorcrewrole) |  |
| `seat_name` | 3 | `string` |  |
| `uec_balance` | 4 | `int64` |  |
| `operator_mode` | 5 | [`ActorOperatorMode`](../enums/#actoroperatormode) | optional |
| `location` | 6 | [`ActorLocation`](#actorlocation) | optional |
| `tracked_contract` | 7 | [`ActorContract`](#actorcontract) | optional |
| `crime_stat` | 8 | `uint32` |  |
| `player_name` | 9 | `string` |  |

## ActorVitals

| Field | # | Type | Label |
|---|---|---|---|
| `health` | 1 | [`Gauge`](#gauge) |  |
| `oxygen` | 2 | [`Gauge`](#gauge) |  |
| `hunger` | 3 | [`Gauge`](#gauge) |  |
| `thirst` | 4 | [`Gauge`](#gauge) |  |
| `body_temperature` | 5 | [`Gauge`](#gauge) |  |
| `heart_rate` | 7 | `float` |  |
| `gravity` | 8 | `float` |  |
| `pressure` | 9 | `float` |  |
| `intoxication_level` | 10 | `int32` |  |

## Availability

| Field | # | Type | Label |
|---|---|---|---|
| `enabled` | 1 | `bool` |  |
| `active` | 2 | `bool` |  |

## AxisFeedback

| Field | # | Type | Label |
|---|---|---|---|
| `resistance` | 1 | `float` |  |
| `damping` | 2 | `float` |  |

## ContractDetails

| Field | # | Type | Label |
|---|---|---|---|
| `contract_id` | 1 | `string` |  |
| `title` | 2 | `string` |  |
| `giver_name` | 3 | `string` |  |
| `current_objective` | 4 | [`ContractObjective`](#contractobjective) | optional |
| `objectives_completed` | 5 | `uint32` |  |
| `objectives_total` | 6 | `uint32` |  |
| `ends_at_unix_ms` | 7 | `int64` | optional |

## ContractObjective

| Field | # | Type | Label |
|---|---|---|---|
| `text` | 1 | `string` |  |

## Countermeasures

| Field | # | Type | Label |
|---|---|---|---|
| `type` | 1 | [`Countermeasures.CountermeasureType`](../enums/#countermeasurescountermeasuretype) |  |
| `amount` | 2 | `uint32` |  |

## EventsFrame

| Field | # | Type | Label |
|---|---|---|---|
| `events` | 1 | [`GameEvent`](#gameevent) | repeated |

## FeedbackAxes

| Field | # | Type | Label |
|---|---|---|---|
| `x` | 1 | [`AxisFeedback`](#axisfeedback) |  |
| `y` | 2 | [`AxisFeedback`](#axisfeedback) |  |
| `z` | 3 | [`AxisFeedback`](#axisfeedback) |  |

## ForceFeedbackFrame

| Field | # | Type | Label |
|---|---|---|---|
| `angular` | 2 | [`FeedbackAxes`](#feedbackaxes) |  |
| `linear` | 3 | [`FeedbackAxes`](#feedbackaxes) |  |
| `gunfire` | 4 | `float` |  |
| `stick_shaker` | 5 | `float` |  |

## FrameHeader

| Field | # | Type | Label |
|---|---|---|---|
| `sequence` | 1 | `uint64` |  |
| `game_time_unix_ms` | 2 | `int64` |  |

## GameDebugInfo

| Field | # | Type | Label |
|---|---|---|---|
| `fps` | 1 | `float` |  |
| `frame_time_ms` | 2 | `float` |  |
| `main_thread_ms` | 3 | `float` |  |
| `render_thread_ms` | 4 | `float` |  |
| `gpu_ms` | 5 | `float` | optional |
| `vram` | 6 | [`VideoMemory`](#videomemory) | optional |
| `network` | 7 | [`NetworkStats`](#networkstats) | optional |
| `server` | 8 | [`ServerPerformance`](#serverperformance) | optional |
| `universe_time_unix_ms` | 9 | `int64` |  |
| `shard_id` | 10 | `string` | optional |
| `shard_name` | 11 | `string` | optional |

## GameEvent

| Field | # | Type | Label |
|---|---|---|---|
| `type` | 1 | [`GameEvent.GameEventType`](../enums/#gameeventgameeventtype) |  |

## GameFrame

| Field | # | Type | Label |
|---|---|---|---|
| `state` | 1 | [`GameState`](../enums/#gamestate) |  |
| `menu_open` | 2 | `bool` |  |
| `game_mode` | 3 | `string` |  |
| `debug` | 5 | [`GameDebugInfo`](#gamedebuginfo) | optional |

## Gauge

| Field | # | Type | Label |
|---|---|---|---|
| `current` | 1 | `float` |  |
| `max` | 2 | `float` |  |

## ListTriggerableActionsRequest

_No fields._

## ListTriggerableActionsResponse

| Field | # | Type | Label |
|---|---|---|---|
| `actions` | 1 | [`TriggerableAction`](#triggerableaction) | repeated |

## LocationName

| Field | # | Type | Label |
|---|---|---|---|
| `id` | 1 | `string` |  |
| `display_name` | 2 | `string` |  |

## NetworkStats

| Field | # | Type | Label |
|---|---|---|---|
| `ping_ms` | 1 | `float` |  |
| `packet_loss_percent` | 2 | `float` |  |
| `bits_per_second_in` | 3 | `uint32` |  |
| `bits_per_second_out` | 4 | `uint32` |  |

## ServerPerformance

| Field | # | Type | Label |
|---|---|---|---|
| `fps` | 1 | `float` |  |
| `min_frame_time_ms` | 2 | `float` |  |
| `max_frame_time_ms` | 3 | `float` |  |
| `hitch_count` | 4 | `uint32` |  |

## TelemetryStreamRequest

_No fields._

## TelemetryStreamResponse

| Field | # | Type | Label |
|---|---|---|---|
| `header` | 1 | [`FrameHeader`](#frameheader) |  |
| `vehicle` | 3 | [`VehicleFrame`](#vehicleframe) |  |
| `weapons` | 4 | [`WeaponsFrame`](#weaponsframe) |  |
| `events` | 5 | [`EventsFrame`](#eventsframe) |  |
| `actor` | 6 | [`ActorFrame`](#actorframe) |  |
| `force_feedback` | 7 | [`ForceFeedbackFrame`](#forcefeedbackframe) |  |
| `turret` | 8 | [`TurretFrame`](#turretframe) |  |
| `game` | 9 | [`GameFrame`](#gameframe) |  |

## TriggerableAction

| Field | # | Type | Label |
|---|---|---|---|
| `action_name` | 1 | `string` |  |
| `category` | 2 | `string` |  |
| `holdable` | 3 | `bool` |  |

## TriggerGameActionRequest

| Field | # | Type | Label |
|---|---|---|---|
| `action_name` | 1 | `string` |  |
| `hold_ms` | 2 | `uint32` | optional |

## TriggerGameActionResponse

| Field | # | Type | Label |
|---|---|---|---|
| `status` | 1 | [`TriggerGameActionStatus`](../enums/#triggergameactionstatus) |  |
| `message` | 2 | `string` |  |

## TurretFrame

| Field | # | Type | Label |
|---|---|---|---|
| `light_amplification` | 1 | `bool` |  |

## VehicleAnnunciator

| Field | # | Type | Label |
|---|---|---|---|
| `pwr` | 1 | [`VehicleAnnunciator.AnnunciatorState`](../enums/#vehicleannunciatorannunciatorstate) |  |
| `wpn` | 2 | [`VehicleAnnunciator.AnnunciatorState`](../enums/#vehicleannunciatorannunciatorstate) |  |
| `thr` | 3 | [`VehicleAnnunciator.AnnunciatorState`](../enums/#vehicleannunciatorannunciatorstate) |  |
| `shld` | 4 | [`VehicleAnnunciator.AnnunciatorState`](../enums/#vehicleannunciatorannunciatorstate) |  |
| `cool` | 5 | [`VehicleAnnunciator.AnnunciatorState`](../enums/#vehicleannunciatorannunciatorstate) |  |
| `qdrv` | 6 | [`VehicleAnnunciator.AnnunciatorState`](../enums/#vehicleannunciatorannunciatorstate) |  |
| `radr` | 7 | [`VehicleAnnunciator.AnnunciatorState`](../enums/#vehicleannunciatorannunciatorstate) |  |
| `prox` | 8 | [`VehicleAnnunciator.AnnunciatorState`](../enums/#vehicleannunciatorannunciatorstate) |  |
| `hit` | 9 | [`VehicleAnnunciator.AnnunciatorState`](../enums/#vehicleannunciatorannunciatorstate) |  |
| `misl` | 10 | [`VehicleAnnunciator.AnnunciatorState`](../enums/#vehicleannunciatorannunciatorstate) |  |

## VehicleDoorState

| Field | # | Type | Label |
|---|---|---|---|
| `open_state` | 1 | [`VehicleDoorState.DoorOpenState`](../enums/#vehicledoorstatedooropenstate) |  |
| `lock_state` | 2 | [`VehicleDoorState.DoorLockState`](../enums/#vehicledoorstatedoorlockstate) |  |

## VehicleFlight

| Field | # | Type | Label |
|---|---|---|---|
| `state` | 1 | [`VehicleFlightState`](#vehicleflightstate) |  |
| `settings` | 2 | [`VehicleFlightSettings`](#vehicleflightsettings) |  |
| `instruments` | 3 | [`VehicleFlightInstruments`](#vehicleflightinstruments) |  |

## VehicleFlightInstruments

| Field | # | Type | Label |
|---|---|---|---|
| `speed` | 1 | `float` |  |
| `hydrogen_fuel` | 2 | `float` |  |
| `quantum_fuel` | 3 | `float` | optional |
| `g_meter` | 4 | [`Gauge`](#gauge) | optional |
| `boost` | 5 | [`VehicleThrusterBoost`](#vehiclethrusterboost) |  |
| `altitude` | 6 | `float` | optional |
| `radar_altitude` | 7 | `float` |  |
| `vertical_speed_indicator` | 8 | `float` |  |
| `atmospheric_density` | 9 | `float` |  |
| `heading` | 10 | `float` |  |

## VehicleFlightSettings

| Field | # | Type | Label |
|---|---|---|---|
| `ifcs_coupled` | 1 | [`Availability`](#availability) |  |
| `ifcs_esp` | 2 | [`Availability`](#availability) |  |
| `ifcs_gravity_compensation` | 3 | [`Availability`](#availability) |  |
| `ifcs_g_safe` | 4 | [`Availability`](#availability) |  |
| `ifcs_cruise_mode` | 5 | [`Availability`](#availability) |  |
| `ifcs_spacebreak_enables_boost` | 6 | `bool` |  |
| `ifcs_speed_limiter` | 7 | [`Availability`](#availability) |  |
| `ifcs_proximity_assist` | 8 | [`Availability`](#availability) |  |
| `ifcs_proximity_assist_landing` | 9 | [`Availability`](#availability) |  |
| `ifcs_stability` | 10 | [`Availability`](#availability) |  |
| `ifcs_core` | 11 | [`Availability`](#availability) |  |
| `advanced_hud_enabled_scm` | 12 | `bool` |  |
| `advanced_hud_enabled_nav` | 13 | `bool` |  |
| `advanced_hud_labels` | 14 | `bool` |  |
| `course_prediction` | 15 | `bool` |  |
| `ifcs_wind_compensation` | 16 | [`Availability`](#availability) |  |
| `ifcs_g_safe_disabled_by_boost` | 17 | `bool` |  |
| `ifcs_command_behaviour` | 18 | [`Availability`](#availability) |  |
| `flight_light_amplification` | 19 | `bool` |  |

## VehicleFlightState

| Field | # | Type | Label |
|---|---|---|---|
| `is_landed` | 1 | `bool` |  |
| `gear` | 2 | [`VehicleComponentDeploymentState`](../enums/#vehiclecomponentdeploymentstate) | optional |
| `vtol` | 3 | [`VehicleComponentDeploymentState`](../enums/#vehiclecomponentdeploymentstate) | optional |
| `transformation` | 4 | [`VehicleComponentDeploymentState`](../enums/#vehiclecomponentdeploymentstate) | optional |

## VehicleFrame

| Field | # | Type | Label |
|---|---|---|---|
| `state` | 2 | [`VehicleState`](#vehiclestate) |  |

## VehicleMasterModeState

| Field | # | Type | Label |
|---|---|---|---|
| `mode` | 1 | [`VehicleMasterMode`](../enums/#vehiclemastermode) |  |
| `spooled` | 2 | `bool` |  |

## VehiclePowerState

| Field | # | Type | Label |
|---|---|---|---|
| `powerplants` | 1 | `bool` |  |
| `engines` | 2 | `bool` |  |
| `weapons` | 3 | `bool` |  |
| `coolers` | 4 | `bool` |  |
| `life_support` | 5 | `bool` |  |
| `gravity_generators` | 6 | `bool` |  |
| `sensors` | 7 | `bool` |  |
| `shield_generators` | 8 | `bool` |  |
| `shield_emitters` | 9 | `bool` |  |

## VehicleQuantumTravel

| Field | # | Type | Label |
|---|---|---|---|
| `state` | 1 | [`QuantumTravelState`](../enums/#quantumtravelstate) |  |
| `spool_ratio` | 2 | `float` |  |
| `calibration_ratio` | 3 | `float` |  |
| `destination` | 4 | [`LocationName`](#locationname) | optional |
| `eta_seconds` | 5 | `float` | optional |
| `remaining_distance_m` | 6 | `double` | optional |

## VehicleShields

| Field | # | Type | Label |
|---|---|---|---|
| `level` | 1 | `float` |  |
| `faces` | 2 | `float` | repeated |

## VehicleState

| Field | # | Type | Label |
|---|---|---|---|
| `name` | 1 | `string` |  |
| `class_name` | 2 | `string` |  |
| `manufacturer` | 3 | `string` |  |
| `type` | 4 | [`VehicleType`](../enums/#vehicletype) |  |
| `lights_enabled` | 5 | `bool` |  |
| `doors` | 6 | [`VehicleDoorState`](#vehicledoorstate) | optional |
| `annunciators` | 7 | [`VehicleAnnunciator`](#vehicleannunciator) | optional |
| `flight` | 8 | [`VehicleFlight`](#vehicleflight) | optional |
| `power` | 9 | [`VehiclePowerState`](#vehiclepowerstate) | optional |
| `shields` | 10 | [`VehicleShields`](#vehicleshields) | optional |
| `health` | 11 | `float` | optional |
| `master_mode` | 12 | [`VehicleMasterModeState`](#vehiclemastermodestate) | optional |
| `quantum_travel` | 13 | [`VehicleQuantumTravel`](#vehiclequantumtravel) | optional |

## VehicleThrusterBoost

| Field | # | Type | Label |
|---|---|---|---|
| `engaged` | 1 | `bool` |  |
| `output` | 2 | `float` |  |
| `reserves` | 3 | `float` |  |
| `critical` | 4 | `bool` |  |

## VideoMemory

| Field | # | Type | Label |
|---|---|---|---|
| `used_mb` | 1 | `uint32` |  |
| `budget_mb` | 2 | `uint32` |  |

## WeaponsFrame

| Field | # | Type | Label |
|---|---|---|---|
| `settings` | 1 | [`WeaponsSettings`](#weaponssettings) |  |
| `preset_index` | 2 | `uint32` |  |
| `preset_name` | 3 | `string` |  |
| `weapons` | 4 | [`WeaponState`](#weaponstate) | repeated |
| `countermeasures` | 5 | [`Countermeasures`](#countermeasures) | repeated |

## WeaponsSettings

| Field | # | Type | Label |
|---|---|---|---|
| `fallback_convergence_distance` | 1 | `bool` |  |
| `magnified_ui` | 2 | `bool` |  |
| `precision_lines` | 3 | `bool` |  |
| `staggered_fire` | 4 | `bool` |  |
| `use_lag_pips` | 5 | `bool` |  |
| `use_single_pips` | 6 | `bool` |  |
| `use_fading_pips` | 7 | `bool` |  |
| `gimbals_locked` | 8 | `bool` |  |

## WeaponState

| Field | # | Type | Label |
|---|---|---|---|
| `name` | 1 | `string` |  |
| `is_powered` | 2 | `bool` |  |
| `ready_to_fire` | 3 | `bool` |  |
| `contained_in_preset` | 4 | `bool` |  |

