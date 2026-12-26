---
title: "Scroll views | Apple Developer Documentation"
source: https://developer.apple.com/design/human-interface-guidelines/scroll-views
---

<!-- hig-doctor:attribution -->
> **Source**: Apple Inc. Canonical content at https://developer.apple.com/design/human-interface-guidelines/scroll-views.
> This file is a structured index of that content, snapshot 2026-12-26.
> Apple HIG text and imagery are © Apple Inc.; this repository provides organization and cross-referencing for AI agent consumption only.

# Scroll views

## Best practices

**Support default scrolling gestures and keyboard shortcuts.**

**Make it apparent when content is scrollable.**

**Avoid putting a scroll view inside another scroll view with the same orientation.**

**Consider supporting page-by-page scrolling if it makes sense for your content.**

**In some cases, scroll automatically to help people find their place.**

  * Your app performs an operation that selects content or places the insertion point in an area that’s currently hidden. For example, when your app locates text that people are searching for, scroll the content to bring the new selection into view.

  * People start entering information in a location that’s not currently visible. For example, if the insertion point is on one page and people navigate to another page, scroll back to the insertion point as soon as they begin to enter text.

  * The pointer moves past the edge of the view while people are making a selection. In this case, follow the pointer by scrolling in the direction it moves.

  * People select something and scroll to a new location before acting on the selection. In this case, scroll until the selection is in view before performing the operation.

**If you support zoom, set appropriate maximum and minimum scale values.**

## Scroll edge effects

**Start with the automatic edge effect style. If you choose the soft style, test that controls stay legible over varied content.**

**Use a scroll edge effect only where content scrolls behind floating controls. It is not decoration.**

**Apply one scroll edge effect per view.**

## Platform considerations

### iOS, iPadOS

**Consider showing a page control when a scroll view is in page-by-page mode.**

### macOS

**If necessary, use small or mini scroll bars in a panel.**

### visionOS

**If necessary, account for the size of the scroll indicator.**

#### Look to Scroll

Lets people scroll with their eyes near the edge of a view. It is off until you add it to each scroll view.

**Add it to views people read or browse.**

**Leave it out of views with controls or dense lists that need quick, precise scrolling.**

**If one view supports it, support it in every similar view.**

**Give the scrolling view the full width or height of the window, or a clear boundary if it is inset.**

**Remove parallax and other position-driven effects before you turn it on.**

### watchOS

**Prefer vertically scrolling content.**

**Use tab views to provide page-by-page scrolling.**

**When displaying paged content, consider limiting the content of an individual page to a single screen height.**

---

<!-- hig-doctor:canonical-footer -->
For the complete guidance, including worked examples and illustrations, see the canonical page: https://developer.apple.com/design/human-interface-guidelines/scroll-views

