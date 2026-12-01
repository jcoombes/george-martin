# Landscape: agentic DAWs and AI assistants in music production

*Snapshot as of 2026-12-01. This market moves monthly, so re-check anything before relying on it. Many sources are vendor blogs or launch coverage, and claims marked "(vendor)" haven't been independently tested.*

## The map

Two questions sort the field:

1. **Does it make music for you?** Does it generate audio or new parts, or does it only act on what you made?
2. **Where does it live?** Inside the DAW you already use, or in its own new DAW?

|                     | **Generates parts or audio** | **Doesn't generate (acts on your material)** |
|---------------------|---|---|
| **Its own DAW**     | Suno Studio 2.0 · Moises AI Studio · Splice Create (Rheo) · Veena · RipX · BandLab | **Musio Studio** · MAGDA (open source)? |
| **Inside your DAW** | Logic Pro 13 (Session Players + assistant) · LIA · Producer Pal · most Ableton MCPs · Fender Studio Pro + Moises | FL Studio Gopher · Tracktion Waveform 14 assistant? · DAWZY (REAPER) · iZotope Neutron Mix Assistant · MixingGPT (advisory) · Melosurf (prototype) · **George Martin** |

`?` means not confirmed whether the agent writes notes.

George Martin sits in the bottom-right square: inside Ableton, with no generation. Its neighbours there are a mix plugin, an advice-only chatbot, a research prototype for REAPER, an unreleased voice prototype for Live, and FL Studio's built-in assistant, which is for a different DAW.

## Players

### Big DAWs shipping their own agents

| Product | What the agent does | Generation? | Notes |
|---|---|---|---|
| **FL Studio 2026 – Gopher** (Image-Line) | Changes track levels and plugin parameters, reorganises mixer channels, and points at parts of the interface to guide you | Not its focus | MusicRadar calls it the first major DAW with an agent built into the workflow. Early user reaction is mixed: one forum producer called it "utterly useless" because doing the task by hand was faster. [MusicRadar](https://www.musicradar.com/music-tech/you-can-now-control-fl-studio-with-an-ai-chatbot-from-inside-the-daw) |
| **Logic Pro 13 assistant** (Apple, Nov 2026) | Starts songs, sets up a vocal track from one prompt, adds tracks, opens plugins, sets levels. It's pitched at people *unfamiliar with Logic's production features* | Logic's AI Session Players generate parts alongside it | Beta, US English only, needs a Creator Studio subscription and macOS 27. Models are Apple's plus a third party (reported as OpenAI). [MusicRadar](https://www.musicradar.com/music-tech/apple-goes-all-in-on-ai-with-logic-pro-13-introducing-an-intelligent-assistant-that-can-control-your-daw) |
| **Tracktion Waveform 14** | Added an "AI Assistant" | Unknown | Details not checked. [SOS](https://www.soundonsound.com/news/tracktion-unleash-waveform-14-daw) |
| **Fender Studio Pro 8.1 + Moises** | Stem separation, voice transformation, accompaniment generation, a "smart studio assistant" | Yes (accompaniment) | Fender's slogan is "AI isn't the destination, making music is". [MusicRadar](https://musicradar.com/music-tech/daws/ai-isnt-the-destination-making-music-is-fender-looks-forward-as-its-studio-pro-daw-integrates-moises-stem-separation-and-a-smart-studio-assistant) |

**Note:** Logic 13 aims at the same "unfamiliar with production features" user as George Martin. **Ableton hasn't shipped an agent.** Its only official AI presence is the **Ableton Knowledge** Claude connector (April 2026), which answers questions from the manuals and **can't control a session**. [Claude connector page](https://claude.com/connectors/ableton-knowledge) · [Gearnews](https://gearnews.com/claude-ai-ableton-live-tech/)

### New AI-first DAWs

| Product | What the agent does | Generation? | Notes |
|---|---|---|---|
| **Suno Studio 2.0** (Aug 2026) | An AI chat bar controls the project; adds MIDI, effects, synths, automation; can generate custom plugins | Yes, at its core | Built on the WavTool acquisition (2025). Premier plan only, about $24–30 a month. Trained on music from across the open internet, now partly licensed (Warner deal). [MusicRadar](https://www.musicradar.com/music-tech/sunos-studio-2-0-adds-an-ai-chatbot-that-can-control-your-project-transform-sounds-and-generate-custom-plugins) · [MBW](https://musicbusinessworldwide.com/suno-launches-studio-2-0-with-midi-support) |
| **Splice Create – Rheo** (beta, Nov 2026, Mac) | Searches sounds, generates melodies, designs synth patches, builds arrangements, analyses audio, runs multi-step tasks. Its **"Point" mode guides you** with a pointer instead of doing the task | Melodies and arrangements yes; "Assist does not generate new sounds" | Splice says the training data was "fully licensed". Rheo usage is paid per unit ($10 per 1,000). MusicRadar called the DAW "perfectly serviceable" but shallow next to Live or Logic. [MusicRadar](https://www.musicradar.com/music-tech/splices-new-ai-daw-feels-like-a-cheat-code-for-music-production-but-it-left-us-with-one-big-question) · [The Fader](https://www.thefader.com/2026/11/06/splice-launches-its-own-daw-splice-create) |
| **Moises AI Studio** | A synthetic "session musician" generates stems that follow your timing, plus mixing and mastering | Yes | [MusicTech](https://musictech.com/news/gear/moises-ai-studio-daw-first-impression/) |
| **Veena** | A browser DAW with a "CoProducer" agent, editable MIDI generation, stem separation, VST hosting | Yes | Its blog ranks itself first in every category, so treat its claims as promotional. [veena.studio](https://www.veena.studio/blog/best-ai-daw-with-agentic-chat) |
| **RipX DAW** (Hit'n'Mix) | Stem-separation-first editing of any audio | Partly | Calls itself the "first AI DAW". [MusicRadar](https://www.musicradar.com/news/ripx-ai-daw) |
| **Musio Studio** (Cinesamples) | A free DAW with a built-in **MCP server**: you bring your own AI agent, which controls tracks, instruments, effects and mixing. Every agent action is one undo step | **No.** "Musio doesn't and can't generate music" | The MCP server is off by default, local only, and needs a token. The instruments are recordings of paid players. **The closest in philosophy to George Martin**; see [agentic-composer.md](agentic-composer.md). [mcpservers.org](https://mcpservers.org/servers/musio-com-mcp) |

### Open-source and research

| Project | What it is | Notes |
|---|---|---|
| **MAGDA** | A free, open-source DAW (GPL-3, built on Tracktion Engine) with integrated AI driven by natural language, and both session and arrangement views | Active: v0.5 to v0.14 during 2026. [KVR](https://www.kvraudio.com/forum/viewtopic.php?p=9258766) · [JUCE forum](https://forum.juce.com/t/magda-open-source-daw-with-integrated-ai-powered-by-tracktion-engine/68529) |
| **DAWZY** (arXiv 2512.03289) | An open-source assistant that turns text, voice or **hummed** requests into **reversible actions in REAPER** | The closest academic relative of the ghost and undo idea. [arXiv](https://arxiv.org/abs/2512.03289v1) |
| **openDAW** + opendaw-mcp | A web DAW (AGPL) with a community MCP server for full agent control | [glama](https://glama.ai/mcp/servers/AMEOBIUS/opendaw-mcp) |

### Ableton add-ons: commercial and open source

| Product | How it connects | What it does | Generation? |
|---|---|---|---|
| **LIA** (Live Intelligent Assistant) | Real-time control of Live | Text or voice commands: levels, loading instruments, MIDI patterns. €99.99 founder tier, €699 full (vendor). One review calls it "the most genuinely agentic" Ableton tool | Yes (MIDI patterns) |
| **Producer Pal** (Adam Murray) | A Max for Live device running an MCP server in Node for Max; Live 12.2+ | Free and GPL. Generates and edits MIDI clips, manages tracks and scenes, has a REST API. Works with Claude, Gemini, GPT or local models | Yes (MIDI) · [site](https://adammurray.link/producer-pal/) |
| **AbletonMCP** (ahujasid) | Socket server + custom Remote Script | The original Claude↔Ableton MCP | Yes (MIDI) · [GitHub](https://github.com/ahujasid/ableton-mcp) |
| **ableton-live-mcp-server** (Simon-Kansara) | **AbletonOSC** (ports 11000/11001) | Maps AbletonOSC addresses to MCP tools | Via the LLM · [GitHub](https://github.com/Simon-Kansara/ableton-live-mcp-server) |
| **ableton-mcp** (ldraney, PyPI) | **AbletonOSC** + `abletonosc-client` | 260+ tools for Claude Code | Via the LLM · [PyPI](https://pypi.org/project/ableton-mcp-server) |
| LivePilot, AbletonML, ableton-mcp-extended, … | Various | Many hobby bridges; there's a "Show HN: Ableton Live MCP" post | Mostly yes |
| **Melosurf** | A Max for Live device with an embedded web view, using the Live API | Voice-controlled; answers questions about the project, launches tracks, does chores. "It won't write music for the user." A prototype with a waitlist | **No** · [MusicRadar](https://www.musicradar.com/music-tech/is-this-the-future-of-the-daw-melosurf-is-a-voice-controlled-ai-assistant-that-lets-you-talk-to-ableton-live) |

### Mix and engineering assistants (closest to "the engineer" role)

| Product | Notes |
|---|---|
| **iZotope Neutron 5 Mix Assistant** | Analyses the whole mix and sets levels and processing across tracks. It's a one-shot "assistant" rather than an agent you talk to |
| **MixingGPT** | A VST3/AU chat plugin that gives mix advice, analyses stems and plugin screenshots, and suggests vocal chains. **It only advises; you make the moves yourself** (vendor) |
| Sonible smart:EQ / smart:comp, LANDR, RoEx | Single-purpose "smart" processors and automatic mastering. These are the old way of doing "AI engineering" |

## Names that didn't check out

Google's AI overview for "agentic DAW" (as of Dec 2026) names **CADENZA**, **Lalaland Studio**, **Stratawright** and **Vibe**. A search found:

- **CADENZA:** only an AI chord-generator plugin and an unrelated research project named Cadenza.
- **Lalaland Studio:** probably a garbled **Lalal.ai**, which is a stem-separation plugin.
- **Stratawright** and **Vibe:** no trace.

Treat them as AI-overview noise unless a link turns up.

## Positioning and industry discussion

- **Production Expert**, *"Why agentic AI, not generative AI, is what audio pros need"*, is the professional audio press making George Martin's argument. Worth reading in full and citing. [production-expert.com](https://www.production-expert.com/production-expert-1/why-agentic-ai-not-generative-ai-is-what-audio-pros-need)
- **Musio's "The Age of the Agentic Composer"** is a manifesto for non-generative agents; see [agentic-composer.md](agentic-composer.md).
- **Fender's line, "AI isn't the destination, making music is",** is the same framing from a guitar-world brand. That matters because guitarists are the core audience.

## What people think about AI music (the labelling question)

- **Listeners want labels.** In Deezer/Ipsos (Nov 2026; 9,000 listeners in 8 countries), **80% want AI music labelled**. Americans who see AI as a useful tool for musicians fell from **54% to 37%** in a year. Deezer tags fully AI-generated tracks, and a toggle to exclude them from search is due by the end of 2026. [MBW](https://www.musicbusinessworldwide.com/80-of-people-want-ai-music-labeled-says-deezer-ipsos-survey-as-37-of-americans-now-see-ai-as-a-valuable-tool-for-musicians-down-from-54-in-2025/)
- **Musicians favour disclosure.** In the Sound On Sound / Sonarworks survey (Feb 2026), most musicians favour full or situational disclosure of AI use, and **only 6% would hide it**. [SOS](https://www.soundonsound.com/node/4934572)
- **Musicians are hostile to *generative* AI.** In a University of Alberta study of 263 Canadian musicians, **87% view generative AI negatively**. [Billboard Canada](https://ca.billboard.com/business/tech/canadian-musicians-generative-ai-study)
- **Listener sentiment is souring.** Luminate found listeners growing more negative from May to Nov 2025, and most negative about AI songs "in the style of" a real artist. [KUOW/NPR](https://www.kuow.org/stories/ai-music-is-flooding-streaming-platforms-but-listeners-like-it-less-and-less)

**What this means for George Martin:** the labelling systems target *fully AI-generated* music. A product that **can prove** the performance is human (provenance log and credits sheet) gives users something to show if a platform, label or teacher asks. Musicians already *want* to disclose, and the credits sheet gives them a precise way to do it.

## Gaps and positioning

**What nobody in Ableton offers yet:**

1. **A guarantee that it won't write parts, enforced in code.** Melosurf promises it, but only as a prototype. Musio promises it, but in its own DAW and for orchestral work. Every shipping Ableton tool generates MIDI.
2. **Reviewable proposals.** The other tools act directly, relying on undo (Musio, MCP bridges, DAWZY) or only advise (MixingGPT). Ghost copies with A/B comparison and partial accept are unusual. Splice's "Point" mode, which guides you instead of acting, is the nearest thing.
3. **Provenance and credits.** No tool found produces a record of what the human did against what the agent did.
4. **Recorded instruments (guitar) as the focus.** The field centres on MIDI, beats and electronic music. Guitar-first engineering work (amp tone, comping, tightening DI takes) is barely served.

**Threats:**
- **Ableton ships its own agent.** The Ableton Knowledge connector shows they're working with Anthropic. If Live 13 includes an agent, the "inside Ableton" advantage shrinks to a philosophical position (no generation, provenance).
- **Logic 13 goes after the same "intimidated by the DAW" user**, backed by Apple's distribution.
- **Cheap MCP bridges are good enough for power users.** Anyone with Claude can already control Live through Producer Pal or AbletonMCP. George Martin's edge has to be trust (ghosts, provenance) and the engineer's taste, not access.
- **"Agentic" is fatiguing as a label.** FL Studio's reception ("faster by hand") shows that doing chores by chat isn't enough on its own.

**Building blocks to reuse (for the spec):** two existing MCP servers already sit on **AbletonOSC**, one of them with 260+ tools mapped. Read their address maps before writing §8.1 of SPEC.md, since they've already found the rough edges. DAWZY's paper is worth reading for how it makes agent actions reversible.

## Questions this raises for George Martin

- Is "won't write your parts" a **feature users choose**, or a **constraint they tolerate**? This is the main thing to test in interviews.
- Would Musio-style "bring your own agent" over MCP be better than building our own core? Our answer: ghosts, the authorship guard and provenance need a core in the middle; a plain MCP bridge can't enforce them.
- Should George Martin *also* expose an MCP server, so users' own Claude can drive it but only through the proposal flow?
