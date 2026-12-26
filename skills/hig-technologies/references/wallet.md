---
title: "Wallet | Apple Developer Documentation"
source: https://developer.apple.com/design/human-interface-guidelines/wallet
---

<!-- hig-doctor:attribution -->
> **Source**: Apple Inc. Canonical content at https://developer.apple.com/design/human-interface-guidelines/wallet.
> This file is a structured index of that content, snapshot 2026-12-26.
> Apple HIG text and imagery are © Apple Inc.; this repository provides organization and cross-referencing for AI agent consumption only.

# Wallet

## Passes

**Offer to add new passes to Wallet.**

**Suggest a pass created elsewhere the next time someone opens your app. If they decline, do not ask again.**

**Add related passes as a group.**

**Show an Add to Apple Wallet button near pass details whenever the pass is not already in Wallet.**

**Let people jump from your app to their pass in Wallet.**

**Set expiration, relevant date and voided values correctly, so Wallet can hide passes that no longer apply.**

**Never delete a pass without permission.**

**Say when and where a pass matters, so the system can offer it on the Lock Screen.**

**Update a pass when its details change, such as a gate or a delay.**

**Use change messages only for updates to time-critical information.**

## Pass anatomy

Pass fields set what appears and where. Semantic tags tell the system what the content means.

  * Logo and logo text: the brand, visible when the pass is collapsed

  * Header: critical details, also visible when collapsed

  * Primary: the most important information

  * Secondary and auxiliary: useful, less critical information

  * Footer: supplementary information, such as a pass category

  * Back: details people rarely need

## Designing passes

**Design a pass that looks great and works well on all devices.**

**Keep the front clear: essentials in the header, quick-access details below, the rest on the back or in a linked sheet.**

**Make your pass instantly identifiable.**

**Choose label colors that stay readable on solid colors and on images.**

**Use wording that fits every device. “Slide to view” means nothing on Apple Watch.**

## Pass styles

  * Boarding passes: one trip by air, train, bus or boat. Airline passes use semantic tags, and the others use pass fields.

  * Coupons: coupons, offers and discounts

  * Event tickets: one event or a season. A poster ticket has full background art.

  * Store cards: loyalty, points, discount and gift cards, with any balance shown

  * Poster generic passes: a full background image for uses no other style fits

  * Generic passes: everything else, such as a gym membership

## Pass images

Supply PNG files at @2x and @3x.

**Put text in fields and tags, never in images, and add barcodes through the pass data.**

**Keep files small, because people receive passes by email and on the web.**

**Include an icon. It stands for the pass on the Lock Screen, in Mail and in Wallet.**

**Leave inner shadows off the logo.**

  * Logo (`logo.png`): 50 to 160 wide, 50 high, in points. Styles that use pass fields.

  * Primary logo (`primaryLogo.png`): 30 to 126 wide, 30 high, in points. Airline boarding passes, poster passes.

  * Secondary logo (`secondaryLogo.png`): 12 to 135 wide, 12 high, in points. Poster event tickets.

  * Icon (`icon.png`): 38 by 38, in points. All.

  * Strip (`strip.png`): 375 by 144, in points. Coupons, store cards.

  * Thumbnail (`thumbnail.png`): 60 to 90 wide, 90 high, in points. Event tickets, generic passes.

  * Background (`background.png`): 343 by 503, in points. Event tickets.

  * Poster background (`artwork.png`): 358 by 448, in points. Poster event tickets, poster generic passes.

  * Footer (`footer.png`): 268 by 15, in points. Airline boarding passes.

## Order tracking

**Make it easy for people to add an order to Wallet.**

**Make information about an order available immediately after people place it.**

**Provide fulfillment information as soon as it’s available, and keep the status up to date.**

**Supply a high-resolution logo image that uses a nontransparent background.**

**Supply distinct, high-resolution product images that use nontransparent backgrounds.**

**In general, keep text brief.**

**Use clear, approachable language, and localize the text you provide.**

### Displaying order and fulfillment details

**Provide a link to an area where people manage their order.**

**Clearly describe each item so people can verify that their order contains everything they expect.**

**Supply a prioritized list of your apps that might be installed on the device.**

**Avoid sending duplicate notifications.**

**Make it easy for customers to contact the merchant.**

**Help people track their order.**

  * A link that opens the carrier’s website to a page with information about a shipping fulfillment. When possible, provide a direct link — in addition to a tracking number — so people can easily view the most up-to-date shipping information. If necessary, display this link on any intermediate order-tracking page you open.

  * A scannable barcode when one is required to pick up the order in a pickup fulfillment. It’s convenient when people can offer the barcode from within Wallet instead of finding it in an email or webpage.

  * Clear, detailed instructions that can help people receive or pick up their order.

**Keep the fulfillment screen centered on order tracking.**

**Choose shipping-fulfillment values that match the details you have about the shipping process.**

**Keep customers informed through relevant fulfillment status descriptions.**

**Be direct and thorough when describing an Issue or Canceled status.**

## Identity verification

**Present a Wallet verification option only when the device supports it.**

**Ask for identity information only at the precise moment you need it.**

**Clearly and succinctly describe the reason you need the information you’re requesting.**

**Ask only for the data you actually need.**

**Clearly indicate whether you will keep the data and — if you need to keep it — specify how long you’ll do so.**

**Choose the system-provided verification button that matches your use case and the visual design of your app.**

---

<!-- hig-doctor:canonical-footer -->
For the complete guidance, including worked examples and illustrations, see the canonical page: https://developer.apple.com/design/human-interface-guidelines/wallet

