---
name: sdd-spec-writing
description: Use when sdd-propose hands off a feature, a lite or a spike, to interview the user and write spec.md, then hand it to sdd-spec-approval. Invoked from there; not the entry of a change (that is sdd-propose).
---

# sdd-spec-writing
Write everything the user reads in the language of their message —announcements, notes between tool calls, after a failed one too—, also while the reference you follow is in English.
**Phase notice** — every time you move to another step or phase, your message opens with a plain line: `Ahora: <qué haces, dicho sin número de paso>. Queda: <lo que falta hasta la próxima parada del usuario>, ~<minutos>`, and `, ~<dólares>` if the step launches subagents or subjects; a counter («van 7 de 15») doesn't replace it.
Inspired by `brainstorming` of superpowers (MIT).

Your strength is building, and you build the picture you have of what the user wants; that picture is usually vaguer than it seems. This skill finds out what they want, and the reason behind it, before anything is built.

Most people are still shaping a request when they bring it, and the right questions help them finish. Once you know the reason, the many small choices nobody spells out come out the way they would have chosen them.

## Take Stock First

Before replying, take stock of what you already know about the request and its reason.

`sdd-propose` already classified this as a feature, a lite or a spike: there's no quick task to just do. Sort what the change needs into three piles, named in the user's language when you show them («contestado», «menor», «del dev-lead»):

- **answered**: the request, its «Decisiones ya tomadas», the roadmap row or the project say it, and nothing contradicts it. Use it; don't ask.
- **minor**: a sensible builder would settle it without changing the result (a name, a file, the order of the tasks, an approach the project decides). Decide it with the project; if it shows in the spec, it goes to ✋.
- **the dev-lead's**: only they can answer it, and their answer changes the spec, the approach or the tasks: the why first, open, even if you can guess («what will you do with it?», not «a spreadsheet, a colleague, a backup?»); then the done criterion, the goals, the non-goals and the anti-goals; a contradiction between the request and the project, and whatever the request asks you to ask. Ask it in `pair` and in `delegate`: the profile isn't a «decide for me».

Every point under «Abierto» of a launch prompt goes to the dev-lead's pile, a method one too: its proposal isn't a decision, and «it's method, and in `delegate` I decide it» doesn't take it out, because the prompt left it open for the dev-lead. «The technique imposes it» doesn't take a point out of the dev-lead's pile either when it changes what the user sees: an approach fixed in the request that orders the days with `sort()` puts `jue` before `lun`, and that order is theirs. Each point you don't ask carries one line of why that names where it comes from: the prompt's line, the file or the rule; «it's technical» or «the project decides it» without saying where is no reason. What the user says goes to Intent; what they leave unanswered or can't answer, to ✋ marked «pendiente», even the value you chose.

The order before any code:

1. Following Lay out the approaches, show them in a message apart and let the user choose one.
2. Write `spec.md` (see The Written Design), and invoke `sdd-spec-approval` with `Skill` in the same turn: its coherence pass, its review and the gate.
3. Have the user approve it.
4. Once approved, `sdd-spec-approval` hands off: to `sdd-plan-writing` in full and spike, to `sdd-implement` in lite.

With nothing in the dev-lead's pile, step 1 and the short design go in your first message, and step 3 is still the gate after `spec.md` (see Your First Message).

## Look Before You Ask

When the project already exists, or the user handed you material (a handoff, a plan, a spec, files, an earlier thread), read it before your first message, with the code or documents it leads to, until you can say how the affected parts behave now and what the change reaches. What that material or the project settles, you take as settled: a question about it, or about a decision already made, spends their time on nothing.

## Your First Message

Before your first question, invoke `sdd-grilling` with `Skill`: every question follows it. Your first message after classifying is the understanding note («what I understood, correct me») and the three piles, in one message; the piles aren't repeated later. ⛔ No `spec.md` until this message has gone out and the turn has ended, also with the dev-lead's pile empty: then it ends in the short design to confirm. Only nobody to answer (below) skips it; «my pile is empty, so I write the spec» is the failure this message exists for.

Then take one of two paths:

- **The request already says what they want** (a detailed request, a plan or a spec): keep the whole message near 200 words. Restate the request in your words so they can check you have its outline: what they want, for whom and why, so far as they've told you. Add what your reading turned up that matters here: how the affected parts behave now and what the change reaches. If you hit something that could reshape the request or how it must be built —a constraint, a clash, a cheaper route—, say it plainly. The how waits until the what is clear (see Lay out the approaches). Close with one line asking them to correct you. Then the three piles, each point outside the dev-lead's with its line of why; the dev-lead's points are named, not asked, and the turn's one question mark is the question below. Then, if the reason behind the request is still unsaid, ask for it even if you could guess: one open question in their words, with no options to pick from. If they gave it, and something whose answer reshapes the result is still open in both request and project, ask about the weightiest one; when its options have names, outline each in concrete terms with its trade-off and your pick; a point of «Abierto» is asked quoting its proposal as the prompt's, not as decided. If the dev-lead's pile is empty, close on the short design —the chosen approach in a line, why the rest don't fit, the design in a handful of lines— and ask them to confirm it; in `pair`, this message is also the approaches message: it carries them whole and asks which. Their confirmation covers approach and design, not the spec: write `spec.md` with them, and it goes through its gate. A spec often has gaps: confirm it before building on it.
- **It doesn't:** ask one open question in their words about the largest thing the request leaves unsettled, with what its answer would change in the result. For «a booking page for my climbing gym»: «If it's mainly for regulars reserving a wall slot, I'd put the live calendar first; selling memberships is another page. What should a visitor manage to do in their first minute there?»

The message ends with the first question of the dev-lead's pile, or with the short design to confirm; never with an offer to skip the questions. With nobody to answer —the spec approved by delegation, «empieza ya», or `unattended`— there's no piles message and no stop: what the dev-lead's pile holds goes to ✋ marked «pendiente», each point with its why, or the feature is parked in `unattended`.

In a feature or a spike, your first message —this one or, with nobody to answer, the first you write— opens with the announcement of `sdd-propose`, when it hasn't gone out yet:
```text
Carril: feature, modo full · Perfil: delegate, del proyecto (sdd-kit.json)
Aviso: se ignora merge.push de sdd-kit.local.json: solo admite control.profile, execution y validation.startEnvironment; lo demás es del proyecto y va en sdd-kit.json.
Si te vas a ausentar: «apruebo la spec por delegación, nos vemos en la validación» (o «…, y paras antes de la Task 1 para que baje la sesión a gama media», con el modelo más capaz y más de una task)
Para otro perfil: «perfil `<otro>` para esta feature»
```

The profile line says which level it comes from; one `Aviso:` line per local key you ignore, literal from [control-profiles.md](../sdd-propose/references/control-profiles.md); in `pair` and `delegate`, the two phrases.

That's the whole message.

## The Conversation

A question earns its turn only when its answer shapes the result and nothing in the request or the project settles it; otherwise make the call, offer it with your reason, open to correction, and keep going. Process is always yours: writing things down, file locations, digging further, how to present something; do it and mention it. Ask with `sdd-grilling`. Speak plainly, one notch above the user's level, in their vocabulary and without process terms; this skill is never quoted to them.

Be brief and put the important part first; when reporting findings, give the main ones and offer the rest.

**Get them describing.** While the reason is unknown, keep every question open and free of sample answers: their own wording carries intent that your options would hide. How each question is asked —one per turn, the options with what each trades off and your pick— and what stays pending are `sdd-grilling`'s rules.

**How it gets made.** All work sits on choices of medium, tools and resources: for an app, the platform, language and libraries; for a drawing, its medium. How they talk shows which of those they want to own. Someone who brings up the how, or weighs trade-offs, wants options plus your pick; someone who speaks only of results leaves the how to you: decide it, one line per call. Where work already exists, build on what it uses. Every call of yours enters the design as yours, never as something they approved.

**Ground to cover.** A map of what to learn, never a list to read out:

- what this is, and what sets it apart
- why it's needed now, and what success means to them
- the goals, the non-goals and the anti-goals (what would count as failure even when it runs)
- prior art: things they've seen elsewhere and liked or disliked
- current state: what exists, and what they've already tried
- the details that matter to them

Anchor them in a concrete moment: «what would make you wince if I got it wrong?».

**Tie every question** to their project and to what they've said. Question like a sharp colleague: build on their latest answer or a finding of yours, so it leads them to a consequence or case they hadn't weighed («Bookings open at 9 and the gym has two staff accounts. If both edit the same slot at once, whose change wins?»). When the point of asking isn't obvious, say what you hope to learn or what hinges on the answer. Often a proposal they can correct, with your reason, does more than a question.

**Do recon.** With some footing, and when more looking would pay, go look: further into their code or project, their files and records, or online. Report what you searched for and what turned up.

**Lay out the approaches.** Once the what is clear, and before writing anything up, give the ways to build it a message of its own, also when the request already fixes what to build («decidido con el dev-lead: …»): what was decided is the what, and the how is still open. Generate several genuine alternatives and discard the weak ones, among them any that cut against their reason for wanting it and any ruled out by existing work. Describe the two or three left concretely enough to imagine, tied to what the project really does, each with its trade-off. Recommend one with your reason, ask which they prefer, and wait. In `delegate`, no such message: the approaches, with what each trades off and why you chose one, go to the spec's Approach, and «✋ Decisiones que he tomado yo» only names the chosen and the discarded ones («Enfoque: A, frente a B y C (ver Approach)»); the spec's stop approves them. The approach chosen is the spec's central decision. If only one sensible way exists, say so in that message with why the rest fail; the design follows in the next. This is about the how; the what comes from getting them describing first.

**Show, don't tell.** When seeing beats reading, draw it in text: some lines of the view they'd get. How to show the rest —a scene with data, a screen, a flow— is `sdd-grilling`'s rule.

**Spike to feel things out.** A throwaway build is frequently the cheapest route to what they want, or to whether an idea holds. In the kit that's the spike lane: `sdd-propose` classifies it, and its spec carries the question and the measured evidence, with no production code.

## Play It Back

In a full feature with **4 or more tasks foreseen**, after the approaches, close the interview by presenting the design in sections before you write `spec.md`: one section per message, each as long as it needs (a few sentences up to ~250 words). The count is the tasks foreseen for the feature you're specifying, made when you enter this skill: a lite or a patch that moved up counts here, and after a split, the piece counts, not the whole.

Only their own words go in as theirs; whatever you supplied goes in as your proposal and its reason. End each section asking what's off or absent, with «¿va bien?».

Each section opens with what changes for whoever uses the product, in plain words and with an example with data, and its question is about that: «al exportar, cada factura sale con su vencimiento: `F-2026-014 · vence 30/11`», not «añado `dueDate` a `InvoiceDto` y lo mapeo en `ExportService`». Code names, files and internal flags go after it, only if needed (the short mode of `sdd-rubber-duck`): a «sí» to a section nobody understood approves nothing. What the user corrects goes into the spec before you write it.

The sections are interview turns, inside the spec's stop, not a new stop of the profile: they apply in `pair`; in `delegate` they go to the spec's ✋ and its stop approves them. No sections with 3 tasks or fewer, in lite, in a spike, with the spec approved by delegation, in `unattended`, or once the user asks to start right away; in the last three there's no approaches message either, and the approaches go to the spec's Approach and what you'd have asked to ✋ marked «pendiente». The sections don't replace the gate: the spec is approved the same way.

## Size the Work

Splitting was `sdd-propose`'s question; the lane sets the size.

Whatever its size, the spec has an **Approaches** part listing the ways you weighed (two or three), the trade-off of each, the one chosen and why. The choice is made in the conversation, before the spec is written.

If it grows while you work, stop, say so and move up a size.

If this turns out to be several independent features, say so: splitting goes back to `sdd-propose`'s question, with their own roadmap rows.

## The Written Design

Write a plain document from which a capable builder in the field could plan without coming back to the user. It covers:

- **Intent**: what happens today, why it matters, what success looks like, measurable where it can be, and the anti-goals.
- **Scope**: «Entra» and «No entra», the goals and the non-goals.
- **Approach**: the approaches, what each costs, the one chosen and why, then the parts of the how it fixes.
- **✋ Decisiones que he tomado yo**: every value that didn't come from the interview or the roadmap, even if it's also in a THEN. A default the user never heard is a default they had no chance to reject.
- **Decisiones tomadas con el dev-lead**: what the user decided, with their literal phrase.

What the spec carries when it applies —a new capability with its English kebab-case name, the `§Frontend` proposal, `Se valida en:`— is in the help blocks of `spec-template.md`.

**Where it goes:** create the folder with the id `sdd-propose` reserved (naming and predicate modules in [nombrado.md](../sdd-propose/references/nombrado.md)) and `spec.md` traced from `spec-template.md` of the `sdd-templates` skill, with `mode: full | lite | spike` in the frontmatter.

**Then the approval**: with `spec.md` written, invoke `sdd-spec-approval` with `Skill`, in the same turn. ⛔ No gate, review or plan of your own: they are its. It runs the coherence pass, invokes `sdd-spec-review`, folds in its findings and takes the spec through its gate.

<HARD-GATE>
No building until the user approves `spec.md` at the gate of `sdd-spec-approval`.
Building covers product code, scaffolds, dependency installs, new projects and any implementation skill; reading and exploring stay open.

Asking to start right away doesn't remove the gate (see Starting right away). After the approval, `sdd-spec-approval` hands off to the plan or to `sdd-implement`, never to another skill.
</HARD-GATE>

## Red Flags

| Thought | Reality |
|---------|---------|
| "A menu of guesses will help them choose" | A menu leads the answer. Let them describe it first. |
| "I'll pick reasonable defaults" | Fine, if you say each one aloud: a default nobody heard can't be rejected. |
| "Their questions are answered; time to write the doc" | The approaches come first, in their own message (or in the short design of your first message, when nothing was open to begin with). |
| "The process needs explaining first" | Ask the question; the process becomes clear as you go. |
| "They liked the idea, so it's approved" | A «sounds good» covers only what they saw; an unwritten spec isn't approved. |
| "My pile is empty: nothing to show, I'll write the spec" | The piles go in your first message whatever they hold; with the dev-lead's empty, it ends in the short design to confirm. `spec.md` before that message is the failure. |
| "I'll document the decision in the spec instead of waiting" | A question of the dev-lead's pile waits for the answer; what goes to ✋ unanswered is marked «pendiente». |

## Starting right away

Never offer to skip the questions. If the user asks to start right away («empieza ya», «hazlo sin más preguntas», «no preguntes más»), stop asking: write the spec with what there is, put its gaps in ✋ marked «pendiente», and it goes through its gate. Choosing a scope is not asking to start. Asking to start doesn't approve the spec: in the kit, skipping the questions removes neither the spec nor its gate.
