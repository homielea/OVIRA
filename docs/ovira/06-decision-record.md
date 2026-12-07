# Ovira · Decision record

| ID | Date | Decision |
| --- | --- | --- |
| OV-D01 | 2 Dec 2026 | Integration base `main@7352de8`. Work on `claude/quirky-tesla-dn66g0` and open a draft PR into `main`. Treat `/mvp` (Inner Weather) as the Ovira home. The historical `ovira-mvp.zip` is not in the repo and remains reference only. |
| OV-D02 | 2 Dec 2026 | Approved P0 scope OV-01 to OV-05 for internal adults with synthetic data. Additional picker groups (cognition, skin/hair, joints) move to P1. Complementary care, PHQ-9 and reminders are out of scope. |
| OV-D03 | 2 Dec 2026 | Approved for the prototype and may change after testing. See below. |
| OV-D04 | Partly decided (2026-12-07, Lea) | **es-ES localisation:** four native es-ES speakers with lived experience of perimenopause or menopause. **Mental health and crisis content:** one of them, a psychologist and social worker. **Privacy** and **content maintenance:** Lea. **Menopause care (clinical): still open**, because none of the reviewers is a clinician (doctor, gynaecologist, nurse or midwife). Names are kept in Lea's private records, not in this public repository. |

## OV-D03 data behaviour

- **Responses:** mood, anxiety, impact on daily life, sleep and hot flashes/night sweats each use four plain-language levels (including an explicit "no"), plus "No lo sé" and "Prefiero no decirlo". Not answering is stored as absent.
- **Bleeding:** regular, irregular, heavier/unusual, absent, not tracking, don't know, prefer not to say. The app never infers stage from bleeding.
- **Saving:** a check-in needs at least one answered symptom field. "No lo sé" counts as answered; "Prefiero no decirlo" and skipped questions do not.
- **Days:** one entry per local calendar date, and saving again edits it. The window is today plus the 13 previous local dates. Counts use "X de Y días con respuesta" as the denominator.
- **Storage:** a single versioned `localStorage` record, `ovira.consulta.v1`, with no Supabase writes. Delete one entry or all data from inside the feature. Data is stored unencrypted, and the privacy screen explains the risk on shared devices.
- **Brief:** history is hidden by default. Every section can be hidden. Copy and print use the exact preview text after a confirmation. Nothing is sent automatically. At most three questions.
- **Activity:** progress is saved after each step. Reset clears the activity only; items already added to the brief stay there until removed. Adding the same items again does nothing.
- **Help:** 112 and 024 appear as real `tel:` links labelled as unreviewed draft copy. If the care country is unknown, the app shows local guidance with no number. It never reads GPS.
- **Offline:** the service worker is network-first for pages, with a cached shell fallback.
- **Feature flag:** `VITE_FEATURE_CONSULTA`, off by default.
