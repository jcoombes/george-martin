# George Martin — Agentic DAW for Ableton Live

**Build specification · v0.1 · 2026-12-01**

Origin: Claude Doc *"Agentic DAW — Core Protocol Spec v0"* (https://claude.ai/artifact/Xb3DfPUvhjxXBSRfEqX67R), plus the voice conversation of 2026-12-01 on features and AI labelling. This file supersedes the v0 doc wherever the two disagree. §12 lists every decision taken since v0.

Status markers used below:

- **[Decided]**: agreed with Jamie.
- **[Proposed]**: the author's default, still to be confirmed.
- **[Verify]**: depends on a third-party API detail that must be checked against its docs before building.

---

## 1. Overview

George Martin is an agentic **producer and engineer** that works inside Ableton Live. It's for musicians, especially guitarists, who have the musical ideas but not a producer's ear. They ask for things the way they'd ask a recording engineer ("it's muddy", "crunchier amp", "punch me in at verse 2", "tighten that take"). The agent proposes concrete changes, and the human hears each one and accepts or rejects it.

It is **not a generative music product**. Writing new parts ("add a bassline") belongs to a separate generative product. Keeping that line clear is what stops a track made with George Martin being labelled "AI music": the performance is the human's, and a provenance log and credits sheet show exactly what the agent did.

### 1.1 The authorship rule [Decided]

> **The agent may do anything you could ask a recording engineer to do.**

| Allowed | Not allowed in this product |
|---|---|
| Anything in the signal chain: amps, distortion, EQ, compression, any Live device, gain, sends | Writing new parts or new musical lines (bass, drums, melody, harmony) |
| Fixing and polishing what the human played: quantise, comp takes, tune notes, timing and velocity cleanup | Continuing material beyond what the human played (`continuation` is removed) |
| Transport and session chores: arm, punch-in, loop, markers | |
| Arranging the human's own material (only when the Arranging group is on, see §1.3) | |

### 1.2 Principles

1. **The agent eats friction; the human keeps judgement.** The core proposes and never decides. Every musical change is a proposal that the human accepts, edits or rejects.
2. **Non-destructive by default.** Nothing touches a real clip or device until the human accepts. Proposals live in ghost locations.
3. **One brain, many front ends.** State, taste, versions, provenance and model calls live in the core. Adapters translate between Live and the protocol and hold no logic of their own.
4. **Rejections are signal.** Every accept, reject, partial accept and post-accept edit is logged and feeds the taste file.
5. **Work from the human's material.** Every request carries the user's own clips, takes and grooves as context. The agent transforms and polishes that material and never invents new parts.
6. **Provenance is a product feature.** Every change the agent makes can be traced to a human-approved diff against human-made material.

### 1.3 Feature groups [Decided: the group model; Proposed: what goes in each]

Features are grouped like hiring a session crew one role at a time. Each **group** can be toggled on or off, and so can each **feature** inside a group. The toggles live in `settings.json` (§3.3) and are recorded in every proposal, so the credits sheet can show which roles were assisted.

| Group | Features (`feature_id`) | Proposal kinds |
|---|---|---|
| **Engineering** | `signal_chain` (devices and params), `gain_staging`, `quantise`, `humanise`, `timing_cleanup`, `velocity_cleanup`, `tune` (audio, M5), `comp` (audio, M5), `transport` (arm, punch, loop) | `transformation`, `mix`; plus commands (§6.4) |
| **Arranging** | `variation` (alternative versions of the human's own notes), `arrangement` (cut, duplicate, mute or reorder the human's sections) | `variation`, `arrangement` |
| **Producing** | `critique` (diagnose a vague complaint), `reference_compare`, `taste_suggestions` | `critique` |

Defaults: Engineering is on, Arranging is off, Producing is on. A request for a disabled feature fails with `feature_disabled` (§6.3), and the error names the toggle to flip.

### 1.4 Glossary

- **Ghost**: a disposable, audible copy holding a proposal (a clip slot, a muted sibling track, or a duplicated device chain). Its name carries the `⟡` prefix.
- **Proposal**: one suggested change, reviewed as a unit.
- **Version**: a committed state. Parent links between versions form the history tree.
- **Pre-image**: the core's saved copy of what a change overwrites, used where a ghost isn't possible.
- **Taste file**: `taste.md`, the human-readable preferences that are read into every model call.
- **Provenance log**: the append-only record of every committed agent change, as a diff against human material.
- **Credits sheet**: a per-track summary, generated from the provenance log and feature toggles, of what was human and what was assisted.

---

## 2. Architecture

```
                         ┌──────────────────────────────────────────────┐
                         │                 CORE (Python)                │
                         │  protocol · session · proposals · versions   │
                         │  engines(t0/t1/t2) · taste · provenance      │
                         └───▲───────────▲────────────▲────────────▲────┘
              OSC/JSON :11010│           │            │            │ HTTPS
        ┌────────────────────┘           │            │            └──────────┐
        │                                │            │                       │
┌───────┴────────┐  ┌────────────────────┴──┐  ┌──────┴─────────┐   ┌─────────┴────────┐
│ Shortcut/CLI   │  │ M4L MIDI Tool (Live12)│  │ M4L Analyser   │   │ Claude API       │
│ adapter (M1)   │  │ piano-roll adapter    │  │ (audio "ears") │   │ (tiers 1 and 2)  │
└───────┬────────┘  └──────────┬────────────┘  └──────┬─────────┘   └──────────────────┘
        │                      │ :11020+              │ :11020+
        │          OSC :11000 / replies :11001        │
        └─────────────►┌──────────────────────┐◄──────┘
         (core drives) │ AbletonOSC (Remote   │  LOM reads and writes
                       │ Script inside Live)  │
                       └──────────────────────┘
```

- **Core**: one long-running Python 3.12 `asyncio` process per machine. It is started by the user (`gm core`) or a launcher. It talks to AbletonOSC directly for every Live Object Model (LOM) read and write.
- **Adapters** report context, show ghosts and pass on the human's accept or reject. Four adapters are planned:
  - **Shortcut/CLI** (M1): keyboard and terminal control, plus a status line.
  - **M4L MIDI Tool** (M2): piano-roll requests from inside Live 12.
  - **M4L Analyser** (M6): audio measurements.
  - **M4L Panel** (M3+): an optional in-Live UI for typed requests, toggles and the credits view.
- **Back-ends**: AbletonOSC, the Claude API, and the local filesystem (the session directory).

---

## 3. Core internals

### 3.1 Modules

```
george_martin/
  transport/      osc_server.py (UDP :11010), osc_client.py, reliability.py (ack/retry/dedupe)
  protocol/       schemas/*.json, envelope.py, validate.py (jsonschema), errors.py
  live/           abletonosc.py (typed client), lom_map.py (clip identity, §12 D2), ghosts.py
  session/        session.py (open/close, dirs), settings.py (feature toggles), registry.py (adapters)
  proposals/      lifecycle.py (state machine §7), ops.py (apply/invert ops), diff.py
  versions/       store.py (version tree, snapshots), restore.py
  engines/        tier0/ (deterministic: quantise, humanise, groove, transpose)
                  tier1.py, tier2.py (Claude), prompt.py, router.py
  taste/          taste.py (load/merge global and project), miner.py (taste proposals)
  provenance/     log.py, credits.py, strudel.py
  cli/            gm (core, status, accept, reject, ab, request, credits, export)
```

### 3.2 Session directory

There is one session directory per Live set, stored at `<set folder>/.george-martin/`. If the set hasn't been saved yet, it goes in `~/.george-martin/sessions/<uuid>/` and moves when the set is saved. **[Verify]** whether AbletonOSC exposes the set's file path. If it doesn't, the user picks the folder on first run.

```
.george-martin/
  session.json         set identity, adapter registry, current version id, clip map
  settings.json        feature-group toggles, tier overrides
  taste.md             per-project taste (merged over ~/.george-martin/taste.md)
  feedback.jsonl       append-only FeedbackEvent stream
  provenance.jsonl     append-only, hash-chained ProvenanceEntry and ImportEntry stream (§10.3, §10.6)
  imports/             C2PA manifests read from imported audio (§10.7)
  versions/<id>.json   Version records
  snapshots/<hash>.json  content-addressed ClipSnapshot / DeviceSnapshot
  proposals/<id>.json  every Proposal and its final state
  refs/<uuid>.json     large payloads sent by reference (§4.3)
  exports/             credits sheets, Strudel files, signed attestations
  logs/core.log
```

### 3.3 Persistence and recovery

- Every state change is written as a file *before* the core acts on it: proposals, versions and log appends. JSONL lines are appended and flushed with `fsync`.
- On startup the core:
  1. Loads `session.json`.
  2. Marks any proposal still in `requested` as `failed`.
  3. Marks any proposal still in `ghosted` as `superseded`.
  4. Removes all `⟡` ghosts it finds in the set (invariant I6).
  5. Re-runs clip-identity matching (§12 D2).
- `settings.json` example:

```json
{"groups": {"engineering": true, "arranging": false, "producing": true},
 "features": {"tune": false},
 "tiers": {"default_by_kind": {"transformation": 0, "variation": 1, "mix": 2, "arrangement": 2, "critique": 2}},
 "imports": {"ai_generated": "flag"}}
```

---

## 4. Transport

### 4.1 Ports

| Endpoint | Listens on | Notes |
|---|---|---|
| Core | 11010 | All adapters send here |
| AbletonOSC (stock) | 11000 | Replies on 11001. Only the core talks to it |
| Each M4L device / CLI adapter | 11020+ | Announces its port in `/daw/hello`, and the core replies there |

Everything binds to `127.0.0.1` only.

### 4.2 Envelope

Every core message is OSC over UDP, with **one JSON string** as its only argument. The JSON object contains:

- `v`: protocol version. **This version is 1**, because v0's message set changed (§12). The core rejects a mismatch with `bad_version`.
- `id`: the message UUID.
- `ts`: milliseconds since epoch.
- `from`: the adapter id, or `"core"`.
- `body`: the message-specific payload.

### 4.3 Size

A message must stay under **8 KB**. Bigger payloads, such as an arrangement snapshot or a full device chain, are written to `refs/<uuid>.json`, and the message carries `{"ref": "file", "path": "refs/<uuid>.json"}` in their place. Paths are relative to the session directory, and the core refuses any path that resolves outside it.

### 4.4 Replies and reliability

- Every adapter→core message except `/daw/audition` gets a `/daw/ack {id}` within 100 ms. If no ack arrives, the adapter retries after 250 ms, 500 ms and then 1 s, and gives up after the third retry, showing "core not responding".
- The core de-duplicates by `id` (an LRU of 1024 ids), so retries are idempotent.
- Results such as `/daw/proposal` arrive later, carrying `re: <request id>`. Adapters must never block on a reply.
- Core→adapter messages aren't acked. Adapters reconcile by sending `/daw/hello` again, and the core then re-sends the open proposals for that adapter.

### 4.5 Registration and heartbeat

An adapter sends `/daw/hello` on start and every 5 s after that. If it misses three heartbeats, the core treats it as gone. Its ghosts stay in place, because another adapter may still be showing them.

### 4.6 Fallback [Decided]

The fallback is documented but not built in v0. If UDP size limits cause problems in Max, M4L devices switch to WebSocket via `node.script` on `ws://127.0.0.1:11011`. Payloads and addresses stay the same (the address becomes a `"addr"` field), and AbletonOSC stays on OSC.

---

## 5. Data model

All times are **floats in beats**, relative to the clip start, which matches Live's note API. Pitch and velocity are MIDI integers. The canonical JSON Schemas are below; the build copies them to `protocol/schemas/`. There are twelve types:

- The seven from v0: `Note`, `ClipRef`, `ClipSnapshot`, `Proposal`, `Op`, `Version` and `FeedbackEvent`.
- Three new ones: `DeviceRef`, `DeviceSnapshot` and `ProvenanceEntry`.
- Two for signing and imported audio (§10.6–10.7, Proposed): `ContentOrigin` and `ImportEntry`.

<!-- schemas -->
```json
{
  "$schema": "https://json-schema.org/draft/2020-12/schema",
  "$id": "https://george-martin.local/schemas/v1.json",
  "$defs": {
    "Note": {
      "type": "object", "additionalProperties": false,
      "required": ["pitch", "start", "dur", "vel"],
      "properties": {
        "id":      {"type": "integer", "description": "Live 11+ note_id when known"},
        "pitch":   {"type": "integer", "minimum": 0, "maximum": 127},
        "start":   {"type": "number", "minimum": 0},
        "dur":     {"type": "number", "exclusiveMinimum": 0},
        "vel":     {"type": "number", "minimum": 0, "maximum": 127},
        "mute":    {"type": "boolean", "default": false},
        "prob":    {"type": "number", "minimum": 0, "maximum": 1},
        "vel_dev": {"type": "number", "minimum": -127, "maximum": 127},
        "rel_vel": {"type": "integer", "minimum": 0, "maximum": 127}
      }
    },
    "ClipRef": {
      "type": "object", "additionalProperties": false,
      "required": ["track_name", "track_index", "view"],
      "properties": {
        "core_id":     {"type": "string", "pattern": "^clip_[0-9a-f]{12}$"},
        "track_name":  {"type": "string"},
        "track_index": {"type": "integer", "minimum": 0},
        "view":        {"enum": ["session", "arrangement"]},
        "slot":        {"type": "integer", "minimum": 0},
        "start_beat":  {"type": "number", "minimum": 0},
        "clip_name":   {"type": "string"}
      },
      "oneOf": [
        {"properties": {"view": {"const": "session"}},     "required": ["slot"]},
        {"properties": {"view": {"const": "arrangement"}}, "required": ["start_beat"]}
      ]
    },
    "DeviceRef": {
      "type": "object", "additionalProperties": false,
      "required": ["track_name", "track_index", "chain_path"],
      "properties": {
        "track_name":  {"type": "string"},
        "track_index": {"type": "integer", "minimum": 0},
        "chain_path":  {"type": "array", "items": {"type": "integer", "minimum": 0},
                        "description": "device index, then [chain, device] pairs for racks"},
        "device_name": {"type": "string"},
        "class_name":  {"type": "string", "description": "Live class, e.g. Eq8, Amp, Compressor2"}
      }
    },
    "ClipSnapshot": {
      "type": "object", "additionalProperties": false,
      "required": ["ref", "kind", "length", "loop", "tempo", "sig", "hash"],
      "properties": {
        "ref":    {"$ref": "#/$defs/ClipRef"},
        "kind":   {"enum": ["midi", "audio"]},
        "length": {"type": "number", "exclusiveMinimum": 0},
        "loop":   {"type": "object", "additionalProperties": false, "required": ["start", "end"],
                   "properties": {"start": {"type": "number"}, "end": {"type": "number"}}},
        "scale":  {"type": "object", "additionalProperties": false,
                   "properties": {"root": {"type": "integer", "minimum": 0, "maximum": 11}, "name": {"type": "string"}}},
        "tempo":  {"type": "number", "exclusiveMinimum": 0},
        "sig":    {"type": "array", "items": {"type": "integer", "minimum": 1}, "minItems": 2, "maxItems": 2},
        "notes":  {"type": "array", "items": {"$ref": "#/$defs/Note"}},
        "audio":  {"type": ["object", "null"], "additionalProperties": false,
                   "description": "Reserved (D4). Null in M1-M4.",
                   "properties": {
                     "file":         {"type": "string"},
                     "warp_markers": {"type": "array", "items": {"type": "object",
                                      "properties": {"beat": {"type": "number"}, "sample_time": {"type": "number"}}}},
                     "take_lane":    {"type": "integer"},
                     "gain_db":      {"type": "number"},
                     "origin":       {"$ref": "#/$defs/ContentOrigin"}}},
        "hash":   {"type": "string", "pattern": "^[0-9a-f]{16}$"}
      }
    },
    "DeviceSnapshot": {
      "type": "object", "additionalProperties": false,
      "required": ["ref", "params", "hash"],
      "properties": {
        "ref":    {"$ref": "#/$defs/DeviceRef"},
        "on":     {"type": "boolean"},
        "params": {"type": "array", "items": {"type": "object", "additionalProperties": false,
                   "required": ["index", "name", "value"],
                   "properties": {"index": {"type": "integer"}, "name": {"type": "string"},
                                  "value": {"type": "number"}, "min": {"type": "number"}, "max": {"type": "number"},
                                  "display": {"type": "string"}}}},
        "hash":   {"type": "string", "pattern": "^[0-9a-f]{16}$"}
      }
    },
    "Range": {
      "type": "object", "additionalProperties": false, "required": ["start", "end"],
      "properties": {"start": {"type": "number"}, "end": {"type": "number"},
                     "pitch_lo": {"type": "integer"}, "pitch_hi": {"type": "integer"}}
    },
    "Op": {
      "oneOf": [
        {"type": "object", "additionalProperties": false, "required": ["op", "ref", "range", "notes"],
         "properties": {"op": {"const": "replace_notes"}, "ref": {"$ref": "#/$defs/ClipRef"},
                        "range": {"$ref": "#/$defs/Range"}, "notes": {"type": "array", "items": {"$ref": "#/$defs/Note"}}}},
        {"type": "object", "additionalProperties": false, "required": ["op", "ref", "notes"],
         "properties": {"op": {"const": "add_notes"}, "ref": {"$ref": "#/$defs/ClipRef"},
                        "notes": {"type": "array", "items": {"$ref": "#/$defs/Note"}}}},
        {"type": "object", "additionalProperties": false, "required": ["op", "ref", "range"],
         "properties": {"op": {"const": "remove_notes"}, "ref": {"$ref": "#/$defs/ClipRef"},
                        "range": {"$ref": "#/$defs/Range"}}},
        {"type": "object", "additionalProperties": false, "required": ["op", "device", "param", "value"],
         "properties": {"op": {"const": "set_param"}, "device": {"$ref": "#/$defs/DeviceRef"},
                        "param": {"type": "integer"}, "param_name": {"type": "string"}, "value": {"type": "number"}}},
        {"type": "object", "additionalProperties": false, "required": ["op", "track_index", "position", "device_uri"],
         "properties": {"op": {"const": "add_device"}, "track_index": {"type": "integer"},
                        "position": {"type": "integer"}, "device_uri": {"type": "string"},
                        "params": {"type": "array", "items": {"type": "object"}}}},
        {"type": "object", "additionalProperties": false, "required": ["op", "device"],
         "properties": {"op": {"const": "remove_device"}, "device": {"$ref": "#/$defs/DeviceRef"}}},
        {"type": "object", "additionalProperties": false, "required": ["op", "section", "text"],
         "properties": {"op": {"const": "taste_line"}, "section": {"type": "string"}, "text": {"type": "string"}}},
        {"type": "object", "additionalProperties": false, "required": ["op", "ref", "to"],
         "properties": {"op": {"const": "arrange_clip"}, "ref": {"$ref": "#/$defs/ClipRef"},
                        "action": {"enum": ["duplicate", "move", "mute", "delete"]}, "to": {"type": "object"}}}
      ]
    },
    "Proposal": {
      "type": "object", "additionalProperties": false,
      "required": ["id", "re", "parent_version", "scope", "kind", "feature", "intent", "summary", "ops", "status", "origin", "tier", "created"],
      "properties": {
        "id":             {"type": "string", "pattern": "^prop_[0-9a-f]{12}$"},
        "re":             {"type": "string", "description": "id of the /daw/request"},
        "parent_version": {"type": "string"},
        "scope":          {"enum": ["selection", "clip", "track", "set"]},
        "kind":           {"enum": ["variation", "transformation", "mix", "arrangement", "critique"]},
        "feature":        {"type": "string"},
        "intent":         {"type": "string"},
        "summary":        {"type": "string", "maxLength": 280},
        "rationale":      {"type": "string"},
        "ops":            {"type": "array", "items": {"$ref": "#/$defs/Op"}},
        "ghost":          {"type": ["object", "null"]},
        "section":        {"type": "object", "properties": {"index": {"type": "integer"}, "of": {"type": "integer"}}},
        "status":         {"enum": ["requested", "ghosted", "accepted", "partial", "rejected", "stale", "superseded", "failed"]},
        "origin":         {"type": "string", "description": "adapter id"},
        "tier":           {"enum": [0, 1, 2]},
        "model":          {"type": ["string", "null"]},
        "created":        {"type": "integer"}
      }
    },
    "Version": {
      "type": "object", "additionalProperties": false,
      "required": ["id", "parent", "snapshots", "label", "created"],
      "properties": {
        "id":          {"type": "string", "pattern": "^ver_[0-9a-f]{12}$"},
        "parent":      {"type": ["string", "null"]},
        "proposal_id": {"type": ["string", "null"]},
        "snapshots":   {"type": "array", "items": {"type": "string", "description": "snapshot hash"}},
        "label":       {"type": "string"},
        "author":      {"enum": ["human", "agent_assisted"]},
        "created":     {"type": "integer"}
      }
    },
    "FeedbackEvent": {
      "type": "object", "additionalProperties": false,
      "required": ["proposal_id", "action", "ts"],
      "properties": {
        "proposal_id": {"type": "string"},
        "action":      {"enum": ["accept", "reject", "partial", "edit_after_accept", "ignored"]},
        "detail":      {"type": "object"},
        "auditions":   {"type": "integer", "minimum": 0},
        "reason":      {"type": "string"},
        "ts":          {"type": "integer"}
      }
    },
    "ProvenanceEntry": {
      "type": "object", "additionalProperties": false,
      "required": ["version_id", "proposal_id", "group", "feature", "kind", "targets", "diff", "human_source", "ts"],
      "properties": {
        "version_id":   {"type": "string"},
        "proposal_id":  {"type": "string"},
        "group":        {"enum": ["engineering", "arranging", "producing"]},
        "feature":      {"type": "string"},
        "kind":         {"type": "string"},
        "targets":      {"type": "array", "items": {"type": "string", "description": "track names"}},
        "diff":         {"type": "object", "description": "note diff and/or param diff, see 10.3"},
        "human_source": {"type": "array", "items": {"type": "string", "description": "snapshot hashes of the human material it was derived from"}},
        "model":        {"type": ["string", "null"]},
        "prev":         {"type": "string", "pattern": "^[0-9a-f]{64}$", "description": "SHA-256 of the previous line in provenance.jsonl (10.6); absent on the first line"},
        "ts":           {"type": "integer"}
      }
    },
    "ContentOrigin": {
      "type": "object", "additionalProperties": false,
      "description": "What the C2PA reader found in an imported audio file (10.7)",
      "required": ["status"],
      "properties": {
        "status":          {"enum": ["none", "valid", "invalid", "unreadable"]},
        "ai_generated":    {"type": "boolean", "description": "true if any assertion declares trainedAlgorithmicMedia or compositeWithTrainedAlgorithmicMedia"},
        "claim_generator": {"type": "string", "description": "the tool that signed the manifest, e.g. Suno"},
        "issuer":          {"type": "string", "description": "the signing certificate's subject organisation"},
        "trusted":         {"type": "boolean", "description": "the signer chains to the C2PA trust list"},
        "manifest_ref":    {"type": "string", "description": "file ref to the stored manifest JSON inside the session directory"}
      }
    },
    "ImportEntry": {
      "type": "object", "additionalProperties": false,
      "required": ["entry", "clip", "file_sha256", "origin", "ts"],
      "properties": {
        "entry":       {"const": "import"},
        "clip":        {"$ref": "#/$defs/ClipRef"},
        "file_sha256": {"type": "string", "pattern": "^[0-9a-f]{64}$"},
        "origin":      {"$ref": "#/$defs/ContentOrigin"},
        "decision":    {"enum": ["allowed", "flagged", "blocked"], "description": "what the import policy did (10.7)"},
        "prev":        {"type": "string", "pattern": "^[0-9a-f]{64}$"},
        "ts":          {"type": "integer"}
      }
    }
  }
}
```

**Hashes.** The `hash` field is the first 16 hex characters of SHA-256, computed over canonical JSON (keys sorted, no whitespace, floats rounded to 1e-6). For a clip, the input is `notes` sorted by `(start, pitch)` with `id` dropped, plus `length` and `loop`. For a device, the input is `params` as `[index, value]`. Snapshots are stored content-addressed by this hash.

**Ghost descriptor.** `Proposal.ghost` takes one of three shapes:

- `{"type": "slot", "ref": ClipRef}`
- `{"type": "track", "track_name": "⟡ Gtr", "ref": ClipRef}`
- `{"type": "chain", "track_index": n, "device_range": [a, b]}` (the A/B device chain, §8.4)
- `null` when the change is applied in place (MIDI Tool)

### 5.1 Examples

<!-- example: ClipSnapshot -->
```json
{"ref": {"core_id": "clip_3fa2b19c0d11", "track_name": "Keys", "track_index": 2, "view": "session", "slot": 0, "clip_name": "Verse chords"},
 "kind": "midi", "length": 8.0, "loop": {"start": 0.0, "end": 8.0},
 "scale": {"root": 9, "name": "Minor"}, "tempo": 92.0, "sig": [4, 4],
 "notes": [{"pitch": 57, "start": 0.0, "dur": 1.9, "vel": 88},
           {"pitch": 60, "start": 0.02, "dur": 1.85, "vel": 74},
           {"pitch": 64, "start": 0.05, "dur": 1.8, "vel": 70}],
 "audio": null, "hash": "a41c09e2b7d35f10"}
```

<!-- example: Proposal -->
```json
{"id": "prop_9e1d2c3b4a50", "re": "0f8b6a8e-6a0b-4c55-9d7a-1b2c3d4e5f60", "parent_version": "ver_0000000000a1",
 "scope": "clip", "kind": "transformation", "feature": "humanise", "intent": "loosen the chords a bit",
 "summary": "Humanised timing ±12 ms and velocity ±6 using your take on Gtr bar 5-8 as the groove",
 "ops": [{"op": "replace_notes",
          "ref": {"track_name": "Keys", "track_index": 2, "view": "session", "slot": 0},
          "range": {"start": 0.0, "end": 8.0},
          "notes": [{"pitch": 57, "start": 0.01, "dur": 1.9, "vel": 84}]}],
 "ghost": {"type": "slot", "ref": {"track_name": "Keys", "track_index": 2, "view": "session", "slot": 1, "clip_name": "⟡ Verse chords"}},
 "status": "ghosted", "origin": "cli", "tier": 0, "model": null, "created": 1796083851000}
```

<!-- example: Op -->
```json
{"op": "set_param", "device": {"track_name": "Gtr", "track_index": 0, "chain_path": [1], "device_name": "EQ Eight", "class_name": "Eq8"},
 "param": 7, "param_name": "2 Gain A", "value": -3.5}
```

<!-- example: Version -->
```json
{"id": "ver_0000000000a2", "parent": "ver_0000000000a1", "proposal_id": "prop_9e1d2c3b4a50",
 "snapshots": ["a41c09e2b7d35f10", "b52d1af3c8e46a21"], "label": "Humanise Verse chords", "author": "agent_assisted", "created": 1796083900000}
```

<!-- example: FeedbackEvent -->
```json
{"proposal_id": "prop_9e1d2c3b4a50", "action": "partial", "detail": {"bars": [1, 2]}, "auditions": 4, "ts": 1796083899000}
```

<!-- example: ProvenanceEntry -->
```json
{"version_id": "ver_0000000000a2", "proposal_id": "prop_9e1d2c3b4a50", "group": "engineering", "feature": "humanise",
 "kind": "transformation", "targets": ["Keys"],
 "diff": {"notes": {"moved": 3, "velocity_changed": 3, "added": 0, "removed": 0, "max_shift_beats": 0.02}},
 "human_source": ["a41c09e2b7d35f10"], "model": null, "ts": 1796083900000}
```

<!-- example: ImportEntry -->
```json
{"entry": "import", "clip": {"track_name": "Pad", "track_index": 5, "view": "arrangement", "start_beat": 64, "clip_name": "pad_stem.wav"},
 "file_sha256": "9b1f0c2d3e4a5b6c7d8e9f00112233445566778899aabbccddeeff0011223344",
 "origin": {"status": "valid", "ai_generated": true, "claim_generator": "Suno", "issuer": "Suno, Inc.", "trusted": true,
            "manifest_ref": "imports/9b1f0c2d3e4a5b6c.c2pa.json"},
 "decision": "flagged",
 "prev": "4c6e8a0b2d4f6a8c0e2a4c6e8a0b2d4f6a8c0e2a4c6e8a0b2d4f6a8c0e2a4c6e", "ts": 1796084000000}
```

---

## 6. Message catalogue

Every address lives under `/daw/`. Each payload below is the envelope's `body`. Messages added since v0 are marked **new**.

### 6.1 Adapter → core

| Address | Payload | Core behaviour | Errors |
|---|---|---|---|
| `/daw/hello` | `adapter_id`, `kind` (`cli`/`miditool`/`analyser`/`panel`), `port`, `caps[]` (`notes`, `audio`, `browser`, `ghost_slot`, `devices`, `transport`) | Register or refresh the adapter, then re-send its open proposals | `bad_version` |
| `/daw/context` | `ClipSnapshot` \| `DeviceSnapshot` \| file ref | Store the snapshot, update the clip map, and return `context_id` (= hash) in the ack | `invalid_payload` |
| `/daw/request` | `intent`, `scope`, `kind?`, `feature?`, `context_ids[]`, `tier?`, `targets?` | Check feature toggles, route to a tier (§9), then emit `/daw/status` and later one or more `/daw/proposal` | `feature_disabled`, `generative_request`, `unknown_context`, `engine_error`, `timeout` |
| `/daw/audition` | `proposal_id`, `side` (`a`/`b`) | Count it; never acted on. No ack | — |
| `/daw/accept` | `proposal_id`, `bars[]?` \| `note_ids[]?` | Guard against staleness (I3), then `/daw/commit`, a Version, provenance and feedback | `stale`, `unknown_proposal`, `not_ghosted` |
| `/daw/reject` | `proposal_id`, `reason?` (one word) | `/daw/discard` plus feedback | `unknown_proposal` |
| `/daw/edited` | `ClipSnapshot` | Diff against the last commit inside the edit window (D3) and log `edit_after_accept` | — |
| `/daw/analysis` | `target` (ClipRef or track), `lufs`, `true_peak`, `spectrum[]` (1/3 octave dB), `onsets[]` | Store the measurements for the next critique or mix request | `invalid_payload` |
| `/daw/command` **new** | `action` (`arm`, `punch`, `loop`, `play`, `stop`, `locate`), `args` | Run directly through AbletonOSC. Commands change no material, so they need no proposal (§6.4) | `feature_disabled`, `live_error` |
| `/daw/undo` **new** | `version_id` | Restore the parent snapshots of that version, which is itself recorded as a human version | `unknown_version`, `stale` |

### 6.2 Core → adapter

| Address | Payload | Meaning |
|---|---|---|
| `/daw/ack` | `id`, `context_id?` | Received; work started |
| `/daw/proposal` | `Proposal` (or file ref) | New proposal. The ghost is already written by the core for AbletonOSC contexts. The MIDI Tool applies it in place |
| `/daw/commit` | `proposal_id`, `ops[]`, `version_id` | Ops applied to the real material. The adapter updates its UI; the MIDI Tool keeps the applied state |
| `/daw/discard` | `proposal_id` | Ghost removed (the MIDI Tool restores the pre-image) |
| `/daw/status` | `state` (`idle`/`thinking`/`streaming`/`applying`), `message`, `re?`, `progress?` | For UI feedback |
| `/daw/error` | `id`, `code`, `message`, `hint?` | A request failed, and nothing was written |

**Rule:** commits always go through the core, never straight from an adapter to Live, so every accept produces a `Version` and a `ProvenanceEntry`. The one exception is the MIDI Tool, whose output Live writes in place; the core records it after the fact (§8.3).

**Who writes ghosts.** v0 said adapters write ghosts. In this spec **the core writes every AbletonOSC ghost itself**, since it is the only AbletonOSC client. Adapters only display and audition them. The MIDI Tool is the one adapter that writes, because Live hands its output to the tool.

### 6.3 Error codes

| Code | Meaning |
|---|---|
| `bad_version` | Envelope `v` mismatch |
| `invalid_payload` | Schema validation failed (the message lists JSON pointer paths) |
| `unknown_context` / `unknown_proposal` / `unknown_version` | An id the core doesn't recognise |
| `feature_disabled` | The request needs a toggled-off group or feature; `hint` names it |
| `ai_material` **new** | `imports.ai_generated` is `strict` and the proposal targets or derives from a clip whose Content Credentials say it's AI-generated (§10.7) |
| `generative_request` | The request asks for new parts (e.g. "add a bassline"). It is refused under the authorship rule, and `hint` points to the generative product |
| `stale` | The clip or device changed since `parent_version` |
| `not_ghosted` | Accept or reject arrived for a proposal not in the `ghosted` state |
| `engine_error` / `timeout` | A model or engine failed, or ran past the tier budget |
| `model_refusal` | The Claude API returned `stop_reason: "refusal"` even after the fallback |
| `live_error` | AbletonOSC returned an error or didn't reply within 1 s |
| `invalid_ops` | Model output failed validation or broke the authorship guard (§9.5) |

### 6.4 Commands vs proposals

Transport and view actions (`arm`, `punch`, `loop`, `locate`, `play`, `stop`) don't change musical material, so they run immediately as **commands** and skip the proposal flow. They are still logged to `provenance.jsonl` with `kind: "command"` for completeness. An engineer-style request such as "punch me in at verse 2" is parsed by tier 1 into a command, where `locate` and `loop` use the cue point named "Verse 2". If the parse is ambiguous, the core replies with `/daw/status` asking for clarification and does nothing.

### 6.5 Sequences

**Request → ghost → accept**

```
CLI            Core                         AbletonOSC          Claude
 |--/daw/context-->|--get notes------------->|
 |<--ack(ctx_id)---|<-notes------------------|
 |--/daw/request-->|
 |<--ack-----------|--(tier1)----------------------------------->|
 |<--status:thinking                                            |
 |                 |<-------------------------------ops----------|
 |                 | validate + authorship guard
 |                 |--create clip in slot+1, add notes, name ⟡-->|
 |<--/daw/proposal-|
 |--/daw/audition(a/b) (launch source / ghost) ...
 |--/daw/accept--->| check parent_version == current (I3)
 |                 |--replace notes in source; delete ghost----->|
 |<--/daw/commit---| write Version, ProvenanceEntry, FeedbackEvent
```

**Partial accept**: `/daw/accept {proposal_id, bars:[1,2]}`. The core restricts each `replace_notes` op to the beats of the chosen bars (`bar n` = `[(n-1)*beats_per_bar, n*beats_per_bar)`), commits only those, and logs `partial` with `detail.bars`.

**Stale**: when an accept arrives, the core re-reads the clip. If its hash differs from the snapshot in `parent_version`:

1. The proposal becomes `stale`.
2. The ghost is kept.
3. The core sends `/daw/error {code: stale}`.
4. It automatically re-requests with the fresh snapshot, at the same tier and intent.
5. The new proposal supersedes the stale one.

---

## 7. Proposal lifecycle

| State | Entered when | Leaves to | Terminal |
|---|---|---|---|
| `requested` | `/daw/request` validated | `ghosted` (proposal written), `failed` (engine error or timeout) | no |
| `ghosted` | Ghost written, or MIDI Tool output applied | `accepted`, `partial`, `rejected`, `stale`, `superseded` | no |
| `accepted` | `/daw/accept` with no subset, guard passes | — | yes → new Version |
| `partial` | `/daw/accept` with `bars`/`note_ids` | — | yes → new Version |
| `rejected` | `/daw/reject` | — | yes |
| `stale` | Accept-time hash mismatch, or `/daw/edited` on a ghosted source | `requested` (automatic re-request) | the proposal is terminal; a new one replaces it |
| `superseded` | A newer proposal for the same `(scope, targets)` reached `ghosted` before this one was opened | — | yes; logged as `ignored` |
| `failed` **new** | Engine error, invalid ops, or core restart mid-request | — | yes; nothing was written |

Every terminal state appends a `FeedbackEvent`. Stale proposals are never force-applied.

---

## 8. Adapters

### 8.1 AbletonOSC client (inside the core)

AbletonOSC is installed unmodified as a Remote Script. Addresses the core relies on **[Verify all against the AbletonOSC README for the installed version]**:

| Purpose | Address |
|---|---|
| Tempo, signature | `/live/song/get/tempo`, `/live/song/get/signature_numerator`, `…/signature_denominator` |
| Track list | `/live/song/get/num_tracks`, `/live/song/get/track_names` |
| Cue points | `/live/song/get/cue_points`, `/live/song/cue_point/jump` |
| Read notes | `/live/clip/get/notes <track> <slot>` → flat `pitch, start, dur, vel, mute` tuples |
| Write notes | `/live/clip/add/notes`, `/live/clip/remove/notes <track> <slot> <start> <span> <pitch_lo> <pitch_span>` |
| Clip slots | `/live/clip_slot/create_clip`, `/live/clip_slot/delete_clip`, `/live/clip_slot/has_clip`, `/live/clip_slot/duplicate_clip_to` |
| Clip props | `/live/clip/get|set/name`, `/live/clip/get/length`, `/live/clip/get/loop_start|loop_end`, `/live/clip/fire` |
| Arrangement clips | `/live/track/get/arrangement_clips/*` (read). Writing arrangement clips through the LOM is limited: **[Verify]**. If writing isn't possible, M1 is session view only |
| Tracks | `/live/song/create_midi_track`, `/live/song/delete_track`, `/live/track/set/mute|solo|arm|name` |
| Devices | `/live/track/get/devices/name|class_name`, `/live/device/get/parameters/name|value|min|max`, `/live/device/set/parameter/value` |
| Transport | `/live/song/start_playing`, `stop_playing`, `/live/song/set/loop|loop_start|loop_length`, `/live/song/set/record_mode`, `/live/song/set/punch_in|punch_out` **[Verify]** |
| Change listeners | `/live/clip/start_listen/notes` **[Verify]**. Without it, the core polls hashes of watched clips every 500 ms |

Adding devices (`add_device`) isn't in stock AbletonOSC. The design is to use Live 12's `Track.insert_device` **[Verify that it's exposed to Python Remote Scripts]** through a small AbletonOSC handler extension shipped with George Martin (`gm_abletonosc_ext.py`), so the user doesn't have to fork AbletonOSC. If that isn't possible, `add_device` loads a device from a user preset through the M4L Panel's `live.path` browser access (M3).

### 8.2 Session and arrangement ghosts

| Context | Ghost location | Audition | Accept | Reject |
|---|---|---|---|---|
| Session view | The empty slot directly below the source, or the next empty slot below if that one is taken; named `⟡ <clip name>` | `gm ab` fires the ghost or the source in turn | The core writes ops into the source, then deletes the ghost | Delete the ghost |
| Arrangement | A muted sibling track `⟡ <track>` holding the ghost clip at the same position | Solo-swap the source and ghost tracks | The core writes ops into the source clip | Delete the ghost clip, and the track once it's empty |

Partial accept works by bar in both contexts (D1). Ghosts never get a `core_id`. The `⟡` prefix is what cleanup searches for.

### 8.3 M4L MIDI Tool (Live 12)

The MIDI Tool is a Max for Live **Transformation** device. It shows up in the Clip View's MIDI Tools panel as "George Martin".

- **Input:** `live.miditool.in` provides the selected notes and the context (grid, scale, selection time range) as dicts **[Verify the object names and dict keys against the Max 8.6+/9 docs]**. A `js`/`v8` object converts them to a `ClipSnapshot` with `scope: "selection"`.
- **Request:** a `textedit` takes the intent, with preset buttons for "humanise", "tighten", "velocity curve" and "variation" (variation only shows when Arranging is on). The device sends `/daw/context`, then `/daw/request`, through `udpsend 127.0.0.1 11010`, and listens with `udpreceive <port>`.
- **Apply:** when `/daw/proposal` arrives, the tool converts the ops into a note dict and outputs it through `live.miditool.out`. Live writes it in place, and the core has already stored the pre-image (the context snapshot).
- **A/B:** a toggle re-outputs either the pre-image or the proposal, and each flip sends `/daw/audition`.
- **Accept** sends `/daw/accept` with `note_ids` of the current selection, or with no subset to take everything. The core records a Version from the proposal (there's nothing to write). **Reject** makes the tool re-output the pre-image, then sends `/daw/reject`.
- **Ghost:** none. Live's own undo plus the core's pre-image take its place.

### 8.4 Signal-chain ghosts (M3)

Device and parameter changes need their own kind of ghost:

1. **Build.** The core duplicates the track's relevant device range into an **Audio Effect Rack** with two chains: `A (current)` and `⟡ B (proposed)`. The proposal's `set_param` and `add_device` ops are applied to chain B only.
2. **Audition.** A/B is a chain selector, switched by mapping the rack's chain selector macro.
3. **Accept.** The core applies the ops to the original devices, removes the rack, and restores the original chain. Applying to the original devices, rather than keeping chain B, keeps automation and device ids intact.
4. **Reject.** The rack is removed.

If wrapping devices into a rack can't be done through the LOM **[Verify]**, the fallback is in place, like the MIDI Tool: the core snapshots every touched param (a `DeviceSnapshot` serves as the pre-image) and writes the proposal directly. A/B swaps param values, and reject restores them. This fallback is acceptable because parameter changes can always be reversed exactly.

### 8.5 M4L analyser (M6)

An audio-effect device, placed on any track or on the master:

- **Measurements:**
  - short-term and integrated LUFS (K-weighted, 400 ms and 3 s windows)
  - true peak
  - 31-band ⅓-octave spectrum averaged over the analysis window
  - onset times in beats
- **Cadence:** it posts `/daw/analysis` every 2 s while playing and on demand. It references its host track via `live.path this_device canonical_parent`.
- **Privacy:** it never sends raw audio. Model calls only ever see these numbers.

### 8.6 Shortcut/CLI adapter (M1)

`gm` is a small CLI that registers as an adapter. Its commands are:

- `gm request "<intent>" [--kind] [--tier]`: uses the clip currently selected in Live (`/live/view/get/selected_clip` **[Verify]**)
- `gm ab`
- `gm accept [--bars 1,2]`
- `gm reject [reason]`
- `gm status`
- `gm credits`
- `gm export strudel`

macOS keyboard shortcuts come from a Shortcuts.app or skhd binding to these commands, so the user never leaves Live.

---

## 9. Engines and model integration

### 9.1 Routing

| Tier | Target | Engine | Use for |
|---|---|---|---|
| 0 · reflex | < 50 ms | Local deterministic Python (no model) | quantise, quantise-to-groove, humanise, transpose, velocity scale or curve, timing cleanup |
| 1 · quick | < 2 s | Claude, small budget, short context | Parsing engineer requests into commands; quick variations; "another one"; simple mix moves ("bit more bite") |
| 2 · deliberate | seconds to a minute | Claude, full context and taste | Critique, multi-track mix proposals, arrangement, reference comparison |

If a request omits `tier`, `settings.tiers.default_by_kind` decides it. **Targets are design goals, not measurements.** The M1 exit criteria include measuring them.

### 9.2 Models [Proposed]

- **Tier 2:** `claude-opus-5-5`, with adaptive thinking, `output_config.effort: "high"` and streaming.
- **Tier 1:** `claude-opus-5-5` at `effort: "low"` with `speed: "fast"`. **Decision for Jamie:** measure this against `claude-haiku-5-5` on the M1 eval set. Haiku is far cheaper per call and may meet the 2 s target more reliably, but it should only be switched in if quality holds.
- **Both tiers:** `fallbacks: "default"` (beta `server-side-fallback-2026-07-01`), so a safety refusal retries on a fallback model instead of failing. `stop_reason` is checked before reading content, and a remaining refusal maps to `model_refusal`.
- **SDK:** the official `anthropic` Python SDK. Credentials resolve through the SDK's normal chain: `ANTHROPIC_API_KEY`, or a profile from `ant auth login`. The core never stores keys in the session directory.

### 9.3 Prompt structure

The system prompt stays the same across requests, so it can be cached, and carries a `cache_control` breakpoint. It contains:

1. Role and authorship rule: "You are a recording and mix engineer… never write new parts…".
2. The op schemas and what each op means musically.
3. The enabled feature groups.
4. The merged `taste.md`.

The **user message** holds the request-specific content:

- the intent
- the context snapshots in compact note text, e.g. `bar 1 | A3 0.00 1.90 v88 | C4 0.02 1.85 v74 …`
- device chains as `Device › param = value (display)`
- any analysis numbers
- relevant recent feedback: the last 10 events on these targets

**Output:** the model returns its proposal by calling a `propose` tool with `strict: true`, whose `input_schema` is `{summary, rationale, ops[]}` built from `$defs/Op`. `tool_choice` is `auto` (forced tool choice isn't supported on this model), and the system prompt tells the model to always answer with the tool. If it returns plain text instead, that becomes a `critique` proposal with no ops. For tier-2 streaming, the tool sets `eager_input_streaming: true` and the model may call `propose` once per section. The core emits one `/daw/proposal` per completed call, with `section {index, of}`, so the first ghost is audible before the last one is written.

### 9.4 Budgets

| Tier | `max_tokens` | Wall-clock timeout | Context cap |
|---|---|---|---|
| 1 | 4 000 | 4 s | 8 bars |
| 2 | 32 000 (streamed) | 90 s | 64 bars per track, 8 tracks; anything larger is sent by summary |

Per-request token usage is logged to `logs/usage.jsonl` (`usage.input_tokens`, `output_tokens` and `cache_read_input_tokens`). `gm status` shows the session's running cost.

### 9.5 Validation and the authorship guard

The authorship guard is how the rule in §1.1 is enforced in code. Model output never reaches Live without passing these checks:

1. Every op is validated against the schema. Inputs streamed with `eager_input_streaming` are parsed defensively: if a parse or validation fails, the core asks for the proposal again once, then raises `invalid_ops`.
2. Every op's target must have been in the request's context, which stops the model touching other tracks.
3. **Authorship guard, by kind:**
   - `transformation` (Engineering): the result keeps the same notes. Each output note maps to an input note with the same pitch, give or take `tune`/`transpose`, its start moved by at most ½ beat, and its velocity changed freely. The note count can change only through removal (cleanup) or splitting (`comp`).
   - `variation` and `arrangement` (Arranging): allowed only if the group is on. A variation may only use pitch classes and rhythms already present in the source clip, with at most ±50% of the source's note count. **[Proposed]** These limits keep a variation a reworking of the human's part rather than a new part.
   - `mix`: only `set_param`, `add_device` and `remove_device` ops.
   - An `add_notes` op on an empty clip, or on a track with no human material, is always refused as `generative_request`.
4. Values are clamped to each parameter's min and max, and pitches to 0–127.

### 9.6 Tier-0 engines

These are pure functions from snapshot to ops, and each is unit-tested:

- `quantise(grid, strength)`
- `quantise_to_groove(groove)`, where a groove is extracted from a human take as per-16th timing and velocity offsets averaged over its bars
- `humanise(timing_ms, vel)`: the random seed is stored in the proposal, so the result is reproducible
- `transpose(semitones)`
- `velocity_curve(shape)`
- `timing_cleanup(threshold)`: snaps only notes more than a threshold off the grid

---

## 10. Taste, provenance and credits

### 10.1 Feedback capture

| Event | Logged when | Detail |
|---|---|---|
| `accept` / `partial` / `reject` | On the message | Partial: `bars` or `note_ids`. Reject: `reason` |
| `edit_after_accept` | `/daw/edited` within the edit window (D3) | A note diff: `moved[]`, `added[]`, `removed[]`, `vel_changed[]` |
| `ignored` | The proposal is superseded without ever being auditioned or opened | — |

### 10.2 Taste file

- **Location:** the global file is `~/.george-martin/taste.md`, and each project can add `.george-martin/taste.md` (D6). They are merged with the project file last, and a project line overrides a global line with the same `##` heading.
- **Format:** free Markdown, organised by `## headings` such as Timing, Tone, Mix, Arrangement.
- **Taste proposals:** after every 20 feedback events, the miner runs one tier-2 call over `feedback.jsonl`. It may produce a `critique`-kind proposal targeting `taste.md`, with an op of `{"op": "taste_line", "section": "Timing", "text": "Keep guitar pushes ahead of the beat; don't quantise strums past 50%"}`, which the human accepts or rejects like any other proposal (invariant I5).

### 10.3 Provenance log [Decided]

Every commit appends a `ProvenanceEntry`. Its `diff` is:

- **Notes:** a count summary plus a full note diff (`moved`, `added`, `removed`, `vel_changed`, with before and after), stored in `snapshots/` and referenced by hash
- **Params:** `[{device, param, before, after}]`
- **Commands:** the action and its arguments

`human_source` lists the snapshot hashes the change was derived from. Every agent-assisted version can be traced back to human-made material, so the log proves where each change came from.

### 10.4 Credits sheet

`gm credits [--track]` writes `exports/credits.md` and `credits.json`. For each track they list:

- **Performance:** human. This line is derived from the guard: no agent-authored notes exist. Imported audio that carries AI Content Credentials is listed as an exception (§10.7), e.g. *Performance: human, except "Pad" (Suno, per its C2PA credentials)*.
- **Groups used:** each group that was used on the track, with the count of changes and the features involved, e.g. *Engineering (assisted): 12 changes — humanise, EQ, amp; Arranging: off; Producing: 3 critiques accepted*.
- **Human-only:** every role the human did alone.

### 10.5 Strudel export [Decided]

`gm export strudel [--version]` converts each MIDI clip of a version into a Strudel pattern in `exports/strudel/<track>.strudel.js`. These are text records that humans can read and diff, and they're one-way exports; Strudel isn't a storage format the core reads. The mapping:

- One `note()` pattern per clip.
- Each bar becomes a mini-notation group. Note starts are quantised to a 1/48 grid for notation, and the exact values are kept as `.late()` offsets when they're off-grid.
- Velocity maps to `.velocity(v/127)`.

Audio clips export as a comment that lists the file and warp markers.

### 10.6 Signing and attestation [Proposed]

**What it's for.** The credits sheet is only as believable as the log behind it. Signing makes the log tamper-evident and lets a third party (a label, a distributor, an exam board, a bandmate) check it without trusting the user's word. Each layer below works without the ones after it.

| Layer | What it proves | What it costs | Milestone |
|---|---|---|---|
| **1. Hash chain** | Nobody edited or deleted a line after it was written (unless they rewrote the whole chain) | Nothing: local, no key | M4 |
| **2. Device signature** | The chain head and the export were signed by the same install every time | A local Ed25519 key | M4 |
| **3. Timestamp** | The chain head existed at a given time, so the log wasn't fabricated later | RFC 3161 TSA or OpenTimestamps; free or near-free | M4 |
| **4. Hosted countersignature** | An independent party saw the chain head at that time, and (on the hosted tier) served every model call in it and checked each output against the authorship guard server-side | The hosted tier ([research/business-model.md](research/business-model.md)) | Later |
| **5. C2PA export** | The rendered file carries the credits and its ingredients in a standard any C2PA reader can check | A signing certificate; "trusted" status needs one on the C2PA trust list | Later |

**Hash chain.** Every line appended to `provenance.jsonl` carries `prev`: the SHA-256 of the previous line's exact bytes (the first line has no `prev`). `gm verify` walks the chain and reports the first break. The chain head is the SHA-256 of the last line.

**Device key.** `gm keys init` creates an Ed25519 key pair in the OS keychain **[Verify]** (macOS Keychain via `keyring`), never in the session directory. `gm credits --sign` writes `exports/attestation.json`:

```
{ "chain_head": "<sha256>", "entries": 214, "set": "<set name>",
  "credits_sha256": "<sha256 of credits.json>", "core_version": "0.4.0",
  "pubkey": "<ed25519 base64>", "sig": "<ed25519 base64>",
  "timestamp": { "kind": "rfc3161" | "ots", "token": "<base64>" } }
```

**Hosted countersignature (layer 4).** When the hosted tier is used, the service keeps a log of the model calls it served (request hash, `propose` output hash, guard verdict) for each install. On `gm credits --attest`, it checks that every `model`-bearing provenance entry matches a call it served and that the guard passed, then countersigns the attestation. This is the only layer that says anything about the model's side that the user can't fake locally. It still says nothing about the human's side.

**C2PA export (layer 5).** `gm export --c2pa <file>` adds a manifest to a rendered mixdown **[Verify]** that `c2pa-python` can sign WAV and MP3:

- `c2pa.actions`: `c2pa.edited` entries summarising the provenance log by group.
- **Ingredients:** the recorded takes the export was built from, plus every imported file that had its own manifest (§10.7). That keeps a Suno stem's "AI-generated" label attached to the finished track instead of laundering it.
- A custom assertion `org.george-martin.credits` holding `credits.json` and the chain head.
- Signed with the device key (verifiers will show an unknown signer) or, on the hosted tier, the service's certificate.

**What signing can't prove** (this goes on the website, plainly):

- It proves what George Martin did, and what it didn't do. It **doesn't prove a human played anything.** Someone can record a Suno stem through an amp, or play back MIDI from another tool, and the log will call it human material.
- A whole chain can be rewritten from scratch. Timestamps and the hosted countersignature make that detectable only from the point they were taken.
- The honest claim is: *"This record shows every change the assistant made, and that it never wrote a part."*

### 10.7 Reading Content Credentials on imported audio [Proposed, M5]

Suno attaches C2PA Content Credentials to downloaded songs, marking them as AI-generated, and other generators and platforms are adopting the same standard. George Martin reads them so the credits sheet can stay honest about material the user didn't play.

**When.** The first time the core snapshots an audio clip whose file hash it hasn't seen, and on `gm import <file>`.

**How.**

1. Read the file with the C2PA SDK (`c2pa-python`, the bindings for `c2pa-rs`). **[Verify]** which audio formats the reader supports (WAV and MP3 are expected; FLAC and AIFF may not be).
2. Map the result to `ContentOrigin`:
   - `status`: `none` (no manifest), `valid`, `invalid` (manifest present but the signature or hash fails, for example after editing), or `unreadable` (format not supported).
   - `ai_generated`: true if any `c2pa.actions` entry has a `digitalSourceType` of `trainedAlgorithmicMedia` or `compositeWithTrainedAlgorithmicMedia` (IPTC terms).
   - `claim_generator`, `issuer`, and `trusted` (the signer chains to the C2PA trust list).
3. Store the manifest JSON in `imports/`, set `ClipSnapshot.audio.origin`, and append an `ImportEntry` to the chain.

**Policy** (`settings.json`, `imports.ai_generated`):

| Value | Behaviour |
|---|---|
| `flag` (default) | Record it, mark the clip on the credits sheet, and carry it as a C2PA ingredient on export |
| `strict` | As `flag`, and also refuse any proposal that targets the clip or uses it as `human_source`, with error `ai_material`. For coursework and "every note is mine" releases |
| `ignore` | Record the `ImportEntry` only |

`status: invalid` is always flagged, whatever the policy, because it usually means someone edited a credentialed file.

**Limits.**

- It catches honest imports, not deception. Re-encoding, re-exporting or bouncing a file through another tool usually strips the manifest, and then the clip reads as `none`.
- Live's own consolidate, freeze and render create new files. The core follows a clip's origin through these by clip identity (D2), not by file, **[Verify]** that this holds for consolidate.
- Suno has announced an inaudible watermark that survives stripping, but there is no public detector, so George Martin doesn't check for it. Revisit if one is published.
- Wording on the site: *"flags AI material it can detect"*, never *"guarantees there is none"*.

---

## 11. Invariants

| # | Invariant | Enforced in | Tested by |
|---|---|---|---|
| I1 | No write to non-ghost material except through a commit that follows a human accept. Exceptions: the MIDI Tool's in-place output, the param fallback (§8.4), and commands, which aren't material | `live/abletonosc.py`: every write takes a `WriteToken` that only `proposals.commit()` and `ghosts.py` can mint | A property test with a fake AbletonOSC: random message sequences never write to a non-ghost without an accept |
| I2 | Every commit creates a `Version` whose snapshots can restore the previous state without Live's undo | `versions/store.py` | A round trip: commit → `/daw/undo` → the hash equals the pre-commit hash |
| I3 | A proposal's `parent_version` must match the current state of every clip and device it touches, or the proposal goes stale and is never force-applied | `proposals/lifecycle.py` accept guard | A unit test with edits between the ghost and the accept |
| I4 | Model calls never see audio or files outside the session directory unless the human points to them | `engines/prompt.py` builds context only from snapshots and analysis numbers | A test that asserts the prompt contains no file paths outside the session dir |
| I5 | `taste.md` changes only by the human's hand or an accepted taste proposal | `taste/taste.py`: the only writer is `commit()` | A unit test |
| I6 | Ghosts are cleaned up on discard, on session close and on core restart (found by their `⟡` prefix) | `live/ghosts.py` sweep | An integration test that kills the core mid-ghost and restarts it |
| I7 **new** | No proposal carries agent-authored new parts: every `add_notes` op passes the authorship guard | `engines/validate.py` (§9.5) | A guard test suite that includes "add a bassline" prompts |
| I8 **new** | Every commit appends exactly one `ProvenanceEntry` | `proposals.commit()` | A unit test |
| I9 **new** | `provenance.jsonl` is append-only and every line after the first carries the hash of the line before | `provenance/log.py`: the only writer, opened in append mode | `gm verify` on a fuzzed log: any edited, removed or reordered line is reported |

---

## 12. Decisions since v0

| # | Topic | Decision | Status |
|---|---|---|---|
| D0 | Product scope | A producer/engineer, not generative. The authorship rule is in §1.1. `continuation` is removed | Decided |
| D0b | Feature groups | Toggleable groups and features (§1.3). `variation` moves under Arranging (off by default) | Decided (group contents are Proposed) |
| D0c | Audio | Recording and audio work are in scope for the guitarist audience. Audio ops arrive in M5, and the `audio` shape is reserved now | Decided |
| D0d | Provenance | A provenance log, a credits sheet and Strudel export (§10) | Decided |
| D1 | Partial accept | Native to each context: bars in session/arrangement, notes in the piano roll | Decided |
| D2 | Clip identity | A core-side map keyed on `(track_name, view, slot/start_beat)` plus the note hash. On each read the core matches exactly first, then falls back to the same hash at a new position, then to the same position with a similarity of 0.8 or more. Only ghosts are marked (`⟡`), and user clips are never tagged | Decided |
| D3 | Edit after accept | Changes inside the committed range, until the next request on that clip or for 10 minutes, whichever comes first | Decided |
| D4 | Audio in ClipSnapshot | An optional `audio` object, null until M5 | Decided |
| D5 | Tier 1 engine | Ghost-note continuation is dropped. Tier 1 is Claude (§9.2), and the choice between Opus-fast and Haiku is to be measured | Model choice Proposed |
| D6 | Taste scope | Global plus per-project, merged project-last | Decided |
| D7 | Transport | OSC + JSON + file refs. A WebSocket fallback is documented and not built | Decided |
| D8 | Ghost writer | The core writes AbletonOSC ghosts, not adapters | Proposed |
| D9 | Protocol version | `v: 1`, which adds `/daw/command`, `/daw/undo`, the `failed` state, the `mix` kind and the device ops | Proposed |
| D10 | Signing | Layered: hash chain, device key and timestamp in M4; hosted countersignature and C2PA export later (§10.6). Never claim it proves human performance | Proposed |
| D11 | Imported AI audio | Read C2PA Content Credentials on import, default policy `flag`, with `strict` for coursework (§10.7) | Proposed |

---

## 13. Security and privacy

- All sockets bind to `127.0.0.1`. The core rejects any packet from a non-loopback address.
- File refs are resolved strictly inside the session directory (I4).
- Model context contains only symbolic data: notes, parameter values and analysis numbers. Raw audio is never uploaded.
- The API key is held by the SDK's credential chain and never written to the session directory or logs. Logs redact `Authorization` headers.
- `taste.md` and `feedback.jsonl` stay local. Their contents go out only as part of model calls.
- The signing key lives in the OS keychain, never in the session directory (§10.6). The hosted countersignature sends only hashes (chain head, credits hash, model-call hashes), never the log itself.
- Imported audio is read locally by the C2PA SDK. Nothing about it leaves the machine.

---

## 14. Testing

1. **Unit tests** (pytest):
   - every schema and example in this spec (CI extracts the examples from `SPEC.md`)
   - the lifecycle state machine (every transition, including the illegal ones)
   - tier-0 engines, with golden files
   - the note diff
   - the authorship guard
   - clip-identity matching
2. **Fake-adapter harness:**
   - `tests/fake_live.py` implements the AbletonOSC subset in §8.1 against an in-memory set.
   - `tests/replay.py` replays recorded OSC sessions from `tests/fixtures/*.jsonl`.
   - The Claude engine is stubbed with recorded responses. Tests that call the real API are marked `@pytest.mark.live` and are opt-in.
3. **Property tests** (Hypothesis) for I1, I2, I3 and I7.
4. **Live integration checklist**, run manually against Live 12 with AbletonOSC:
   1. Read a clip.
   2. Ghost it in the slot below.
   3. A/B.
   4. Accept.
   5. Undo.
   6. Reject.
   7. Kill the core mid-ghost and restart it.
   8. Rename a track and move a clip, then check identity survives.
5. **Eval set:** 30 real requests on Jamie's own clips, made up of 10 humanise/tighten, 10 variation and 10 engineer requests ("punch me in…"). Each is rated accept or reject by Jamie and used to pick the tier-1 model and tune prompts.

---

## 15. Milestones

Each milestone ends in something playable. M1 is the MIDI ghost loop, by Jamie's choice, because it is the quickest to debug.

### M1 · MIDI ghost loop, outside-in (session view)

Tasks are listed in order, each with its definition of done (DoD).

1. **Scaffold:** a `george_martin` package, `pyproject.toml` (Python 3.12, `python-osc`, `jsonschema`, `anthropic`, `pytest`, `hypothesis`) and the `gm` entry point. *DoD: `gm --help` runs.*
2. **Protocol:** schemas copied from §5, plus envelope and validation. *DoD: every §5.1 example validates, and broken copies don't.*
3. **Transport:** an OSC server on :11010 with ack, dedupe, retries, and hello/heartbeat. *DoD: the fake adapter round-trips messages, and a duplicate `id` is processed only once.*
4. **AbletonOSC client:** the §8.1 subset for notes, clip slots and names. *DoD: it reads and writes notes in a real Live set; the [Verify] items are resolved and this spec is updated.*
5. **Session dir, versions and snapshots.** *DoD: the I2 round-trip test passes.*
6. **Clip identity (D2).** *DoD: identity survives renaming a track and moving a clip, as in the checklist.*
7. **Proposals lifecycle and ghosts (§7, §8.2 session row).** *DoD: the state machine tests pass, and the restart sweep removes ghosts.*
8. **Tier 0:** humanise, quantise, quantise-to-groove and transpose. *DoD: golden tests pass, and the round trip takes under 50 ms against fake Live.*
9. **Tier 1:** a Claude `variation` with the `propose` tool and the authorship guard. *DoD: "add a bassline" is refused, and a variation request produces a valid ghost.*
10. **CLI adapter:** `request`, `ab`, `accept` (including `--bars`), `reject` and `status`, plus a sample skhd config. *DoD: the whole loop runs from keyboard shortcuts in Live.*
11. **Feedback and provenance logs**, and `gm credits` (Engineering/Arranging lines only). *DoD: every terminal state writes one feedback event, and every commit writes one provenance entry.*
12. **Measure** tier-0 and tier-1 latency on the eval subset and record the results in this spec. *DoD: a numbers table is added to §9.1.*

**M1 exit criteria:**

- Jamie runs 10 requests on their own clips with zero writes to non-ghost material.
- Accept and undo restore the exact hashes.
- No ghost survives a restart.

### M2 · Piano roll, inside-out

The M4L MIDI Tool (§8.3) works against the same core with no core changes beyond adapter registration. **Acceptance:**

- Humanise and variation run from the MIDI Tools panel.
- A/B flips the result.
- Reject restores the pre-image exactly.
- Partial accept by note selection works.

### M3 · Signal chain (Engineering → `mix`)

`set_param`, `add_device` and `remove_device`; rack-based A/B ghosts with the param fallback (§8.4); and an optional M4L Panel for typed requests and toggles. **Acceptance:** on a recorded DI guitar, "it's muddy" and "crunchier amp" each produce an A/B-able proposal, and accept or reject leaves the chain exactly as proposed or exactly as it was.

### M4 · Taste and credits

The global and project `taste.md` are read into every call, the miner proposes taste lines, tier-0 groove comes from the user's own takes, and the full credits sheet and Strudel export are built, and signing layers 1–3 (§10.6) ship with `gm verify`. **Acceptance:** after 20 or more feedback events, at least one useful taste line is proposed, the credits sheet matches the provenance log, and `gm verify` catches any edited line.

### M5 · Recording and audio fixes (Engineering)

- Commands: arm, punch in and out at cue points, and loop record.
- Audio ops: `comp` (take lanes **[Verify]** that the Live 12 take-lane API is reachable), `quantise_audio` (warp markers) and `tune` (pitch via warp or clip transpose).
- `ClipSnapshot.audio` becomes populated, including `origin` from the C2PA reader (§10.7).

**Acceptance:** "punch me in at verse 2" arms and punches correctly, comping three takes by bar works with A/B, and a downloaded Suno file dropped into the set appears on the credits sheet as AI-generated.

### M6 · Ears

The M4L analyser (§8.5) and `critique` with `reference_compare` against a user-chosen reference track. **Acceptance:** "why does my mix sound thin next to this reference" produces a critique whose suggested `mix` ops measurably move the spectrum towards the reference.

---

## 16. Out of scope / future

- **The generative product:** new parts, basslines, drums and continuation. It's a separate product, which can share the core protocol later.
- WebSocket transport, until UDP size actually causes problems.
- A local tier-1 model.
- Multi-user sessions, and syncing over the network.
- DAWs other than Ableton. The adapter protocol is DAW-neutral on purpose.
- Distributor-specific labelling formats (DDEX AI disclosure fields and similar). C2PA reading and export are now in §10.6–10.7.
- Detecting AI audio without credentials (classifiers, watermark detection). Unreliable, and it would make George Martin a judge of other people's music.

### Open questions

1. What exactly goes in each feature group (§1.3 is a proposal). This was flagged as the next conversation.
2. The variation limits in §9.5 (pitch classes and rhythms from the source, ±50% note count): are they the right line between "reworking your part" and "writing a new part"?
3. Should the credits sheet be shown inside Live (M4L Panel) or only exported?
4. The tier-1 model: Opus 5.5 fast vs Haiku 5.5, to be decided after the M1 measurement.
5. Who signs C2PA exports on the hosted tier, and can George Martin (or a partner) get a certificate on the C2PA trust list?
6. Should `strict` import policy be the default when Arranging and Producing are both off (the "coursework" setup)?
