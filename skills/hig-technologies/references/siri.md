---
title: "Siri | Apple Developer Documentation"
source: https://developer.apple.com/design/human-interface-guidelines/siri
---

<!-- hig-doctor:attribution -->
> **Source**: Apple Inc. Canonical content at https://developer.apple.com/design/human-interface-guidelines/siri.
> This file is a structured index of that content, snapshot 2026-12-26.
> Apple HIG text and imagery are © Apple Inc.; this repository provides organization and cross-referencing for AI agent consumption only.

# Siri

Siri works by voice, from the screen and in the Siri app. On supported devices it uses Apple Intelligence to act on your app’s content and features in context.

## Getting your app to work with Siri

  * Use the App Intents framework to expose what your app can do (its intents) and what it holds (its entities). Siri, Spotlight and the Shortcuts app all read them.

  * If your app fits a common domain such as mail, music or photos, adopt app schemas, so Siri already understands its requests.

  * If it does not, use [App Shortcuts](https://developer.apple.com/design/human-interface-guidelines/app-shortcuts) to expose custom actions.

### Sharing contextual information

  * Annotate views with app entities so Siri knows what is on screen.

  * Donate entities to the on-device Spotlight index so people can find your content.

  * Donate actions people take, so the system can suggest them at the right time.

## Best practices

**Find your app’s most used actions, and where and when people use them. Expose those first.**

**Name actions and content with words people already use.**

**Share content that matters to the person, such as recent or favorite items, rather than everything you have.**

**Don’t advertise.**

**Write a custom response only when the built-in one falls short.**

## Customizing your app’s experience with Siri

**Say plainly what happened or will happen. Ask “Which soup?”, not “Which one?”**

**Keep responses short, because people hear them often. Leave out jokes.**

**Write responses that make sense both spoken and on screen.**

**Avoid gendered pronouns people do not need.**

**When the list of options is too long to read aloud, ask an open question instead.**

**Avoid naming a device, because a request can start on one and finish on another.**

**Leave your app’s name out. The system already credits it.**

**Keep language suitable for anyone nearby, and respect parental controls.**

**Help people understand errors and failures.**

## Editorial guidelines

**Call Siri by name, never she, he, her or him.**

**Never impersonate Siri or copy what it does, and avoid reserved phrases such as “Call 911” and “Hey Siri.”**

**In other languages, translate only Hey in “Hey Siri.” Siri itself is never translated.**

---

<!-- hig-doctor:canonical-footer -->
For the complete guidance, including worked examples and illustrations, see the canonical page: https://developer.apple.com/design/human-interface-guidelines/siri

