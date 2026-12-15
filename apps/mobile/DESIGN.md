---
name: Pi Mobile
description: A shared reading and reply surface for Android and the PWA.
colors:
  primary: "#1759c8"
  primary-dark: "#92baff"
  page: "#ffffff"
  page-dark: "#181818"
  image-scrim: "rgb(0 0 0 / 92%)"
  ink: "#182537"
  ink-dark: "#f3f5fa"
  surface: "#f2f5f9"
  surface-dark: "#232529"
  warning: "#905000"
  warning-dark: "#ffbe60"
  success: "#087750"
  success-dark: "#6edcae"
  danger: "#ba3145"
  danger-dark: "#ff9494"
typography:
  screen: { fontSize: "28px", fontWeight: 700, lineHeight: 1.25, letterSpacing: "-0.02em" }
  session: { fontSize: "17px", fontWeight: 600 }
  conversation: { fontSize: "17px", fontWeight: 650 }
  body: { fontSize: "16px", lineHeight: 1.7 }
  control: { fontSize: "14px", fontWeight: 550 }
  context: { fontSize: "13px" }
  time: { fontSize: "12px" }
rounded:
  xs: "8px"
  sm: "10px"
  md: "14px"
  lg: "16px"
  xl: "26px"
  full: "999px"
spacing:
  gap: "8px"
  inset: "12px"
  gutter-min: "16px"
  message: "20px"
components:
  send: { backgroundColor: "{colors.primary}", textColor: "{colors.page}", rounded: "{rounded.full}", size: "48px" }
  composer: { backgroundColor: "{colors.surface}", rounded: "{rounded.xl}", padding: "5px" }
  tool: { backgroundColor: "{colors.surface}", rounded: "{rounded.md}" }
---

# Design System: Pi Mobile

## Overview

**Creative North Star: "A proof sheet for ongoing work"**

Read down one continuous column. A session title connects the list to the conversation. Keep the latest work visible while the reader reviews a request or writes a reply.

## Colors

Use the mobile roles in [tokens.css](src/styles/tokens.css). Light and dark themes pair ink with white or charcoal. Blue marks actions, selection and running work. Amber marks requests, green signals presence or success, and red marks failures and stop controls.

## Typography

Use the system text stack for Latin and CJK, tabular figures for times and monospace for code. Keep session titles the same size in the reading header. Give transcript paragraphs more leading than controls.

## Layout

Center one safe-area-aware column (820px maximum) with fluid gutters (`clamp(16px, 4.6vw, 22px)`). The three bottom tabs occupy their own space. In a conversation the transcript scrolls between the header and reply area.

Below 540px of conversation height, cap the input at 72px and reviews at 40% of the available height. Below 420px, reduce reviews to 32%.

## Elevation & Depth

Fine rules separate flat rows. Use a soft fill for tools and fields, a floating shadow for toasts and the return-to-latest control, and a scrim behind sheets.

## Shapes

Keep list rows square. Round tool and review panels, soften the composer further and use circles for send and stop.

## Components

- **Sessions:** Put requests before recent work. Each full-width row (76px minimum) pairs title and time above status and context. Tint the row on press.
- **Transcript:** Set assistant text directly on the page. Align replies right on a soft blue fill (90% maximum width). Wrap code and scroll wide tables locally.
- **Review and reply:** Keep the collapsible amber request panel above the field. On focus, switch the field to page color with a blue border. Keep attachments and send within reach above the keyboard.
- **Navigation:** Carry the selected title into the header (240ms) and back (200ms). Crossfade tabs in place (140–150ms).
- **Sheets:** Follow a downward drag from the handle or header. Release from the current offset to dismiss (170ms) or settle back (200ms).

## Do's and Don'ts

- **Do** pair status colors with drawn icons and text.
- **Do** preserve direct drag and color feedback with reduced motion.
- **Don't** animate each message into the reading flow or slide translucent text over text.
