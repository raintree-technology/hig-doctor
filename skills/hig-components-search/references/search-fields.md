---
title: "Search fields | Apple Developer Documentation"
source: https://developer.apple.com/design/human-interface-guidelines/search-fields
---

<!-- hig-doctor:attribution -->
> **Source**: Apple Inc. Canonical content at https://developer.apple.com/design/human-interface-guidelines/search-fields.
> This file is a structured index of that content, snapshot 2026-12-26.
> Apple HIG text and imagery are © Apple Inc.; this repository provides organization and cross-referencing for AI agent consumption only.

# Search fields

## Best practices

**Use the placeholder to say what people can search for.**

**If possible, start search immediately when a person types.**

**Consider showing suggested search terms.**

**Simplify search results.**

**Consider letting people filter search results.**

## Scope bars and tokens

  * A _scope bar_ acts like a [segmented control](https://developer.apple.com/design/human-interface-guidelines/segmented-controls) for choosing a category for the search.

  * A _token_ is a visual representation of a search term that someone can select and edit, and acts as a filter for any additional terms in the search.

**Use a scope bar to move between clearly named categories, from broad to narrow.**

**Default to a broader scope and let people refine it as they need.**

**Use tokens to filter by common search terms or items.**

**Consider pairing tokens with search suggestions.**

## Platform considerations

### iOS

  * As a tab in the tab bar

  * In a toolbar at the bottom or top of the screen

  * Directly inline with content

#### Search as a tab

**Use the separate button appearance when people search to find one thing fast. Tapping it focuses the field and opens the keyboard.**

**Use the standard tab appearance when people browse. It opens a landing page with room for suggestions.**

#### Search in a toolbar

  * You can include search in a bottom toolbar either as an expanded field or as a toolbar button, depending on how much space is available and how important search is to your app. When someone taps it, it animates into a search field above the keyboard so they can begin typing.

  * You can include search in a top toolbar, also called a navigation bar, where it appears as a toolbar button. When someone taps it, it animates into a search field that appears either above the keyboard or inline at the top if there isn’t space at the bottom.

**Place search at the bottom if there’s room.**

**Place search at the top when itʼs important to defer to content at the bottom of the screen, or thereʼs no bottom toolbar.**

#### Search as an inline field

**Place search as an inline field when its position alongside the content it searches strengthens that relationship.**

**Put an inline field at the top above the list it searches, and consider pinning it to the toolbar as people scroll.**

### iPadOS, macOS

**Put a search field at the trailing side of the toolbar for many common uses.**

**Include search at the top of the sidebar when filtering content or navigation there.**

**Include search as an item in the sidebar or tab bar when you want an area dedicated to discovery.**

**When search has its own area, consider focusing the field on arrival. On iPad with only a virtual keyboard, leave it unfocused so the keyboard does not cover the view.**

**Account for window resizing with the placement of the search field.**

### tvOS

**Provide suggestions to make searching easier.**

---

<!-- hig-doctor:canonical-footer -->
For the complete guidance, including worked examples and illustrations, see the canonical page: https://developer.apple.com/design/human-interface-guidelines/search-fields

