---
title: "Apple Pay | Apple Developer Documentation"
source: https://developer.apple.com/design/human-interface-guidelines/apple-pay
---

<!-- hig-doctor:attribution -->
> **Source**: Apple Inc. Canonical content at https://developer.apple.com/design/human-interface-guidelines/apple-pay.
> This file is a structured index of that content, snapshot 2026-12-26.
> Apple HIG text and imagery are © Apple Inc.; this repository provides organization and cross-referencing for AI agent consumption only.

# Apple Pay

## Offering Apple Pay

**Offer Apple Pay on all devices and browsers that support it.**

**When your app detects an active card in Wallet, Apple Pay must be the primary option wherever you check, though not the only one. Keep it in the same step as other methods.**

**If you use a custom button to start the Apple Pay payment process, make sure your custom button doesn’t display “Apple Pay” or the Apple Pay logo.**

**An Apple Pay button may start a payment or Apple Pay setup, and nothing else.**

**Don’t hide an Apple Pay button or make it appear unavailable.**

**The Apple Pay mark only shows that you accept it. Never make it a button.**

**Inform search engines that Apple Pay is accepted on your website.**

## Streamlining checkout

**Provide a cohesive checkout experience.**

**When Apple Pay is available, lead with it: first, larger, or set apart from the rest.**

**Accelerate single-item purchases with Apple Pay buttons on product detail pages.**

**Accelerate multi-item purchases with express checkout.**

**Accept coupon and promotional codes on the payment sheet, above all in express checkout.**

**Collect necessary information, like color and size options, before people reach the Apple Pay button.**

**Collect optional information before checkout begins.**

**Gather multiple shipping methods and destinations before showing the payment sheet.**

**For in-store pickup, help people choose a pickup location before displaying the payment sheet.**

**Take contact, shipping and payment details from Apple Pay, even when you have older ones on file.**

**Let people buy without an account. Offer sign-up on the confirmation page.**

**Show the outcome on the payment sheet, with an error people can act on if it fails.**

**Display an order confirmation or thank-you page.**

### Customizing the payment sheet

**Only present and request essential information.**

**Show any code already applied, or let people enter one.**

**Let people choose the shipping method in the payment sheet.**

**For in-store pickup, consider letting people choose a pickup window that works for them.**

**Use line items for extra charges, discounts, pending costs, donations, and recurring or future payments, not for a list of products.**

  * iOS 
  * Web 

**Keep line items short.**

**Put the business name people will see on their statement on the Pay line, next to the total.**

**If you sell on behalf of another business, name both on the payment sheet.**

**Say so when the final cost may rise after approval, such as a metered ride or a tip.**

**Handle data entry and payment errors gracefully.**

**Do not add spinners of your own. The payment sheet already shows progress.**

## Handling problems

### Data validation errors

  * iOS 
  * Web 

**Avoid forcing compliance with your business logic.**

**Return the right status code with a custom message, so the sheet shows the relevant error.**

**Name the field and what is wrong with it, such as a zip code that does not match the city.**

### Payment processing problems

**Handle interruptions correctly.**

## Supporting subscriptions

  * iOS 
  * Web 

**Clarify subscription details before showing the payment sheet.**

**Include line items that reiterate billing frequency, discounts, and additional upfront fees.**

  * iOS 
  * Web 

**For a trial, list its price (even $0), the regular price, and the date regular billing starts.**

**Clarify the current payment amount in the total line.**

**Only show the payment sheet when a subscription change results in additional fees.**

## Supporting donations

**Show a donation as its own line item.**

**Streamline checkout by offering predefined donation amounts.**

## Using Apple Pay buttons

**Always create the buttons with Apple’s API. Never draw your own version.**

The API gives you:

### Button types

  * Approved captions, fonts, colors and styles

  * Correct proportions at any size

  * Captions in the device’s language

  * An adjustable corner radius

  * VoiceOver labels

### Button size and position

**Prominently display the Apple Pay button.**

**Position the Apple Pay button correctly in relation to an Add to Cart button.**

**Adjust the corner radius to match the appearance of other buttons.**

**Maintain the minimum button size and margins around the button.**

### Apple Pay mark

**Use only the artwork provided by Apple, with no alterations other than height.**

**Maintain a minimum clear space around the mark of 1/10 of its height.**

## Referring to Apple Pay

**Capitalize Apple Pay in text as it appears in the Apple Trademark list.**

**Write the word Apple, never the logo. In the United States, add ® at the first mention in body text.**

**Set the name in your own typeface and size. Do not imitate Apple’s.**

**Keep Apple trademarks in English in every language.**

**In a payment selection context, you can display a text-only description of Apple Pay only when all payment options have text-only descriptions.**

**Follow the App Store marketing guidelines when you promote Apple Pay.**

---

<!-- hig-doctor:canonical-footer -->
For the complete guidance, including worked examples and illustrations, see the canonical page: https://developer.apple.com/design/human-interface-guidelines/apple-pay

