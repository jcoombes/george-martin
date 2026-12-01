# Notes on "The Age of the Agentic Composer" (Musio / Cinesamples)

Source: a video transcript in `~/Downloads/transcript.txt`. The speaker co-founded Cinesamples (about 20 years ago) and now builds **Musio Studio**. The transcript is auto-generated and garbles names: "synosamples" is Cinesamples, "Museo" is Musio, "doll" is DAW, "UDO" is Udio, "genteq" is agentic, and "Testural Tools" is probably Orchestral Tools.

## The argument in brief

1. **The pain:** what gets in the way is the 20 minutes of setting up software before you can try an idea, not the idea itself.
2. **History:** sample libraries let composers without budgets write for an orchestra. They also put session players out of work. "Having benefited from one technological change does not mean we have to embrace every technology that follows."
3. **Generative AI** (Suno, Udio) is trained on scraped music without permission or payment. He understands why people call the results "slop".
4. **The alternative:** an assistant that **works inside the project you're already making**. It handles tracks, MIDI, instruments, effects and arrangement, plus the "less musical" chores: organising sessions and making repetitive changes across tracks.
5. **His test of "agentic":** *the work stays available to you.* You can open the part, change the notes, swap the instrument, or throw the suggestion away.
6. **Musio's ethics answer:** the instruments are recordings of paid players, who were paid again for Musio, and **Musio doesn't generate music**.
7. **Keeping the human at the centre means three practical things:** you **understand what the tool is doing**, you **can revise its work**, and you **choose how much help you want**.
8. **Taste is what matters as polish gets cheap.** "A polished sound alone becomes less distinctive. The decisions you make become more important."
9. **His four tests for new tools:** Do they speak for us, or help us express more? Do they skip our craft, or deepen it? Do they make us sound like everyone else, or unique? Are they built to make the music for you, or to help you make the music your own?

## Where we agree

| Musio's point | George Martin's version |
|---|---|
| The agent works inside your existing project | Lives inside Ableton, not in a new DAW |
| It doesn't generate music | The authorship rule (SPEC §1.1), with a guard in code (§9.5, I7) |
| You can revise or discard the work | Ghosts, A/B comparison, partial accept, undo to any version |
| You understand what the tool is doing | Every proposal comes with a summary and rationale; the provenance log |
| You choose how much help you want | Feature groups you can switch on and off (§1.3) |
| Taste matters more as polish gets cheap | `taste.md` and the feedback loop |
| Helping people with "less technical experience" get their music heard | The core user: a guitarist without a producer's ear |

That's a lot of overlap. **Musio is the competitor whose values are closest to ours.** The differences are where we have room.

## Where we differ, and why it matters

1. **Their DAW vs yours.** Musio asks you to move into Musio Studio. George Martin goes to Ableton, where many guitarists and producers already are.
2. **Orchestral composers vs guitarists.** Musio's value rests on thousands of sampled instruments. Ours rests on **your recorded performance**: tone, comping, tightness. Real recorded guitar is the strongest evidence that a human made the music.
3. **Undo vs review.** In Musio, every agent action is one undo step, so the agent acts first and you undo afterwards. In George Martin, **nothing lands until you accept it**. That's a real difference to put in the press release.
4. **Bring your own agent vs a guarded core.** Musio exposes MCP and says "any agent you connect is yours and outside Musio's control". So Musio *can't* guarantee non-generation once someone's own agent is writing MIDI: the guarantee holds only for its instruments, not its notes. George Martin's guard sits in the core, so the guarantee covers what actually gets written into your project.
5. **No record vs a credits sheet.** Musio makes an ethical promise about how it was built. George Martin adds **a per-track record** you can show to someone else.

## Things to borrow or think about

- **His ethics framing is a model for ours.** He answers "how was it built, and who got paid?" directly. Our honest version: *no music model trained on scraped music; the language model plans edits and doesn't make sound; the sound is your playing and Ableton's own devices.* We should check that's accurate (Claude is a general model, and it's fair to be upfront that it's trained on broad web data) and say it plainly on the site.
- **"Setting up experiments" fits.** "Double this melody with another instrument" or "try a different voicing underneath" *changes notes*. That's a grey zone. Doubling the human's melody on another instrument copies existing material, and the engineer rule probably allows it (Arranging). A new voicing underneath writes a harmony part, which falls into **generative**. That's a good card to sort in interviews.
- **Session chores belong in Engineering:** naming, colouring and grouping tracks, routing, gain staging, preparing a session for a mix engineer. These are low-risk, clearly not authorship, and an easy first win. Add them to the feature groups.
- **Use his four tests as product principles.** They make a ready-made checklist for every feature: "Does it deepen the craft, or skip past it?"
- **"Trying ideas that might fail, because trying became cheap"** supports making ghosts cheap and fast, with tier-0 and tier-1 latency.

## Questions it raises for us

1. Musio says "choose how much help you want". Is our three-group toggle model the right granularity, or do users think in terms of *tasks* ("help me mix, leave my notes alone")?
2. Would George Martin users want an **MCP door** like Musio's (bring your own Claude), even if it has to go through the proposal flow?
3. Should we publicly align with Musio's framing ("the age of the agentic composer") or set ourselves apart from it ("the engineer, not the composer")? The second seems truer to the product: **George Martin is the agentic *producer*, and you're still the composer.**
