# Ovira | Perimenopause and mental health
**Product requirements and QA handoff · 25 November 2026 · Draft v0.2**

## 1. Product decision

Build a one-sprint internal prototype that helps adults in or approaching menopause document mood changes alongside sleep, bleeding and hot flashes, then prepare for a clinical conversation. The first useful outcome is a visit brief that can be prepared after one entry. The agent owns implementation, design details and test tooling. The product owner owns scope, pilot audience and release approval.

**Confirmed market direction:** Spanish-first launch in Spain, with expansion across Europe. Build in the existing Ovira shell, for adult users, using synthetic data during development. See sections 6–9 for evidence, guided activities and market activation. Use the team's active Ovira branch as the integration target. The historical ovira-mvp.zip is a reference whose relationship to the current branch is unverified. Prioritize one complete vertical slice through the check-in, one guided appointment activity and the visit brief.

## 2. Evidence and implications

| Evidence | Product implication |
|---|---|
| FIGO 2026 is a narrative evidence synthesis with practice recommendations and member input. It brings attention to depressive symptoms, anxiety, irritability, sleep disruption, vasomotor symptoms and clinical screening. Its evidence varies by question and setting. [1] | Track the context together and make room for uncertainty and differences across users. |
| FIGO cites a SWAN midlife comparison of 59% with previous major depressive disorder versus 28% without who experienced a major depressive episode. The 59% is the observed proportion in the history group. In a different comparison, a 2024 meta-analysis estimated OR 1.40 (95% CI 1.21–1.61) for depressive symptoms or diagnoses in perimenopause versus premenopause. [1–3] | Make history optional and meaningful in the brief. Keep cohort figures in sourced education and avoid personal risk estimates. |
| Hormonal fluctuation may contribute alongside sleep, hot flashes, prior mental health history, health conditions and life stress. Timing, severity, functioning and history are clinically useful. [1, 3] | Present a shared timeline without attributing causality. Include an impact question and support options from day one. |
| NICE supports considering MHT/HRT for depressive symptoms below the diagnostic threshold when onset coincides with other menopause symptoms. It also supports considering menopause-specific CBT in this context and directs clinicians to depression guidance when depression is suspected or diagnosed. [4] | Offer questions about MHT, CBT and mental health assessment. The app's intended use is tracking, education and visit preparation. |
| A 2026 review of nine trials (601 participants, search through April 2021) reported improved depression scores for acupuncture plus a Chinese herbal decoction compared with decoction alone. That comparison cannot establish equivalence to standard depression care or show that a hormone change caused mood improvement. NCCIH reports uncertain benefit for many supplements, potential interactions and that acupuncture has not outperformed sham for hot flashes in the evidence it summarizes. These are different outcomes. [5, 6] | Include an optional complementary-care explainer with intervention, outcome, comparator, uncertainty and a clinician or pharmacist question. Avoid herb protocols, quantitative hormone targets and treatment substitution. |

## 3. Sprint backlog and acceptance criteria

| Story | Acceptance criteria |
|---|---|
| P0 · Quick check-in | From the existing Ovira home, enter mood, anxiety and interference with daily life using plain-language choices. Optional fields cover sleep, hot flashes/night sweats, bleeding or cycle changes, and dates of treatment changes as reported by the user. Allow unsure, skip and prefer not to say where applicable. History of clinician-diagnosed depression is optional profile context with yes/no/unsure/prefer not to say. No required text. Save with at least one answered symptom field. Support editing and deleting entries. |
| P0 · Timeline and visit brief | Default to the most recent 14 local calendar days, with date range and days logged. Show observed entries together by date and visibly distinguish missing values and explicit negative answers. Keep irregular, absent, untracked and unknown bleeding distinct. After one entry the user can preview a brief containing what changed, when, daily impact, optional history and up to three user-selectable questions. Provide a text equivalent of any chart. Let users hide sensitive fields before they print or copy the brief. Include a sharing confirmation and no automatic transmission. |
| P0 · Support | Keep a visible, offline-accessible “Get help now” route on check-in and summary screens. Present clinician-approved Spanish copy for obtaining urgent help or scheduling an appointment. If the user explicitly chooses that they may be in immediate danger, show the emergency call action immediately without prerequisites. For Spain, verify emergency 112 and the national support service before release. For other or unknown locations show local emergency guidance without assuming the country. Explain that the service is unmonitored. |
| P0 · Care options | Two short, cited cards distinguish low mood in the transition and suspected or diagnosed depression. Example questions: “Could perimenopause be one factor?” and “Given my symptoms and history, should we discuss hormone therapy, therapy for depression, or both?” No recommendation engine, medication dose, hormone level inference, or instructions to start or stop a treatment. |
| P0 · Guided appointment activity | From the home or visit brief, complete “Prepara tu próxima consulta” described in section 7. Progress is optional, reversible and independent of symptom severity. |
| P1 · Complementary care | Ship one optional, clinician-reviewed card if P0 passes. Include acupuncture and Chinese herbal medicine as distinct entries, link the studies and show practical prompts about practitioner qualifications and interactions with current medicines. Keep product endorsements and claims of hormone balancing outside the card. |
| Follow-on · Validated screening | FIGO supports screening in clinical care. Add PHQ-9 only after agreeing on the validated regional wording, scoring and missing-answer handling, item 9 response and clinically reviewed follow-up. Use the original scale and track pilot comprehension. Keep automated interpretation, free-text crisis detection, and personalised treatment selection outside this sprint. |

**Example brief:** “In the past 14 days I logged 5 days. I reported poor sleep and low mood on 3 of the days I logged. Bleeding status was unknown. It was harder to work on 2 logged days. Could we review the timing and whether I need a depression assessment?”

Use descriptive counts over answered entries and label the denominator. Persist without a network dependency in the prototype, and expose deletion within the feature. Verify the existing app's storage, sync and logging before integration. Treat symptom data, history and exports as sensitive. Keep them out of third-party analytics, crash reports, logs and model inputs. Explain device storage and shared-device exposure in plain language. Public rollout requires review of the actual storage and data flows, retention, consent where applicable, and intended-use claims.

## 4. Definition of Ready

**Build-ready for internal prototype**
- Product owner confirms audience, single-sprint P0 scope, and one-entry-to-brief acceptance example. Engineering identifies the active branch, normal entry point, existing data handling and reusable components.
- Agree on response choices and missing-value semantics, 14-day date boundaries, edit/delete rules and fixture data. Mark draft clinical copy as internal and disable external distribution by default.
- Identify who will review menopause care, mental health and crisis copy, Spanish localization and privacy. Assign an owner to maintain sources and country-specific routes.

**Ready for a participant pilot**
- Clinical reviewers sign off on exact copy, urgency flows, optional complementary claims and visit brief. Validate regional resources and localization.
- Document consent, data handling and test-session support. Recruit with varied experience of menopause and prior depression, without asking participants to reproduce a crisis. Use scenarios and synthetic entries by default and allow withdrawal. Review the actual deployment configuration before participant access.

## 5. QA and release

| Test area | Required evidence |
|---|---|
| Data and regressions | Automated tests cover no entries, all skipped, explicit negatives, sparse data, 1 and 14 days, edits/deletion reflected in summaries, persistence after reload, backward compatibility, timezone/day-boundary changes, duplicate taps and failed saves. Inspect changed and existing routes. |
| Clinical ambiguity | Run fixtures for prior depression, first-time symptoms, persistent low mood without hot flashes, sleep disruption without low mood, current medication or MHT changes, unknown stage, absent bleeding due to surgery or contraception, and postmenopause. Confirm summaries preserve observations, avoid diagnostic labels, and offer care prompts without assuming stage or cause. |
| Crisis UX | Test explicit immediate-danger selection, access from each screen, routing for supported/unknown locations, offline access, back navigation and tap-to-call targets. Use simulations and verify destinations through official sources without calling emergency services for QA. Every fixture must pass. |
| Privacy and accessibility | Inspect browser/network and telemetry logs with synthetic sensitive data. Verify local deletion, export redaction, print/copy preview, no third-party disclosure, discreet labels, keyboard and screen-reader use, focus order, 200% zoom, contrast, and small-screen layouts. |
| Comprehension and usability | Two formative rounds with a proposed 5–6 participants each plus 2 clinical reviewers across menopause and mental health. After round one, fix issues and retest. Target at least 80% completing the check-in and producing a brief unassisted, median check-in under 60 seconds, and 100% of second-round participants locating urgent help in a simulation and understanding that the timeline cannot establish a cause and treatment is decided with a clinician. A failed critical scenario blocks pilot expansion until revised and retested. These are usability thresholds, not clinical efficacy claims. |

**Definition of Done for engineering:** P0 flows integrated behind a flag on the active Ovira branch, synthetic E2E and regression suite green, mobile/accessibility and export verified, zero open high-severity safety or privacy defects, and a staging build with test run evidence, screenshots, source/copy inventory, and deferred items.

**Definition of Done for pilot release:** Engineering DoD plus signed clinical, localization, and privacy review, passed formative usability thresholds, verified crisis routing, a named owner for corrections and incident handling, and PO approval. These checks can extend beyond the build sprint. Sustained rollout requires a separately planned assessment of real-world usefulness and harms.

## Sources for sections 1–5

1. Khadilkar et al. FIGO best practice recommendations for the mental health of women at menopausal age. Online 27 March 2026. https://doi.org/10.1002/ijgo.70943
2. The risk of depression in the menopausal stages: A systematic review and meta-analysis. https://www.sciencedirect.com/science/article/pii/S0165032724006438
3. SWAN study and contextual discussion. https://pubmed.ncbi.nlm.nih.gov/21306662/ · https://www.nationalacademies.org/read/27912/chapter/2
4. NICE NG23, depressive symptoms and depression. https://www.nice.org.uk/guidance/ng23/chapter/recommendations
5. Huang et al. Acupuncture plus TCM decoction review. https://pubmed.ncbi.nlm.nih.gov/42071816/
6. NCCIH, Menopausal Symptoms: In Depth. https://www.nccih.nih.gov/health/menopausal-symptoms-in-depth
7. Spain Ministry of Health, crisis support and emergency routing. https://www.sanidad.gob.es/linea024/home.htm

## 6. Evidence review and symptom inventory

Use ESE 2025 as a European clinical baseline, NICE NG23 to cross-check care options, FIGO 2026 for mental health, and Spain-specific clinical review informed by AEEM. Prefer guidelines for care decisions, trial results for intervention claims and cohorts for associations. NHS patient guidance helps with vocabulary. Social posts and trade books provide discovery language and user questions. A reviewed list of sources is a starting point for content approval, rather than a systematic review.

**Book reference.** Mary Claire Haver published *The New Menopause* in 2024 and *The New Perimenopause* in April 2026. The latter is the book promoted in the Short. Use the publisher's description to understand framing around self-advocacy and appointment preparation. Verify any medical claim against guidelines or underlying studies. [17–18]

**Interpretation.** “Recognized” means clinical or official patient guidance describes an association. “Context-dependent” means the specific claim needs qualification. “Uncertain” means the reviewed evidence does not support treating the exact experience as a characteristic sign. These are editorial labels, with no implied diagnostic weight or prevalence ranking. Rank the library by user relevance and impact rather than how many symptoms a person selects.

| # | Screenshot experience | Evidence and Ovira handling |
|---|---|---|
| 1 | Itchy ears at night | Uncertain as a menopause sign. Record under other skin/ear changes. General dry or itchy skin is recognized, while localized itching has separate explanations. [8] |
| 2 | Phantom smoke or other smells | Uncertain. Track as a perceived smell with no apparent source. Persistent change warrants a clinical conversation. Keep separate from sensitivity to actual odours. [10] |
| 3 | Sudden dry, thin-feeling skin | Recognized dry/itchy skin. The speed and specific texture are nonspecific. [8] |
| 4 | Reduced libido | Recognized. Ask only if the user wants to discuss sexual wellbeing. Allow pain, dryness and desire to be described separately. [8–9] |
| 5 | New headaches or worsening migraines | Headaches and worsened migraine are recognized. Record new versus familiar patterns without labeling a headache hormonal. New, severe or unusual symptoms require clinician-approved care copy. [8–9] |
| 6 | Shorter, longer, heavier or missed periods | Recognized cycle change. Keep amount and timing separate. Heavier or unusual bleeding and bleeding after menopause have separate care guidance. Never infer stage from bleeding alone. [8–9, 11] |
| 7 | New coarse chin hair | Context-dependent. Record as facial-hair change. Rapid or marked changes belong in a clinical conversation rather than an automatic menopause explanation. [9] |
| 8 | Tender, heavy or swollen breasts | Context-dependent and nonspecific. Record timing if wanted. New lumps or visible and persistent changes require their own reviewed guidance. [19] |
| 9 | Bleeding gums | Mouth and gum symptoms are reported, but bleeding with brushing also points to dental evaluation. Include a dentist question in the card. [8, 12] |
| 10 | Sensory overload | Uncertain as a distinct menopause sign. Capture the setting and functional impact using user language. [1, 9] |
| 11 | Thinning or shedding hair | Recognized association with multiple possible causes. Record the change and time course. [8] |
| 12 | Losing words or train of thought | Recognized cognitive complaint. Capture examples and impact optionally without inferring cognitive diagnosis. [8–9] |
| 13 | Dizziness or feeling off balance | Context-dependent. NHS describes dizziness with hot flushes. Standalone or recurrent dizziness has a broad differential. Preserve the distinction. [8] |
| 14 | Waking at 3 a.m. | Waking during the night is recognized. A particular clock time has no established diagnostic meaning in the reviewed guidance. Record waking and night sweats separately. [8, 14] |
| 15 | Trouble falling asleep | Recognized. Distinguish sleep onset from awakenings and ask about next-day impact. [8, 14] |
| 16 | Abdominal weight or body-shape change | SWAN found shifts toward fat gain and lean mass loss across the transition without acceleration in overall weight gain at transition onset. Offer optional, weight-neutral tracking. [15] |
| 17 | Crawling or tingling skin | Uncertain as an attribution. Log sensation, location and recurrence without linking it to hormone levels. Provide separately reviewed copy for persistent or new neurological symptoms. [9] |
| 18 | Heightened sensitivity to smells | Uncertain. Log context and whether the stimulus was present. Do not combine it with phantom smells. [10] |
| 19 | Evening bloating | Nonspecific. Time of day does not establish cause. Persistent or frequent bloating merits assessment, especially alongside pelvic pain, early fullness or other new changes. [13] |
| 20 | Achy joints | Recognized. Capture location and impact optionally. Generic movement activities should remain adaptable and opt-in. [8–9] |

The library should also cover commonly relevant experiences absent from the post, especially hot flashes, night sweats, vaginal dryness and urinary symptoms. When the user has an unclear stage, hysterectomy, hormonal contraception, medical/surgical menopause, or symptoms starting unusually early, let them describe context and seek assessment without needing to select a stage. Publish exact care language only after the Spain clinical review. [8–9]

## 7. Guided activities and progress

Design goal: help a woman build confidence and act on what matters to her during this life transition. The experience works with a single action on a difficult day. Give equally visible paths to explore, pause, repeat, or end an activity. Urgent help and essential information are always directly accessible.

| Priority and activity | Interaction and user output | Evidence and boundaries |
|---|---|---|
| P0 · Prepara tu próxima consulta | In about two minutes choose a concern, select one example of when it affected life, and select a question. Preview and optionally add the user's choices to the visit brief. A private checkmark marks completed steps and is reversible. | A self-advocacy and communication aid. Validate usefulness and clarity with users and clinicians. [1, 9] |
| P1 · Observa tu descanso | Over three optional check-ins record difficulty falling asleep, waking, night sweats and next-day impact. Select an observation or question to take forward. Show data from completed days. | A sleep observation exercise. Structured CBT-I improved insomnia in the MsFLASH trial in peri/postmenopausal women with vasomotor symptoms. This short diary does not deliver the tested intervention. [14] |
| P1 · Elige una forma de moverte | Choose a comfortable option such as an accessible walk or seated movement and reflect on energy or function. Permit rest and adaptation. | A 2025 meta-analysis reports improvements in depression/anxiety symptom scores with physical activity across peri/postmenopausal trials. That does not establish a specific benefit from an individual micro-activity. [16] |
| P2 · Learn about symptom coping | Scenario card about planning for hot flashes in a meeting or at night. Let users choose which practical question they would like to discuss. | MENOS 2 tested structured CBT and found improved ratings of how problematic hot flashes and night sweats were. A standalone card is education. Consider partnered, validated programmes separately. [20] |

**Progress rules.** Reward completing a user-chosen action, such as drafting a question or reflecting on a visit. Offer a visual sequence with text equivalents. No symptom points, streak resets, weight targets, leaderboards, public symptom sharing, rewards for logging more symptoms, or treatment-adherence mechanics. A user who skips or returns after a break can resume from their last saved step. Disable optional reminders by default. Allow a neutral notification label if implemented later. Measure gamification as a usability and agency hypothesis. A broad health gamification review reports mixed and methodologically limited evidence. [21]

**Sprint order.** Build P0 appointment activity inside the existing visit-brief path and expose four additional optional symptom groups in a compact picker using existing controls if available. Initial groups are sleep, cognition, skin/hair and joints. Preserve the ability to report other experiences through the existing notes or appointment workflow. Full evidence library, new reminders, and P1 activities follow the validated P0 slice. If the active app cannot accommodate the picker within the sprint, deliver it as P1 and demonstrate the activity end to end.

## 8. Spain first, Europe by market

Use stable nonlocalized IDs for symptoms and activities. Keep display locale, care country and selected language independent. Changing language must preserve old records and the same source claim IDs. Store reviewable content outside UI logic with claim ID, intervention, outcome and comparator when relevant, source links, limitations, publication date, review date, reviewer and release status. Reuse verified Spanish content IDs rather than translating on demand with a model.

Spain launch uses es-ES, Spanish plain language and referral copy for local primary care and specialist access. Country packs contain local care navigation, resources, clinician-reviewed terms, and market approval. Use the ESE guideline and FIGO as research anchors. Verify local treatment terminology, availability and patient pathways for each launch. A locale fallback can display educational content, while care routing uses only an approved country pack or explicit guidance to contact local services. Test travel and country mismatch without reading GPS.

Health logs may constitute special-category data under GDPR. Document intended purpose, actual data processing and applicable legal bases before piloting beyond synthetic data. EU software qualification depends on intended purpose and functionality. Record an assessment against MDCG guidance before public release and reassess if future versions add screening, inference, diagnosis or personalized treatment recommendations. [22–23]

## 9. Additions to Ready, Done and evaluation

- **Ready for engineering.** PO approves the P0 exercise and optional symptom labels. Attach the es-ES draft steps, reviewed claim IDs and text for skipped and resumed states. Agree on the synthetic baseline scenario and where the feature sits in the existing navigation. Keep market-specific routing out of translated strings.
- **Ready for pilot.** Spain reviewers approve each visible symptom and exercise claim, user-facing referral pathways and handling of persistent unexplained symptoms, changed bleeding and mood distress. Test with participants across transition stages, including uncertain stage, with varied prior mental health history, digital confidence and literacy. Use fictional scenarios for urgent cases.
- **Engineering Done.** Extend automated tests to cover exercise start, skip, resume, reset, duplicate action, offline persistence, one-time addition to the visit brief, assistive technologies, language switching and missing country packs. In fixtures, phantom smells, persistent bloating, new headaches and bleeding after menopause must never trigger a menopause label or a progress reward. Run existing QA and regression requirements in section 5.
- **Pilot Done.** Keep the two formative rounds in section 5. Compare the guided activity with an unguided brief task using counterbalanced order where feasible. Record whether participants can produce a specific question, explain what their symptom timeline can establish, and find help. Use a five-point self-report item for “I feel more prepared for a care conversation” and interview for pressure or guilt. Proposed release bar is at least 80% produce a specific question unassisted, every participant in final-round critical scenarios understands the app's limits and can find care guidance, and all reported guilt or confusion linked to progress is investigated and retested. Report counts and denominators. These small formative rounds support product iteration, not a clinical benefit claim.
- **Public rollout.** Track time to first useful output, optional exercise completion and opt-in feedback. Keep health content out of telemetry. Assess appointment usefulness with consent and collect adverse experience reports. Any later claim that Ovira improves symptoms needs a separate prospective evaluation and appropriate review.

## Additional sources

8. NHS menopause symptoms. https://www.nhs.uk/conditions/menopause-and-perimenopause/symptoms/
9. European Society of Endocrinology clinical guideline, 2025. https://doi.org/10.1093/ejendo/lvaf206 · AEEM vasomotor guide. https://aeem.es/wp-content/uploads/2025/01/Bitacora-Sintomas-vasomotoras_6as-1.pdf
10. NHS lost or changed sense of smell. https://www.nhs.uk/symptoms/lost-or-changed-sense-smell/
11. NHS postmenopausal bleeding. https://www.nhs.uk/symptoms/post-menopausal-bleeding/
12. NHS gum disease. https://www.nhs.uk/conditions/gum-disease/
13. NHS persistent bloating in the ovarian symptom differential. https://www.nhs.uk/conditions/ovarian-cancer/symptoms/
14. McCurry et al., MsFLASH CBT-I randomized trial. https://pubmed.ncbi.nlm.nih.gov/27213646/
15. Greendale et al., SWAN body composition cohort. https://pubmed.ncbi.nlm.nih.gov/30843880/
16. Yue et al., physical activity and mood, systematic review and meta-analysis. https://pubmed.ncbi.nlm.nih.gov/39856668/
17. Haver, The New Menopause, publisher. https://www.penguinrandomhouse.com/books/738539/the-new-menopause-by-mary-claire-haver-md/
18. Haver, The New Perimenopause, publisher. https://www.penguinrandomhouse.com/books/777456/the-new-perimenopause-by-mary-claire-haver-md/
19. NHS breast pain. https://www.nhs.uk/symptoms/breast-pain/
20. Ayers et al., MENOS 2 randomized trial. https://pubmed.ncbi.nlm.nih.gov/22336748/
21. Johnson et al., health and wellbeing gamification systematic review. https://pubmed.ncbi.nlm.nih.gov/30135818/
22. GDPR, Article 9. https://eur-lex.europa.eu/legal-content/EN/TXT/?uri=CELEX%3A32016R0679
23. MDCG software guidance, rev. 1. https://health.ec.europa.eu/document/download/b45335c5-1679-4c71-a91c-fc7a4d37f12b_en?filename=mdcg_2019_11_en.pdf
