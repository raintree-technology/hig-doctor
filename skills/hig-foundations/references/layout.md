---
title: "Layout | Apple Developer Documentation"
source: https://developer.apple.com/design/human-interface-guidelines/layout
---

<!-- hig-doctor:attribution -->
> **Source**: Apple Inc. Canonical content at https://developer.apple.com/design/human-interface-guidelines/layout.
> This file is a structured index of that content, snapshot 2026-12-26.
> Apple HIG text and imagery are © Apple Inc.; this repository provides organization and cross-referencing for AI agent consumption only.

## Visual hierarchy

**Put the most important items first in reading order, near the top and the leading side.**

**Align related items, and indent items that belong to the one above.**

**Group related items with space, a shared container or separators.**

**Hide secondary detail behind disclosure controls, menus or nested views.**

**Differentiate controls from content.**

Use Liquid Glass and scroll edge effects for that separation instead of solid bars, and run full-screen backgrounds beneath sidebars, toolbars and tab bars.

## Adaptability

  * Regular and compact size classes, horizontal and vertical

  * Different screen sizes, orientations and aspect ratios

  * System features like the Dynamic Island

  * External display support, Display Zoom, and resizable windows on iPad

  * Dynamic Type text-size changes

  * Locale-based internationalization features like left-to-right/right-to-left layout direction, date/time/number formatting, font variation, and text length

**Keep the experience recognizable when people rotate, resize or switch devices. This applies even to an app locked to one orientation.**

**Be prepared for text-size changes.**

**Test with different size classes, languages and text sizes, starting with the largest and smallest layouts.**

**Scale background artwork to fill the screen, keeping its aspect ratio.**

### Size classes

A size class says whether the available width or height is compact or regular. It depends on the device, the window and multitasking.

**Choose a layout from size classes, never from device type or orientation.**

**Plan for every combination of size classes, including a resized iPad window and iPhone Mirroring.**

**Keep the same functions at every size. Change only how much is visible, for example a tab bar that becomes a sidebar.**

## Guides and safe areas

Use layout guides for standard margins and readable text width. Keep content and controls inside the safe area so system features do not cover them.

## Platform considerations

### macOS

**Avoid placing controls or critical information at the bottom of a window.**

**Keep content out from behind the camera housing at the top of the window.**

### tvOS

**Adhere to the screen’s safe area.**

**Include appropriate padding between focusable elements.**

#### Grids

  * Two-column 
  * Three-column 
  * Four-column 
  * Five-column 
  * Six-column 
  * Seven-column 
  * Eight-column 
  * Nine-column 

#### Nine-column grid

**Include additional vertical spacing for titled rows.**

**Use consistent spacing.**

**Make partially hidden content look symmetrical.**

### visionOS

**Let people resize windows and volumes in most cases. Set minimum and maximum sizes to prevent overlap, not to block resizing.**

**Use 3D content in windows for occasional, meaningful moments. Put larger models in a volume or immersive space.**

**Show supplementary content in an adjacent window. Keep ornaments for controls.**

**Space controls so each is easy to target, with button centers at least 60 points apart.**

### watchOS

**Avoid placing more than two or three controls side by side in your interface.**

**Support autorotation in views people might want to show others.**

---

<!-- hig-doctor:canonical-footer -->
For the complete guidance, including worked examples and illustrations, see the canonical page: https://developer.apple.com/design/human-interface-guidelines/layout

