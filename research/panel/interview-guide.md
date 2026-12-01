# Interview guide

A 35–45 minute semi-structured interview. It follows the **Mom Test** approach: ask about **past behaviour and specifics**, not opinions about the future. "Tell me about the last time…" beats "Would you use…?". Show the concept only in Part 4, after you've heard their real workflow.

## Hypotheses we're testing

| # | Hypothesis | What would disprove it |
|---|---|---|
| H1 | Musicians who play their own parts see "won't write your parts" as a **feature** they want, not a limitation | They ask for generation, or say "I'd use Suno/Logic for that anyway" |
| H2 | The biggest pain for guitarist-songwriters is **sound and mix** (muddy, thin), not composition | The pains they describe are about arranging or writing |
| H3 | **Editing chores** (comping, tightening, session prep) are valuable enough to pay for | They don't do these chores, or don't mind them |
| H4 | Proposals you **review before they land** (ghost + A/B) are preferred over "act, then undo" | They find reviewing slower or more annoying than undo |
| H5 | A **credits sheet** answers a real worry about being labelled AI music | Nobody has been asked, or worried, about AI labelling |
| H6 | Typing or speaking requests is acceptable inside Live | "I don't want to talk to my DAW" comes up more than once |
| H7 | Users understand **feature groups** (Engineering / Arranging / Producing) | They sort the cards differently, or don't care |
| H8 | The name "George Martin" helps | It confuses people or offends them (borrowing a legend). Note the irony: the real George Martin *did* write parts (the "Eleanor Rigby" strings) |
| H9 | Users want to **learn** the engineering moves, not just get the result | They skip explanations and never use "show me" |
| H10 | Users want an assistant that **pushes back** ("re-record this") | They find disagreement annoying, or turn critiques off |
| H11 | A signed credits sheet still **means something** to listeners as trust in recordings falls | Listeners say they'd only believe a live performance |

H9–H11 come from Adam Neely's critique of Suno (deskilling, the flattering co-creator, the breakdown of trust in recordings). See [../suno-bad-future.md](../suno-bad-future.md).

## Before the interview
- Start a fresh chat for each persona and paste the persona prompt. Don't let one persona's interview leak into the next.
- Record or save the transcript to `transcripts/YYYY-MM-DD-<persona>.md`.
- Don't pitch. Your job is to listen.

## Part 1: Warm-up (3 min)
1. Tell me about yourself and how music fits into your week.
2. What are you working on at the moment?

## Part 2: Their last session (11 min)
3. Walk me through the last time you sat down to work on a track, from opening the laptop to closing it.
4. Where did the time go? What took longer than it should have?
5. What was the moment you felt most stuck? What did you do about it?
6. When did you last finish something? What got it over the line?
7. Have you ever paid someone (a mixer, a teacher, a producer) to help? What did you pay, and how did it go?
8. When did someone last tell you a take wasn't good enough? How did that go? *(H10)*

## Part 3: Tools and AI, from experience (10 min)
9. What tools or plugins have you added in the last year? Why those?
10. Have you used any AI tool for music? What happened? (Ask for specifics: which tool, and for what.)
11. Has anyone ever asked you whether your music is AI, or questioned that you made it? Tell me about that.
12. Where would you draw the line between "a tool helped me" and "a computer made it"? Can you give me an example from either side?
13. Has a tool ever made you worse at something you used to do yourself? *(H9)*
14. When you post your music-making online, what do you cut out, and why? *(H11)*

## Part 4: Concept reaction (12 min)
Read this out loud, without adding any selling:

> "George Martin is an assistant inside Ableton that acts like a recording engineer. You ask in plain words ('it's muddy', 'tighten this take', 'crunchier amp') and it puts a suggested version next to yours. You flip between the two, keep the bits you like, and throw away the rest. It never writes new parts. It only works on what you played. Every change it makes is logged, so you can show exactly what was yours."

15. What's your first reaction? *(Wait. Don't fill the silence.)*
16. Think about your last session. Where, if anywhere, would you have used it?
17. What would make you not trust it?
18. "It never writes new parts": how do you feel about that limit?
19. If you could see a credits sheet for each track ("Performance: you. Engineering: assisted, 12 changes"), who, if anyone, would you show it to?
20. When it suggests a fix, would you rather it made the change, or showed you how to make it yourself? Why? *(H9)*
21. If it thought a take couldn't be fixed and you should re-record, would you want it to say so? *(H10)*
22. If someone showed you a credits sheet for a track you liked, would it change what you believe about how it was made? *(H11)*

## Part 5: Card sort (5 min)
Read out these tasks one at a time. For each, ask: **"Would you want the assistant to do this, or should it be off-limits? Why?"**

1. Make my guitar tone crunchier
2. Fix the mud in my mix
3. Tighten my rhythm guitar take to the grid
4. Comp the best bits from my three takes
5. Tune a flat note in my vocal
6. Name, colour and group my tracks
7. Punch me in at verse 2
8. Double my melody on another instrument
9. Try a different chord voicing under my melody
10. Write a bassline for this
11. Turn my 8-bar loop into a full song structure
12. Tell me why my mix sounds thin next to this reference

Then ask: **"How would you group these?"** Note their own labels and compare them with Engineering / Arranging / Producing (H7).

## Part 6: Money and wrap-up (4 min)
23. What do you currently spend on music software or services each month or year?
24. If this did what you'd want, what would it be worth? Compare it to what they already pay for.
25. What's the one thing it would have to do brilliantly for you to keep using it?
26. What did I not ask that I should have?
27. *(H8)* By the way, the working name is "George Martin". What does that make you think of?

## After each interview
Write five bullets at the top of the transcript:
- **Strongest pain**, in their words
- **Hypotheses moved:** H#, up or down, and why
- **Card sort:** what they'd allow, what they'd ban, and their group labels
- **Surprise:** something you didn't expect
- **Quote** worth keeping

## A warning about synthetic users
Synthetic personas are **made-up priors, not evidence**. They tend to be articulate, consistent and quietly agreeable, and they'll invent plausible details. Use them to:
- find weak spots in the concept and the wording
- sharpen this guide before real interviews
- rehearse your own interviewing (avoid leading questions)

Don't use them to estimate demand, pricing or how many people want it. Treat every finding as a question to put to **real** guitarists, producers, engineers and teachers.
