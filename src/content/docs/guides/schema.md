---
title: How the schema is obtained
description: Where the protobuf schema comes from, snapshots, and build ids.
sidebar:
  order: 3
---

The game does not publish its `.proto` files and does not serve gRPC reflection.
The schema is compiled into `StarCitizen.exe` as serialized descriptors for
`sc/game/telemetry/v1/types.proto` and `api.proto`. `sctelemetry` extracts them
from the exe file; the game doesn't need to be running.

The descriptors contain names, field numbers and types only. **No comments, units
or descriptions are embedded.** Everything on [Data notes](../data-notes/) comes
from observing the stream.

## Builds and snapshots

A build is identified by the exe's FileVersion, e.g. `4.10.201.48085`. It is the
same value Game.log prints as `FileVersion:`.

`sctelemetry` ships a snapshot per build, so the library works without extracting
anything. The `main` branch carries LIVE and the `ptu` branch carries PTU. The
[schema reference](../../reference/schema/) is generated from those snapshots.

## Extract it yourself

```sh
go run github.com/ashborn3/sctelemetry/cmd/sctel@latest schema dump   # finds installs
sctel schema dump -exe "C:\...\StarCitizen\LIVE\Bin64\StarCitizen.exe" -out my-schema
sctel schema decode my-schema/descriptors.binpb                       # re-render JSON
```

Each dump contains:

| File | Contents |
|---|---|
| `descriptors.binpb` | `FileDescriptorSet`, the source of truth |
| `descriptors.json` | the same, as lossless protojson |
| `schema.json` | condensed: messages → fields, enums → values, RPCs |
| `schema.proto.txt` | readable `.proto`-style text |
| `meta.json` | build, game branch, channel, schema hash, date |

## When the game updates

An older schema still decodes a newer stream: fields it doesn't know are skipped.
You lose only the new fields. It breaks only if a field is renumbered or retyped.
The `Δ` pages in the reference list what changed between builds.
