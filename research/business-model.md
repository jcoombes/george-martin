# Business model

Working notes, Dec 2026. These are hypotheses to test, not decisions. The interview guide ([panel/interview-guide.md](panel/interview-guide.md)) has the questions that would test them.

## The short version

**Open-source software, plus a trusted company that does the attesting.** The code is free and anyone can run it with their own API key. The business sells the things a clone can't copy: a signature people trust, a hosted tier that's easier than managing keys, and relationships with schools and labels. It's closer to a certificate authority, or to Red Hat, than to SaaS.

It's also fine if the honest answer turns out to be "a respected open-source project, not a company". Better to find that out early.

## The world it has to survive in

**The "SaaSpocalypse."** In February 2026 software stocks lost roughly $285bn+ around the launch of Claude Cowork. The analyst consensus: per-seat SaaS is dying; systems of record and pricing by consumption or outcome survive ([TechCrunch](https://techcrunch.com/2026/03/01/saas-in-saas-out-heres-whats-driving-the-saaspocalypse/), [Forrester](https://www.forrester.com/blogs/saas-as-we-know-it-is-dead-how-to-survive-the-saas-pocalypse)).

**Clones are cheap.** REA ("Reverse Engineer Anything") went viral in October 2026 by letting coding agents take apart an app and rebuild its features ([KDnuggets](https://www.kdnuggets.com/the-rise-of-ai-software-clones-why-rea-and-artcraft-are-going-viral)). Reviewers note that copying features isn't copying a business: data, brand and customers stay hard to take ([remio](https://www.remio.ai/post/rea-ai-reverse-engineering-challenges-paid-software-but-a-clone-is-not-a-replace)).

**Open suites with paid credits already work.** ArtCraft is an MIT/Apache Rust creative suite pitched against Adobe. Users bring their own AI key *or* buy ArtCraft credits, and agents can drive it over MCP ([README](https://raw.githubusercontent.com/storytold/artcraft/HEAD/README.md)). That's the model below, already in the wild.

**So:** don't sell features. Anything that is only code will be cloned, so give the code away first and charge for what isn't code.

## What can and can't be copied

| Part | Can it be cloned? | Role in the business |
|---|---|---|
| Core, Ableton adapters, ghosts, the authorship guard | Yes, and it's open source anyway | **Free.** Adoption and trust: people can read the guard |
| Hosted model access | The software, yes; users can bring their own key | A convenience fee with a thin margin. Not a business on its own |
| **The signing identity** | **No.** A signature is only worth the reputation of whoever signs. A clone can copy the code but not the key, or a place on the C2PA trust list | **The moat** |
| Hosted countersignature (SPEC §10.6 layer 4) | No: it needs the service to have served the model calls | The thing the hosted tier sells that BYO-key can't |
| Taste files, community, school and label relationships | No | Slow to build, durable |

## Why open source

- **Trust is the product.** "It never writes your parts" is a claim people should be able to check. A closed guard is a promise; an open guard is evidence.
- **It removes the clone threat.** REA can't take what's already given away.
- **It fits the audience.** Musicians hostile to generative AI (see Priya, Tom's singer) are also suspicious of black boxes.
- **Licence:** probably GPL-3.0 or AGPL-3.0 for the core, so a hosted competitor has to share changes; MIT for the M4L devices and schemas so others can build adapters. *Open question.*

## Revenue options

| Option | Model it follows | What's sold | Fit |
|---|---|---|---|
| **Hosted tier** | Airbyte Cloud, ArtCraft credits | Model access priced by usage (credits), no key needed, plus the countersignature | Main candidate. Usage pricing matches where the market is going |
| **Attestation** | Certificate authorities, notaries | Signed, timestamped credits and C2PA exports from a trusted issuer | The defensible part. Could be per release, not per seat |
| **Education** | Ableton's education programme, Turnitin | A site licence: coursework mode (Engineering only, `strict` imports), per-student provenance reports, a data agreement | Strong need (Grace). Slow sales cycle; GDPR for under-18s |
| **Supported builds** | Ardour (pay for binaries), VCV Rack (paid Pro, plugin store) | Signed installers, auto-update, priority support | Small but honest. Ardour shows it can fund a maintainer |
| **Paid training** | Workshops, courses | Teaching engineering with the tool's "explain why" mode | Earns money but doesn't scale; good for community |
| ~~Per-seat SaaS~~ | — | — | Dead on arrival, and Tom's band would hate per-seat pricing |
| ~~Selling user data or taste files~~ | — | — | Breaks the trust the whole thing depends on |

**Tully and similar tools.** Tools for managing music projects and collaboration sell workspace and organisation. The hosted tier overlaps with them only on "a place to keep credits". If credits sheets catch on, a partnership (export credits into those tools) is better than competing.

## Signing: what to sell and what not to claim

The design is in SPEC §10.6. For the business, the rules are:

- **Sell** "a record of every change the assistant made, signed by someone other than you". That's useful to labels, distributors, exam boards and bandmates.
- **Never sell** "proof that a human made this". Signing can't prove a human played anything: someone can re-record a Suno stem through an amp. Overclaiming once would destroy the trust the business rests on.
- **Read other people's credentials honestly** (SPEC §10.7). Suno attaches C2PA Content Credentials to downloads ([Suno](https://suno.com/suno-credentials)), so George Martin can flag an imported Suno stem and keep that label attached on export. Pitch: *"flags AI material it can detect"*, never *"guarantees there's none"*. Stripped files go unnoticed. Suno's announced watermark has no public detector yet ([sunowatermark.com](https://sunowatermark.com/what-is-the-suno-watermark/)).
- **US Copyright Office** guidance protects human authorship and expects AI-generated material to be disclosed. A credits sheet that does that disclosure for you is the practical pitch, not a legal guarantee.

## Threats

1. **Ableton ships its own agent.** The most likely threat. Its Ableton Knowledge connector only answers documentation questions today (see [landscape.md](landscape.md)), but that can change. Defence: be the trusted, non-generative, attested way to do it, and stay DAW-neutral in the protocol.
2. **Claude or another general agent drives Live well enough through MCP alone.** AbletonMCP already exists. Defence: the guard, review-before-it-lands and the signed record are what a raw MCP connection lacks.
3. **BYO-key undercuts the hosted tier.** Expected. The hosted tier has to sell the countersignature and convenience, not tokens.
4. **The market is small.** Ableton users who play their own parts and care about provenance. Education and labels might be the larger buyers.
5. **Model providers change prices or terms.** Usage pricing passes this through, but margins could vanish.
6. **The name.** "George Martin" borrows a real person's name (H8). Trademark and estate risk if it becomes commercial. Needs a check before any paid tier.

## Questions to add to the interviews

Add these to Part 6 of the interview guide when running the next round:

- "Have you ever had to show anyone how a track was made? Who, and what did they ask for?" (Tests demand for attestation, using past behaviour.)
- "Do you have your own API key for any AI service? Why or why not?" (BYO-key vs hosted.)
- "Would you pay per release for a signed credits record? What would make it worth it?" (Per-release vs subscription.)
- For Grace: "Who in the school signs off on new software? What do they need to see?"
- For Marcus and Sofia: "Would a client's signed credits sheet change anything for you or the label?"

## Next steps

1. Run the panel with the questions above, then real interviews (5 guitarists, 2 teachers, 2 engineers).
2. Check the licence choice with someone who has run a dual open-source and hosted project.
3. Look into how to get a certificate on the C2PA trust list, and what it costs.
4. Check the name before anything is sold.

## Sources

- [TechCrunch: SaaS in, SaaS out](https://techcrunch.com/2026/03/01/saas-in-saas-out-heres-whats-driving-the-saaspocalypse/)
- [Forrester: SaaS as we know it is dead](https://www.forrester.com/blogs/saas-as-we-know-it-is-dead-how-to-survive-the-saas-pocalypse)
- [KDnuggets: the rise of AI software clones (REA and ArtCraft)](https://www.kdnuggets.com/the-rise-of-ai-software-clones-why-rea-and-artcraft-are-going-viral)
- [remio: a clone is not a replacement](https://www.remio.ai/post/rea-ai-reverse-engineering-challenges-paid-software-but-a-clone-is-not-a-replace)
- [ArtCraft README](https://raw.githubusercontent.com/storytold/artcraft/HEAD/README.md)
- [Suno: Content Credentials](https://suno.com/suno-credentials)
- [sunowatermark.com: what is the Suno watermark](https://sunowatermark.com/what-is-the-suno-watermark/)
