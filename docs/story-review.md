# Dvor — first outside story review

## Ten worst problems, in priority order

1. **Refusing Dad's money (69) still buys his twelve debts by six the next morning (70). The most important moral/economic pivot ignores the player.** (A7.5)
2. **Kirill's betrayal (80) can quote a line the player never said. Concrete reproduction path below.** (A8.5)
3. **The final ownership transfer (94) assumes a half share and the disappearance of other shareholders; the player never sees the transaction that creates the empire.** (A10.2)
4. **The fund vote and accepted contract deletions (81–82) have no effective refusal or visible contract consequences.** (A9.1)
5. **The alibi puzzle (67) insists a morning rail ticket proves where Misha was the previous evening. The copier clue also lacks an operator.** (A7.4)
6. **The founders' equal shares become Lera's three per cent (85), with no visible mechanism. The central broken promise needs an actual event.** (A9.3)
7. **The previous night's choice of who to pay (63) is forgotten or left unexplained when the same staff demand dollars (64).** (A7.2)
8. **The rescue at the garage (40) has an unprepared crowd; the private signal route in 6 makes this particularly conspicuous.** (A4.2)
9. **Give Gleb the old ruble back (78), then the payment ending (100) assumes Sasha still has it.** (A10.3)
10. **The game says 2000 in the opening, then Gleb explicitly recalls that same schoolbag encounter as 1999 (78).** (A8.3)

**Review basis:** `dev` at [`1d3b4145b4cd`](https://github.com/Free-Scrum-Help/Dvor/commit/1d3b4145b4cdd520d79b12a9968ef210a2f2cb41). Treat the following as a reader's source walkthrough, not a completed live playtest. I read the dialogue in story order, followed the individual scripted alternatives and the cross-chapter conditions relevant to the findings, read the player-facing journal and side-story dialogue/availability. I do not treat explanatory comments, hidden character names, or unshown variables as things the player knows. Where the intended cause is not certain I say so; the proposed line is conditional on the author confirming it. A **keep recordings** recommendation is a fix to a visible choice, scene or journal, not a line to re-record. The quoted lines below come from `src/lines.js` exactly; relevant chapter scripts establish when they appear.

## Act-by-act findings

### Act 1 — The arch (1–10)

The conflict works at the scale of a ten-year-old: getting Mum her keys, the pitch and Anya's notebook. I would keep the opening exchange: `x5`/`x6` already answer who, not why.

#### A1.1 — Chapter 4

- [`c4_7`](https://github.com/Free-Scrum-Help/Dvor/blob/1d3b4145b4cdd520d79b12a9968ef210a2f2cb41/src/lines.js#L82) (Kirill): “Forty-one.”
- [`c4_8`](https://github.com/Free-Scrum-Help/Dvor/blob/1d3b4145b4cdd520d79b12a9968ef210a2f2cb41/src/lines.js#L83) (A man): “Exact change. Good lad.”

**What's wrong:** Follow Kirill, then choose “Leave it where he’ll find it”. I see the dropped coin remain on the ground behind him, then he pays the full forty-one at the garage. There is no intervening retrieval. Keeping it correctly produces a one-ruble shortage, which makes the other route especially conspicuous.

**Suggested fix:** Keep both recordings. On the leave route, show Kirill notice and pick up the coin before the garage exchange. Otherwise leaving rather than taking it cannot explain the difference.

#### A1.2 — 6–7

- [`c6_9`](https://github.com/Free-Scrum-Help/Dvor/blob/1d3b4145b4cdd520d79b12a9968ef210a2f2cb41/src/lines.js#L121) (Anya): “Then one of us had better always be in.”
- [`c7_1`](https://github.com/Free-Scrum-Help/Dvor/blob/1d3b4145b4cdd520d79b12a9968ef210a2f2cb41/src/lines.js#L131) (Viktor): “It’s only me, lad. It’s Viktor. Have you got a minute?”

**What's wrong:** Choose “Just the three of us”. We practise with Misha rather than teach Viktor or the rest of the stairs. That night Viktor uses the precise three-knock signal anyway; he has not been let into it. The journal expressly says only the three of us know.

**Suggested fix:** `c7_1`: “It’s Viktor, lad. Misha told me to knock three times.” Works on both routes, explaining how the secret travelled without an extra voiced branch.

#### A1.3 — Chapter 8

- [`c8_10`](https://github.com/Free-Scrum-Help/Dvor/blob/1d3b4145b4cdd520d79b12a9968ef210a2f2cb41/src/lines.js#L153) (Sasha): “Here. That’s two.”
- [`c8_14`](https://github.com/Free-Scrum-Help/Dvor/blob/1d3b4145b4cdd520d79b12a9968ef210a2f2cb41/src/lines.js#L157) (Sasha): “You took forty-one off us. Use one of those.”

**What's wrong:** After spending down to fewer than two rubles, the choice is “Give him what you’ve got”, but Sasha says he gave two. On the refusal route, “Use one of those” refers to the forty-one already handed to Gleb in chapter 4; Kirill cannot use money he has already handed over.

**Suggested fix:** `c8_10`: “Here. It’s what I’ve got.” (If the intended gift is always two, require two and leave that recording.) `c8_14`: “You’ve taken enough off us. I’m not paying twice.” Kirill’s existing reply still works. Make the journal reflect the actual amount.

#### A1.4 — Chapter 10

- [`c10_8`](https://github.com/Free-Scrum-Help/Dvor/blob/1d3b4145b4cdd520d79b12a9968ef210a2f2cb41/src/lines.js#L187) (Sasha): “I don’t want it.”
- [`c10_9`](https://github.com/Free-Scrum-Help/Dvor/blob/1d3b4145b4cdd520d79b12a9968ef210a2f2cb41/src/lines.js#L188) (Mytnik): “Nobody ever does. Keep it anyway.”
- [`c10_17`](https://github.com/Free-Scrum-Help/Dvor/blob/1d3b4145b4cdd520d79b12a9968ef210a2f2cb41/src/lines.js#L196) (Sasha): “A man gave me this. He said to tell you Gleb’s home.”

**What's wrong:** The action labelled “Don’t take it” always ends with the coin in Sasha’s hand at Mum’s door. Gleb deliberately overriding a child's objection is effective; presenting it as an actual refusal misleads the player. The existing journal treats both alternatives as accepting it.

**Suggested fix:** No re-recording: relabel the response “Tell him you don’t want it.” Make the handover visible despite the objection. If a genuine refusal is intended instead, chapter 40 and the coin chain need a distinct route.

### Act 2 — Away games (11–20)

The match result in 20, admission versus exclusion in 17–18, and honesty about the betting in 16 have consequences; keep those. The food scene at half time and Pasha's slip about the jar work without further explanation.

#### A2.1 — Chapter 18

- [`c18_5`](https://github.com/Free-Scrum-Help/Dvor/blob/1d3b4145b4cdd520d79b12a9968ef210a2f2cb41/src/lines.js#L307) (Sasha): “Blue thread, with a bit of white in it.”
- [`c18_6`](https://github.com/Free-Scrum-Help/Dvor/blob/1d3b4145b4cdd520d79b12a9968ef210a2f2cb41/src/lines.js#L308) (Sasha): “There’s a letter scratched on the handle. It’s a K.”
- [`c18_8`](https://github.com/Free-Scrum-Help/Dvor/blob/1d3b4145b4cdd520d79b12a9968ef210a2f2cb41/src/lines.js#L310) (Kirill): “It’s mine. I lost it months ago, and I found it here this morning.”
- [`c18_14`](https://github.com/Free-Scrum-Help/Dvor/blob/1d3b4145b4cdd520d79b12a9968ef210a2f2cb41/src/lines.js#L316) (Kirill): “That’s exactly what he wanted you to say.”

**What's wrong:** We inspect four pieces of evidence, including blue-and-white thread and a marked knife. Kirill says he lost his knife months ago; if expelled, he implies someone set him up. The later chapters never establish who cut the net, who had the knife, or why the thread matters. The clue interaction promises a solution but supplies only a verdict on whether to trust Kirill.

**Suggested fix:** No new recordings unless desired. Add a later visible clue or witness confirming the culprit and why they planted the knife, or remove the clue that has no payoff. Do not have a later journal claim it was Kirill merely because I excluded him.

### Act 3 — Market day (21–30)

The blue bags establish a larger version of the toll without exposition. The photo of the two young men and the locked tin both pay off later. No need to rewrite Grandma's idiom.

#### A3.1 — Chapter 24

- [`c24_11`](https://github.com/Free-Scrum-Help/Dvor/blob/1d3b4145b4cdd520d79b12a9968ef210a2f2cb41/src/lines.js#L456) (Lera): “It’s more than the whole factory pays in wages. Sorry. I can’t keep a number in.”

**What's wrong:** When I say I don't want to know, Lera still reveals the comparison. “I can’t keep a number in” is an unnatural English construction for keeping a fact to oneself. This is a rare spoken-English fix, not a change to her character.

**Suggested fix:** “It’s more than the whole factory pays in wages. Sorry. I can’t keep numbers to myself.”

#### A3.2 — Chapter 27

- [`c27_14`](https://github.com/Free-Scrum-Help/Dvor/blob/1d3b4145b4cdd520d79b12a9968ef210a2f2cb41/src/lines.js#L504) (Sasha): “I’m going to find her.”
- [`c27_15`](https://github.com/Free-Scrum-Help/Dvor/blob/1d3b4145b4cdd520d79b12a9968ef210a2f2cb41/src/lines.js#L505) (Sasha): “Nobody’s having her place.”

**What's wrong:** Choosing to find the one stallholder who backed us or to keep her place produces neither a search nor an identifiable protected stall. We next earn wages as if nothing happened. Nina reappears in 70 saying she came back in spring; there is no reference to whether Sasha looked for her. The payoff to her support is missing, not her eventual return.

**Suggested fix:** Keep the recordings. Let a brief market notice, optional visit, or later Nina greeting distinguish tried-to-find-her from guarded-her-place; otherwise label the choice as what Sasha says he hopes to do, not an undertaking.

### Act 4 — The workshop (31–40)

Chapter 36 is a particularly good use of the medium: the player re-enters the fire from the boy they accused's side. The coat, tin and burnt hands all connect.

#### A4.2 — Chapter 40

- [`c40_10`](https://github.com/Free-Scrum-Help/Dvor/blob/1d3b4145b4cdd520d79b12a9968ef210a2f2cb41/src/lines.js#L681) (Gleb): “There are three of us in here, and there’s one of you.”
- [`c40_11`](https://github.com/Free-Scrum-Help/Dvor/blob/1d3b4145b4cdd520d79b12a9968ef210a2f2cb41/src/lines.js#L682) (Viktor): “You may want to count again.”

**What's wrong:** Sasha is summoned to a garage alone in 39. In 40 he knocks from inside, and a whole crowd is already waiting outside; nobody has been shown organising it. This is hardest to accept after keeping the signal between three children in 6. The knock is an excellent payoff once I know someone went for help.

**Suggested fix:** `c40_11`: “Anya fetched us. You may want to count again.” Better still, show Anya quietly follow Sasha and go for help before he enters. The latter is a no-recording fix and preserves Viktor's punchline.

### Act 5 — Borrowed ice (41–50)

The skating equipment, photograph, late walk home and father's boot are distinctive beats, rather than copies of the football act. The missed train at 50 is a genuine hinge. The following is the one major clarity problem.

#### A5.1 — Chapter 46

- [`c46_3`](https://github.com/Free-Scrum-Help/Dvor/blob/1d3b4145b4cdd520d79b12a9968ef210a2f2cb41/src/lines.js#L780) (Mum): “Make the soup, will you? It never comes out the way hers did.”
- [`c46_5`](https://github.com/Free-Scrum-Help/Dvor/blob/1d3b4145b4cdd520d79b12a9968ef210a2f2cb41/src/lines.js#L782) (Sasha): “You’ve laid three places.”
- [`c46_6`](https://github.com/Free-Scrum-Help/Dvor/blob/1d3b4145b4cdd520d79b12a9968ef210a2f2cb41/src/lines.js#L783) (Mum): “I know. I’ll stop when I’m ready.”

**What's wrong:** After the time jump, Mum makes soup like Grandma's and lays a third place. The obvious reading is that Grandma has died, but the game never directly confirms the death of a character who dominated ages 13–15; the fire explicitly did not kill her. Mum's grief deserves a clear subject. I should not have to infer whether Grandma died, moved away, or simply stopped visiting.

**Suggested fix:** If death is intended, `c46_3`: “Make the soup, will you? I haven’t got it right since your gran died.” Leave the two lines about the third place alone.

### Act 6 — Left luggage (51–60)

The lost suitcase and return of the man in the dark coat are an excellent mystery. His subtitle at the counter is deliberately anonymous. The eleven-minute question budget in 58 really changes how much I learn, rather than merely changing a trust score.

#### A6.1 — Chapter 51

- [`c47_13`](https://github.com/Free-Scrum-Help/Dvor/blob/1d3b4145b4cdd520d79b12a9968ef210a2f2cb41/src/lines.js#L803) (The scout): “He left. There’s a place for you in Minsk. A bed, a team, and a proper school. You’ve got until June.”
- [`c51_4`](https://github.com/Free-Scrum-Help/Dvor/blob/1d3b4145b4cdd520d79b12a9968ef210a2f2cb41/src/lines.js#L866) (Anya): “You had a place at university, and you want to look after suitcases.”

**What's wrong:** The offer in 47 is a bed, a team and a proper school in Minsk. The next explicit education event is exams and missing a train in 50. At 19 Anya suddenly says Sasha had a university place. It may have happened offscreen, but the player has not been offered one and doesn't know whether it is the train he missed or a second opportunity he rejected.

**Suggested fix:** `c51_4`: “You could’ve gone to Minsk, and you want to look after suitcases.” This calls back to the established offer. If a separate university admission matters, show it instead.

#### A6.2 — 58–59

- [`c58_23`](https://github.com/Free-Scrum-Help/Dvor/blob/1d3b4145b4cdd520d79b12a9968ef210a2f2cb41/src/lines.js#L983) (Dad): “Then leave it on the bench. Somebody’ll know what to do with it.”
- [`c59_10`](https://github.com/Free-Scrum-Help/Dvor/blob/1d3b4145b4cdd520d79b12a9968ef210a2f2cb41/src/lines.js#L994) (Sasha): “Four hundred.”
- [`c59_11`](https://github.com/Free-Scrum-Help/Dvor/blob/1d3b4145b4cdd520d79b12a9968ef210a2f2cb41/src/lines.js#L995) (Mum): “You haven’t got four hundred. Where did you get the money?”

**What's wrong:** Refuse Dad's envelope in 58; he tells Sasha to leave it on the bench, which the journal confirms. In 59 Mum asks how Sasha afforded the sign, and that is the last line. It reads as though he paid for it with the envelope even on the refusal path. The earlier train choice thereby loses its financial meaning, because the money source is never answered.

**Suggested fix:** Keep `c59_11` as the question, but show a small player-visible receipt/ledger answering it: the envelope if accepted, pooled savings/earnings or a stated other source if refused. Only use the latter if the author confirms that is how he afforded it.

### Act 7 — Twelve keys (61–70)

This is the act with the largest concentration of consequential continuity problems. The currency panic and paying in goods are strong situations, but outcomes need to be accounted for.

#### A7.1 — Chapter 63

- [`c63_12`](https://github.com/Free-Scrum-Help/Dvor/blob/1d3b4145b4cdd520d79b12a9968ef210a2f2cb41/src/lines.js#L1087) (Lera): “It’s in dollars. You owed two hundred million rubles at breakfast. Now you owe four.”
- [`c63_15`](https://github.com/Free-Scrum-Help/Dvor/blob/1d3b4145b4cdd520d79b12a9968ef210a2f2cb41/src/lines.js#L1090) (Lera): “There’s enough to pay one of them. The bank, or our people?”

**What's wrong:** The rate doubles from 5,000 to 10,000 against a $40,000 loan. “Now you owe four” is an incomplete spoken number; only the journal says four hundred million. Also, the cash bag starts with nine million and has just bought five goods; “enough to pay ... the bank” sounds like it could clear the four-hundred-million debt. The actual choice is presumably one payment, not total repayment.

**Suggested fix:** `c63_12`: “It’s in dollars. Two hundred million rubles at breakfast. Four hundred million now.” `c63_15`: “There’s enough for wages or the bank instalment. Not both.”

#### A7.2 — 63–64

- [`c63_16`](https://github.com/Free-Scrum-Help/Dvor/blob/1d3b4145b4cdd520d79b12a9968ef210a2f2cb41/src/lines.js#L1091) (Sasha): “Our people.”
- [`c63_18`](https://github.com/Free-Scrum-Help/Dvor/blob/1d3b4145b4cdd520d79b12a9968ef210a2f2cb41/src/lines.js#L1093) (Sasha): “The bank. They’ve got my name.”
- [`c64_1`](https://github.com/Free-Scrum-Help/Dvor/blob/1d3b4145b4cdd520d79b12a9968ef210a2f2cb41/src/lines.js#L1096) (Misha): “They’re all outside. They want to be paid in dollars.”
- [`c64_2`](https://github.com/Free-Scrum-Help/Dvor/blob/1d3b4145b4cdd520d79b12a9968ef210a2f2cb41/src/lines.js#L1097) (Sasha): “I haven’t got any dollars.”

**What's wrong:** Pay our people or the bank in 63. The journal says the chosen party was paid first. In 64 the same workers are outside asking for dollars, then accept the five goods, without any acknowledgement of whether I paid them the day before. I cannot tell if I paid the wages twice, paid nothing, or if the first payment has become worthless.

**Suggested fix:** Preserve the difficult choice. Add a brief visible wage/bank ledger in 64: which instalment was paid and what is still owed. If the people returned yesterday's rubles, say so on that route. Otherwise make `c64_1` route-specific: e.g. “They’re all outside. They won’t take any more rubles.”

#### A7.3 — Chapter 66

- [`c66_6`](https://github.com/Free-Scrum-Help/Dvor/blob/1d3b4145b4cdd520d79b12a9968ef210a2f2cb41/src/lines.js#L1151) (Lera): “Twelve. If you run, you might get there first.”
- [`c66_7`](https://github.com/Free-Scrum-Help/Dvor/blob/1d3b4145b4cdd520d79b12a9968ef210a2f2cb41/src/lines.js#L1152) (Sasha): “The light’s still swinging.”

**What's wrong:** The route puzzle and clock promise that reaching number twelve first is possible. The arrival scene is identical before and after the deadline: empty shelves and the light still swinging. The journal says all twelve were emptied. That is a race with no winning outcome.

**Suggested fix:** No recording needed if Sasha is always too late: change the countdown objective to “Get to number twelve before they get away.” Better if fast arrival protects a box, yields a clue, or shows the thief departing. If a late player hears `c66_7`, the light should plausibly still be swinging.

#### A7.4 — Chapter 67

- [`c67_2`](https://github.com/Free-Scrum-Help/Dvor/blob/1d3b4145b4cdd520d79b12a9968ef210a2f2cb41/src/lines.js#L1161) (Misha): “At home. I was in bed by eleven.”
- [`c67_5`](https://github.com/Free-Scrum-Help/Dvor/blob/1d3b4145b4cdd520d79b12a9968ef210a2f2cb41/src/lines.js#L1164) (Sasha): “There’s a ticket in your coat. The ten past five, from Minsk.”
- [`c67_9`](https://github.com/Free-Scrum-Help/Dvor/blob/1d3b4145b4cdd520d79b12a9968ef210a2f2cb41/src/lines.js#L1168) (Sasha): “Somebody made two hundred copies last night. It’s on the counter.”
- [`c67_11`](https://github.com/Free-Scrum-Help/Dvor/blob/1d3b4145b4cdd520d79b12a9968ef210a2f2cb41/src/lines.js#L1170) (Sasha): “So you were all lying to me.”

**What's wrong:** Misha says he was home in bed by eleven; the evidence card is a ticket Minsk to Orsha at 05:10 *this morning*. It does not show when he left Orsha or whether he was in bed at eleven. The copier’s 212 copies likewise proves someone copied, not who. The puzzle rejects alternatives as though the cards prove the three lies, rather than give Sasha reasons to ask. Misha and Lera then confess, but that is new evidence.

**Suggested fix:** Keep most audio. Make the ticket an outward-and-return ticket with the outward leg during his alleged time in bed, and the copier card include Lera's operator login/initials. Then `c67_5` can remain the follow-up (or “You were on the Minsk train last night, Misha.”). Do not use a compulsory correct answer that isn't supported by the clue.

#### A7.5 — 69–70

- [`c69_11`](https://github.com/Free-Scrum-Help/Dvor/blob/1d3b4145b4cdd520d79b12a9968ef210a2f2cb41/src/lines.js#L1205) (Sasha): “Keep it. I’ve got a locker to finish.”
- [`c69_13`](https://github.com/Free-Scrum-Help/Dvor/blob/1d3b4145b4cdd520d79b12a9968ef210a2f2cb41/src/lines.js#L1207) (Sasha): “Have it here by six.”
- [`c70_1`](https://github.com/Free-Scrum-Help/Dvor/blob/1d3b4145b4cdd520d79b12a9968ef210a2f2cb41/src/lines.js#L1210) (Misha): “Twelve stalls, and they all owe you money. They don’t know it yet.”
- [`c70_6`](https://github.com/Free-Scrum-Help/Dvor/blob/1d3b4145b4cdd520d79b12a9968ef210a2f2cb41/src/lines.js#L1215) (Sasha): “Since six o’clock this morning.”

**What's wrong:** Choose “Start again with Kirill” and turn down Dad's funding. Next chapter Misha says Sasha bought all twelve debts; Sasha tells Andrei it was at six that morning, the precise deadline he had stipulated only on the accept route. He was four hundred million in debt and had one locker; nothing visible shows another means to buy the debts. This is the biggest false choice in his transformation into Gleb.

**Suggested fix:** Author decision required. If both routes buy debts, say how: on the refusal route show a legitimate alternative source or a transfer made on credit before Misha's line; otherwise change the refusal route to building the locker and let the debt purchase require the later conscious decision. A less misleading immediate option would be “Refuse his money” (not “Start again with Kirill”). Retain existing dialogue on accept. Do not invent savings to make this work.

### Act 8 — The takeover (71–80)

The return to the market, the quiet table and Pasha's eventual refusal are all good developments of the childhood power struggle. The memory failures here are much more damaging because one of the late set pieces is explicitly about remembering choices.

#### A8.1 — Chapter 72

- [`c72_7`](https://github.com/Free-Scrum-Help/Dvor/blob/1d3b4145b4cdd520d79b12a9968ef210a2f2cb41/src/lines.js#L1255) (The accountant): “He signed for the stickers. I don’t think he read it.”
- [`c72_12`](https://github.com/Free-Scrum-Help/Dvor/blob/1d3b4145b4cdd520d79b12a9968ef210a2f2cb41/src/lines.js#L1260) (The accountant): “That’s just what he said about yours.”

**What's wrong:** “He signed for the stickers. I don’t think he read it.” It has no clear singular referent. “That’s just what he said about yours” follows “Put them in my safe”; the journal interprets it as Gleb holding evidence about Sasha, but the spoken line doesn't tell me what “yours” are.

**Suggested fix:** `c72_7`: “He signed for the stickers. I don’t think he read the order.” `c72_12`: “He’s got papers on you in his safe, too.”

#### A8.2 — 72, 75, 78

- [`c72_5`](https://github.com/Free-Scrum-Help/Dvor/blob/1d3b4145b4cdd520d79b12a9968ef210a2f2cb41/src/lines.js#L1253) (The accountant): “If the inspectors see these, he’s finished by Friday.”
- [`c72_8`](https://github.com/Free-Scrum-Help/Dvor/blob/1d3b4145b4cdd520d79b12a9968ef210a2f2cb41/src/lines.js#L1256) (Sasha): “Send them to the inspectors.”
- [`c72_11`](https://github.com/Free-Scrum-Help/Dvor/blob/1d3b4145b4cdd520d79b12a9968ef210a2f2cb41/src/lines.js#L1259) (Sasha): “Put them in my safe.”
- [`c75_4`](https://github.com/Free-Scrum-Help/Dvor/blob/1d3b4145b4cdd520d79b12a9968ef210a2f2cb41/src/lines.js#L1297) (Lera): “This one isn’t worn out. Somebody’s cut it.”
- [`c75_6`](https://github.com/Free-Scrum-Help/Dvor/blob/1d3b4145b4cdd520d79b12a9968ef210a2f2cb41/src/lines.js#L1299) (Lera): “These. They were in your desk.”

**What's wrong:** The inspector route says Gleb will be finished by Friday but the following takeover vote plays out the same as if I kept the evidence in my safe. Separately, payday introduces a cut wire and cutters in Sasha's desk, strongly implying sabotage/a frame-up. No later scene identifies the perpetrator or consequence; the door theft confession is years earlier and is not an explanation for this incident.

**Suggested fix:** Two small visible paper payoffs rather than a new speech: specify whether the inspectors acted or the papers stayed filed when Gleb's voting strength is explained; show a later witness/incident report identifying the wire cutter, or remove the deliberately planted-cutter detail so the chapter can simply be about paying people during an outage.

#### A8.3 — Chapter 78

- [`c78_13`](https://github.com/Free-Scrum-Help/Dvor/blob/1d3b4145b4cdd520d79b12a9968ef210a2f2cb41/src/lines.js#L1345) (Gleb): “I started again in 1999. You were there. You were the one with the schoolbag.”
- [`q_table_18`](https://github.com/Free-Scrum-Help/Dvor/blob/1d3b4145b4cdd520d79b12a9968ef210a2f2cb41/src/lines.js#L1947) (Gleb): “I’ve got a chair of my own. It’s been under that arch since 1999.”

**What's wrong:** Gleb says he started again in 1999 and that Sasha, the boy with the schoolbag, was there. The actual opening caption is “Orsha, 2000 / Twenty-six years earlier”, and the HUD says Sasha is ten. The optional supper puts the chair at that arch in 1999 too. The scene being explicitly recalled is the opening, not an earlier unseen one.

**Suggested fix:** Use 2000 consistently if the 2026/age-36 frame is authoritative: `c78_13`: “I started again in 2000. You were there. You were the one with the schoolbag.” `q_table_18` can stay if the chair genuinely predates the toll; otherwise change its year too. If the intended start is 1999, fix the opening caption and elapsed-years/ages instead. Do not record before agreeing the canonical date.

#### A8.4 — Chapter 79

- [`c79_6`](https://github.com/Free-Scrum-Help/Dvor/blob/1d3b4145b4cdd520d79b12a9968ef210a2f2cb41/src/lines.js#L1352) (Sasha): “Then come and work here. That’s what I’d pay you, every month.”
- [`c79_7`](https://github.com/Free-Scrum-Help/Dvor/blob/1d3b4145b4cdd520d79b12a9968ef210a2f2cb41/src/lines.js#L1353) (The boy): “That’s more than my mum gets in three.”
- [`c79_8`](https://github.com/Free-Scrum-Help/Dvor/blob/1d3b4145b4cdd520d79b12a9968ef210a2f2cb41/src/lines.js#L1354) (The boy): “I get that in tips.”

**What's wrong:** The visible offer slider runs from 100 to 3,000 rubles a month. At 1,200 the boy says it is more than his mum gets in three months. But chapter 72's best-before labels establish 2015, after the 2011 scene in which one dollar cost 10,000 rubles and a locker earned 9,000 rubles a day. There has been no visible unit change. The same currency word now means entirely different orders of magnitude; the HUD calls the balance BYN throughout the childhood and crisis years too.

**Suggested fix:** No voice change required if the era uses a different denomination: label the old/new units explicitly at the transition and make the slider amounts and date agree. If this scene is still in the old units, scale the offer to plausible amounts in those units and retain the boy's relative response. This is an internal unit-consistency finding, not an external historical currency audit.

#### A8.5 — Chapter 80

- [`c80_k4`](https://github.com/Free-Scrum-Help/Dvor/blob/1d3b4145b4cdd520d79b12a9968ef210a2f2cb41/src/lines.js#L1386) (Kirill): ““I want to see who picks it up.” Well, I picked it up.”
- [`c62_14`](https://github.com/Free-Scrum-Help/Dvor/blob/1d3b4145b4cdd520d79b12a9968ef210a2f2cb41/src/lines.js#L1073) (Sasha): “Put it back where you found it. I want to see who picks it up.”
- [`c62_12`](https://github.com/Free-Scrum-Help/Dvor/blob/1d3b4145b4cdd520d79b12a9968ef210a2f2cb41/src/lines.js#L1071) (Sasha): “Change the locks. All of them.”

**What's wrong:** Kirill can quote a line I did not say during the thirteenth-key reveal. Reproduce: 30 Nobody; 34 Ask for the place; 39 Give her a key; 47 Misha; 49 Alphabetical order; 52 Keep it on the shelf; 56 It’s everybody’s; 59 Dvor; 61 One each; 62 Change the locks; 63 Our people. This selects Kirill (scores Misha 0, Lera 0, Kirill 1) and the fallback quote about putting the key back. On this path the actual line was “Change the locks. All of them.” It breaks the most important bespoke memory mechanic.

**Suggested fix:** No recording if using the actual quote only when the player chose to put the key back. Otherwise give Kirill a neutral fallback: “You wanted to change the locks. I knew whose key it was.” Match it to the relevant route, not a quotation from another one.

### Act 9 — Cold storage (81–90)

The beach vote, the poisoned contract, the old promise and the independent shop all give the takeover moral weight. However, the fund storyline takes decisions out of Sasha's hands before making the player believe their decisions matter.

#### A9.1 — 81–82

- [`c81_15`](https://github.com/Free-Scrum-Help/Dvor/blob/1d3b4145b4cdd520d79b12a9968ef210a2f2cb41/src/lines.js#L1414) (Sasha): “No. We don’t need them.”
- [`c82_2`](https://github.com/Free-Scrum-Help/Dvor/blob/1d3b4145b4cdd520d79b12a9968ef210a2f2cb41/src/lines.js#L1418) (The lawyer): “I’m here for the fund. You said no in August, so they’ve doubled it.”
- [`c82_7`](https://github.com/Free-Scrum-Help/Dvor/blob/1d3b4145b4cdd520d79b12a9968ef210a2f2cb41/src/lines.js#L1423) (Lera): “You can cross out three things. They told me they’d expect that.”
- [`c82_8`](https://github.com/Free-Scrum-Help/Dvor/blob/1d3b4145b4cdd520d79b12a9968ef210a2f2cb41/src/lines.js#L1424) (The lawyer): “All three of those are fine. Is there anything else?”
- [`c82_12`](https://github.com/Free-Scrum-Help/Dvor/blob/1d3b4145b4cdd520d79b12a9968ef210a2f2cb41/src/lines.js#L1428) (Sasha): “I’d like to meet them first.”
- [`c82_13`](https://github.com/Free-Scrum-Help/Dvor/blob/1d3b4145b4cdd520d79b12a9968ef210a2f2cb41/src/lines.js#L1429) (The lawyer): “You already have.”

**What's wrong:** Vote no to the fund, hear they doubled the offer, then there is no option to refuse it again. Even “Ask to meet them” leads to the same signing with the journal saying I signed. More seriously, I can cross out three clauses, the lawyer accepts all three, but none of the seven clauses' exclusions is acknowledged in the subsequent dialogue, deal recap or final outcome (including the six speeches and staff-party clauses). This is advertised negotiation with no visible effect. The lawyer's “You already have” is a good hint at Dad, but it does not address the player's condition that they meet before signing.

**Suggested fix:** Let no remain a real refusal until a clearly shown event forces a sale, or explicitly label the vote/meeting as advice rather than consent. Add a written final contract showing the struck clauses and one later consequence for each. Keep the existing recordings where possible. The lawyer’s “You already have” answers the request to meet the fund, not the question of signing. Show Sasha knowingly agreeing after that reply, or let him withhold the signature.

#### A9.2 — Chapter 83

- [`c83_1`](https://github.com/Free-Scrum-Help/Dvor/blob/1d3b4145b4cdd520d79b12a9968ef210a2f2cb41/src/lines.js#L1432) (The accountant): “Number three fridge stopped at two this afternoon. Nobody noticed until nine.”
- [`c83_6`](https://github.com/Free-Scrum-Help/Dvor/blob/1d3b4145b4cdd520d79b12a9968ef210a2f2cb41/src/lines.js#L1437) (Kirill): “We’ve got all of it back except one. They sold it last night, to an old lady in your yard.”
- [`c83_11`](https://github.com/Free-Scrum-Help/Dvor/blob/1d3b4145b4cdd520d79b12a9968ef210a2f2cb41/src/lines.js#L1442) (Sasha): “This is dated yesterday.”

**What's wrong:** At nine we hear the fridge stopped at two that afternoon. The next scene at ten past six is the following morning and refers to a chicken sold last night. The apology is dated yesterday, which is the same day the fridge failed. Its date is treated as an ominous reveal, but is completely compatible with having written the apology after the failure. If meant to prove foreknowledge, it fails.

**Suggested fix:** If the apology is meant to predate the incident, `c83_11`: “This is dated the day before yesterday.” Match the document and journal. If not, leave the date and stop treating it as evidence that the fund already knew.

#### A9.3 — 85, 94

- [`c85_4`](https://github.com/Free-Scrum-Help/Dvor/blob/1d3b4145b4cdd520d79b12a9968ef210a2f2cb41/src/lines.js#L1464) (Sasha): ““Nobody gets left behind.””
- [`c85_6`](https://github.com/Free-Scrum-Help/Dvor/blob/1d3b4145b4cdd520d79b12a9968ef210a2f2cb41/src/lines.js#L1466) (Sasha): ““Equal shares, whatever happens.””
- [`c85_8`](https://github.com/Free-Scrum-Help/Dvor/blob/1d3b4145b4cdd520d79b12a9968ef210a2f2cb41/src/lines.js#L1468) (Sasha): “Three per cent.”
- [`c85_9`](https://github.com/Free-Scrum-Help/Dvor/blob/1d3b4145b4cdd520d79b12a9968ef210a2f2cb41/src/lines.js#L1469) (Lera): “It was four until Christmas.”

**What's wrong:** Five founders promised equal shares whatever happens. A third of the company is offered to the fund in 81. In 85 Lera has three per cent, down from four, and the player never sees how she lost nearly all of her equal stake. This is the central breach of their promise; it needs a cause, not just a surprising number. See the further ownership jump in 94.

**Suggested fix:** Keep the promise reading. Add a tiny cap table/transaction summary or, if dilution is the intended cause, re-record `c85_8` as “Three. I let the fund dilute your shares.” Explain why her proportion shrank relative to Sasha's, not simply that a third was sold. Author must determine the actual transaction first.

#### A9.4 — 87–88

- [`c87_1`](https://github.com/Free-Scrum-Help/Dvor/blob/1d3b4145b4cdd520d79b12a9968ef210a2f2cb41/src/lines.js#L1492) (Misha): “A hundred and eleven shops, and one piece of paper.”
- [`c87_6`](https://github.com/Free-Scrum-Help/Dvor/blob/1d3b4145b4cdd520d79b12a9968ef210a2f2cb41/src/lines.js#L1497) (Misha): “There’s a grocer’s, by the arch. He’s sent it back. He’s written “No, thank you” on it, very neatly.”
- [`c88_3`](https://github.com/Free-Scrum-Help/Dvor/blob/1d3b4145b4cdd520d79b12a9968ef210a2f2cb41/src/lines.js#L1507) (Sasha): “Everybody else has signed it, Pasha.”

**What's wrong:** A hundred and eleven shops have a piece of paper to sign, but neither the chapter dialogue nor the signing check tells me what the paper commits them to. Is it a distribution contract, a purchase, or surrender of their independence? The next scene involves offering to buy Pasha's shop; the refusal matters more if I know what the other 110 have agreed to.

**Suggested fix:** `c87_1`: “A hundred and eleven shops. Same distribution contract for all of them.” If it is actually a sale, use “Same sale contract for all of them.” Label the paper to match. Do not choose the legal mechanism without the author.

### Act 10 — Right of way (91–100)

The return to the arch is earned. The four endings are meaningfully distinct, and the final supper is a good reward. Preserve the final image and the line “I’m from here.”

#### A10.1 — Chapter 93

- [`c93_9`](https://github.com/Free-Scrum-Help/Dvor/blob/1d3b4145b4cdd520d79b12a9968ef210a2f2cb41/src/lines.js#L1603) (Gleb): “It’s your father’s notebook. It’s all his rules, in order.”
- [`c93_11`](https://github.com/Free-Scrum-Help/Dvor/blob/1d3b4145b4cdd520d79b12a9968ef210a2f2cb41/src/lines.js#L1605) (Gleb): “I was keeping it to get my own back. Then I found out who’d been feeding my dad.”

**What's wrong:** Gleb's notebook explains how Dad negotiated, and finding out about Mum's kindness explains giving it back. The previous repeated question is why *this* arch, rather than the other eight (8, 40, 46). We know Dad started the racket here and Gleb wanted revenge, but Gleb never actually connects his own targeted tolls to that revenge. The story points at this exact question several times and leaves the last link to inference.

**Suggested fix:** `c93_11`: “I kept it to get back at your dad. That’s why I picked your arch. Then I found out about Mum.” If that was not Gleb's motive, give the real answer here; the revelation should be his, not a code comment.

#### A10.2 — Chapter 94

- [`c94_1`](https://github.com/Free-Scrum-Help/Dvor/blob/1d3b4145b4cdd520d79b12a9968ef210a2f2cb41/src/lines.js#L1611) (Dad): “It’s only the two of us now. Let’s put it all in one name.”
- [`c94_4`](https://github.com/Free-Scrum-Help/Dvor/blob/1d3b4145b4cdd520d79b12a9968ef210a2f2cb41/src/lines.js#L1614) (Dad): “So, what do you want for your half?”
- [`c94_12`](https://github.com/Free-Scrum-Help/Dvor/blob/1d3b4145b4cdd520d79b12a9968ef210a2f2cb41/src/lines.js#L1622) (Sasha): “You sign it. I’ll lend you a pen.”
- [`c94_13`](https://github.com/Free-Scrum-Help/Dvor/blob/1d3b4145b4cdd520d79b12a9968ef210a2f2cb41/src/lines.js#L1623) (Dad): “That’s the last page. That’s mine. Who gave you that?”

**What's wrong:** Dad says there are only two of them and offers to buy Sasha's half. We last saw the fund buying a third and other people (e.g. Lera) holding shares or votes. No one explains where the other owners went or that Dad got half. The final document is then signed without saying what Dad actually signs; the chapter journal asserts “There’s nobody above me now.” The decisive transfer of the city happens without defining what each party owns.

**Suggested fix:** Show a before/after ownership slip including the other shareholders and Dad's actual percentage. If he has bought them out, `c94_1`: “I bought the others out. It’s just us. Let’s put it all in one name.” `c94_12`: “You sign your share over to me. I’ll lend you a pen.” If he still owns only a third, change the offer language rather than silently making it a half.

#### A10.3 — 78, 100

- [`c78_12`](https://github.com/Free-Scrum-Help/Dvor/blob/1d3b4145b4cdd520d79b12a9968ef210a2f2cb41/src/lines.js#L1344) (Sasha): “You have it. You might want to start again.”
- [`c100_b2`](https://github.com/Free-Scrum-Help/Dvor/blob/1d3b4145b4cdd520d79b12a9968ef210a2f2cb41/src/lines.js#L1723) (A girl): “It’s a very old one.”
- [`c100_b3`](https://github.com/Free-Scrum-Help/Dvor/blob/1d3b4145b4cdd520d79b12a9968ef210a2f2cb41/src/lines.js#L1724) (Sasha): “I’ve had it a long time.”

**What's wrong:** Give the old ruble back to Gleb in 78: he leaves with it and the journal says it was given back. Choose “Pay the ruble” at the arch in 100; the little girl recognises the old coin and Sasha says he has had it a long time. No scene returns it to him in between. The payoff is specifically about the coin carried through the story, so a different coin makes the callback unclear.

**Suggested fix:** Keep the original ending audio if possible: put the coin visibly back in Sasha's possession in a later scene on the give-back branch, or distinguish a different old coin on that branch. If it is a different one, `c100_b3`: “It’s been round the yard a long time.”

#### A10.4 — Chapter 100

- [`c100_d1`](https://github.com/Free-Scrum-Help/Dvor/blob/1d3b4145b4cdd520d79b12a9968ef210a2f2cb41/src/lines.js#L1735) (Sasha): “Give me that end, Mum. Your arms must be tired.”

**What's wrong:** The fourth option “Take the other end” requires more than two remaining friends. The ending collector tells the player “Somebody has to still be talking to you”, which implies one is sufficient. The condition matters exactly when I have lost nearly every friend and am trying to recover.

**Suggested fix:** No recording: change the locked ending hint to “At least three friends have to still be talking to you.” Keep the ending itself.

### Side stories — favours

Read the optional dialogue in chronological availability windows, not as compulsory chapters. Most are excellent short stories: the waltz, clock, noticeboard, soup and supper are valuable because they are not about acquiring power.

#### S1 — Scales of justice (available after ch.22)

- [`q_scales_3`](https://github.com/Free-Scrum-Help/Dvor/blob/1d3b4145b4cdd520d79b12a9968ef210a2f2cb41/src/lines.js#L392) (Oleg): “One of these five’s hollow. I don’t know which, and I don’t want her to know I asked.”
- [`q_scales_4`](https://github.com/Free-Scrum-Help/Dvor/blob/1d3b4145b4cdd520d79b12a9968ef210a2f2cb41/src/lines.js#L393) (Oleg): “That one? I’ve been giving everybody extra potatoes since March.”

**What's wrong:** The puzzle establishes one nominal one-kilo weight is hollow and lighter than the others. In a balance-scale sale using the hollow weight, the potatoes balance at a lower actual mass than the nominal kilo, not a higher one. Oleg says he's given everybody extra. The completion note repeats it.

**Suggested fix:** `q_scales_4`: “That one? I’ve been giving everybody short measure since March.” Update the journal to match. If generosity is the joke the author wants, make the bad weight heavier instead, not hollow.

#### S2 — Nine things (available after ch.52 through 64)

- [`q_clock_1`](https://github.com/Free-Scrum-Help/Dvor/blob/1d3b4145b4cdd520d79b12a9968ef210a2f2cb41/src/lines.js#L1013) (Anya’s gran): “Sasha, dear, you look after things at the station. I left something there in 1961.”
- [`q_clock_11`](https://github.com/Free-Scrum-Help/Dvor/blob/1d3b4145b4cdd520d79b12a9968ef210a2f2cb41/src/lines.js#L1023) (Anya’s gran): “Certainly not. I’ve been late for everything for forty-eight years, and I’ve enjoyed all of it.”

**What's wrong:** 1961 plus forty-eight years is 2009, which fits the start of this favour, but it stays available into the age-21 act (2011, from the later year-stamped door investigation). A player who leaves it until then hears an exact duration that is two years short.

**Suggested fix:** `q_clock_11`: “Certainly not. I’ve been late for everything for years, and I’ve enjoyed all of it.” Or “for nearly fifty years” if the quest window stays as it is.

## Three best chapters

1. **36 — A coat on a hook.** The player has already handled the fire as Sasha and decided what to tell the police. Now I have to inhabit Kirill's version of the same night and rescue the green tin. His burnt hands become something I understand, not a clue an NPC explains to me. The return to the kitchen earns its silence.
2. **58 — Thursday, eleven minutes.** The time limit is part of the relationship rather than just a timer. The limited questions let me decide what I most need to know about Dad, and the whistle removes the chance to ask everything. The envelope is an uncomfortable substitute for thirteen years. I want to know what happens next.
3. **100 — Eleven minutes again.** The first scene is not merely repeated; the child's question is now directed at the adult who has become the barrier. The rope and old coin are better symbols than a speech about corruption. All four responses have distinct visible endings and the fourth is earned through relationships. Fix the coin continuity, not the ending concept.

## Three weakest chapters

1. **70 — The twelfth door.** Potentially one of the most painful scenes (taking money from Nina and Grandma's stall), but it comes directly after a choice to start a different business with Kirill. If I refused Dad's money, I have no idea how I acquired the debts. This is where I would first consider stopping: I am no longer sure my choices describe my Sasha.
2. **82 — A seat at the table.** A vote, a second negotiation and three accepted changes should make me feel as though I'm negotiating with the fund. Instead even asking to meet them appears to sign the same deal and the deletions have no visible future. The point about losing control would be more effective if I first had real control to lose.
3. **67 — Three alibis.** The investigation has a compelling premise, but the game tells me a clue conclusively contradicts an alibi when it doesn't. If I cannot trust the logic by which the player deduces betrayal, the climax in chapter 80 is less satisfying. Make the evidence prove the answer rather than make the player click until it accepts one.

## Would I have finished it?

Yes, on a reading run I would finish it, because I wanted to know what Mum knew, whether Dad was the source of the toll, and what Sasha would do at the arch. On an ordinary unprompted playthrough my first serious stopping point would be 70, particularly after refusing Dad's money, because the game has made my decision for me; 82 compounds the problem, and a long sequence of administration puzzles risks making that feel like work rather than a life. The childhood chapters and the intimate late chapters are the reason I would return. The story is at its best when a mundane object (a washing line, a tin, a ticket, a locker, a chair) changes meaning over time. Do not solve the identified faults by replacing its restrained voices with exposition: repair the missing causes and honour the player's choices, then let the objects do their work.

## Scope and limits

- Main story: opening flash-forward and chapter 1 in `actone.js` / `rope.js`, all chapters 2–100 across `actone.js` through `actten.js`, dialogue in `lines.js`, journal in `scene.js`, and the four ending outcomes, including the unlock condition. Read the branch choices and relevant conditions, including optional questions and player-facing clue cards. I did not enumerate every possible combination of 100 choices or every possible minigame score.
- Optional stories: read the written dialogue in `lines.js` and traced the side-story scenes in `favours.js`, `lastfavours.js` and the relevant quest/job files (`quests.js`, `marketjobs.js`, `yardjobs.js`, `icejobs.js`, `laterjobs.js`). I did not run every favour under every availability window or every end-game friendship permutation. I checked the relevant ambient dialogue/quest content but did not systematically replay all free-roam ambient triggers, old sandbox/legacy missions, or other non-campaign interactions.
- Not tested/read as player content: the actual audio clips, voice delivery, visual composition, real-time feasibility of timed puzzles, localisation, or graphics/physics/assets. This is a text and scene-order review from the source, not a recording or runtime QA pass. Geographic and historical accuracy beyond contradictions visible in the story was not independently audited.
- Every listed line ID maps to an existing `LINES` entry; the linked quote is that entry's exact stored text on the reviewed commit. I compared the source blobs on the newly created review branch to the reviewed sources before writing this report. Nothing in the game or dialogue was changed.
