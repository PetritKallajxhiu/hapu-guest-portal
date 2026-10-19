# Guest experience design

The guest portal is the part of Hapu most people will ever see: international visitors on a phone, often tired, outdoors, on roaming data, sometimes at night in front of a closed door. Every decision below follows from that.

## Principles

1. **One obvious next step.** Each screen has one primary action. The home screen always says what the guest should do now ("Complete check-in", "Waiting for your host", "Open the building door").
2. **Say what is done, what is left, and when access opens.** Progress is visible as a short list of steps with clear states (done, current, upcoming, blocked).
3. **No jargon.** "Your host will review your details", not "submission pending approval". Never mention providers, devices, relays or APIs.
4. **Honest about doors.** Hapu cannot always confirm that a door opened. When it cannot, the portal says so and tells the guest what to try next, instead of claiming success. Simulated doors are labelled as a demonstration.
5. **Privacy in plain words.** Before submitting, the guest sees who receives their data, why, and for how long, with the host's own privacy notice linked.
6. **Works on poor connections.** Small bundle, no third-party requests, self-hosted fonts, skeletons while loading, retry buttons on errors, and data saved per guest so a dropped connection never loses a completed form.
7. **Accessible.** WCAG 2.2 AA, 44 px touch targets, visible focus, labels on every field, errors announced, `prefers-reduced-motion` respected, works with zoom up to 200 %.

## Visual language

- Same tokens as the host dashboard (warm paper neutrals, deep Adriatic blue brand, sand accent), at a larger scale: body 16 px, headings with Instrument Serif for a hospitality feel, generous spacing.
- A **stay card** at the top of the home screen: property name, unit, dates with nights, check-in and check-out times, and a small map link when the host set a location.
- Status colours carry meaning only (success = done/available, warning = needs attention, danger = problem) and always come with text.
- Bottom navigation on phones (Home, Check-in, Access, Guide, Help); a top bar on wide screens.

## Journey

| Moment                  | Screen                                                                                                                            | Primary action    |
| ----------------------- | --------------------------------------------------------------------------------------------------------------------------------- | ----------------- |
| Booking confirmed       | Email or message with the link from the host                                                                                      | Open link         |
| Opening the link        | `/g/:token` exchanges the secret, then replaces the URL                                                                           | (automatic)       |
| Before check-in         | **Home**: stay card, steps, what is needed                                                                                        | Complete check-in |
| Online check-in         | **Check-in**: guests list → one form per guest → documents (camera) → review and consents → submit                                | Submit check-in   |
| Waiting                 | **Home**: "Your host is reviewing your details", expected time to access                                                          | —                 |
| Changes requested       | **Home** + host message                                                                                                           | Update details    |
| Approved, before access | **Access**: doors with "Opens 12 Jul at 14:00" countdown                                                                          | —                 |
| Arrival                 | **Access**: per door, in order (building entrance → apartment door): Open button or PIN reveal, instructions, "Door didn't open?" | Open              |
| Stay                    | **Guide**: Wi-Fi with copy button, house rules, recommendations, transport, emergency                                             | —                 |
| Extras                  | **Services**: request late check-out, transfer, crib                                                                              | Request           |
| Departure               | **Home**: check-out instructions; access ends at the configured time                                                              | —                 |

### Check-in form

- Fields come from the API per guest (`GuestPerson.fields`): the portal never decides which data a country requires. Labels, hints and validation messages are translated from the field key.
- One guest per screen on phones, with "Save and continue". Each save is sent to the API, so progress survives reloads.
- Dates use native date inputs; countries use a searchable list with flags off (names in the interface language); document type is a short list.
- Document images: "Take photo" (`capture="environment"`) and "Choose file", a preview, retake/remove. A short tip: "Place the document on a dark surface, avoid glare, all corners visible." Uploads show progress and allow retry.
- Review screen: summary per guest, consents with the exact texts the API returned (privacy notice, house rules, accuracy), optional arrival time, then **Submit check-in**.
- Errors from the API (`422` with `guests.<id>.<field>`) are mapped back to the right guest and field.

### Access screen

- One card per door, in the host's order, with its state:
  - **available**: primary **Open** button (remote unlock) or **Show code** (PIN, revealed on tap, large monospaced digits, with validity);
  - **not yet available**: "Opens on … at …" with the time in the property's time zone;
  - **awaiting check-in / approval**: explains what is missing and links to it;
  - **device offline / unavailable**: the host's fallback instructions and contact;
  - **expired / revoked**: "Access ended" and host contact.
- Pressing **Open** shows a progress state, then the outcome:
  - succeeded: "Door unlocked. Push the door now.";
  - unknown: "We sent the command but could not confirm it. Try the door. If it is still locked, wait a few seconds and try again.";
  - failed: the reason in plain words and what to do.
    The button is disabled while a command is in flight; each tap sends a new idempotency key.
- If the property requires verification, the guest first confirms a 6-digit code emailed to the booking address. The screen shows the masked address and a resend timer.
- **"Door didn't open?"** always visible: troubleshooting text, the host's phone/WhatsApp, and the emergency number.

### Errors and edge cases

| Situation                    | What the guest sees                                                                                |
| ---------------------------- | -------------------------------------------------------------------------------------------------- |
| Invalid link                 | "This link is not valid. Check that you opened the complete link from your host." + contact advice |
| Expired link                 | "This stay has ended."                                                                             |
| Revoked link                 | "This link is no longer active. Your host may have sent you a new one."                            |
| Session ended                | "Your session has ended. Open the link from your host again."                                      |
| Offline / server unreachable | Inline retry, cached stay card where possible                                                      |
| Simulated doors              | A clear banner: "Demonstration: these doors are simulated and no real lock is controlled."         |

## Languages

English and Albanian at launch, chosen from (in order) the guest's saved choice, their browser, then English. The switcher is on every screen. Host-authored content arrives already resolved to the session language by the API (with a fallback to the property's default language). See the translation guide for adding languages.
