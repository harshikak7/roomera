# Roomera student dashboard: UI/UX audit

Read-only audit, 31 December 2026. No application code was changed. Everything under "Recommended" or "Proposed" is a suggestion that needs approval.

**How it was done**

- Read every file in `components/dashboard/` and `pages/dashboard/`, plus the routes, auth context, services and matching backend endpoints.
- Rendered the real pages in headless Chrome with **sample API responses**, at 320, 375, 768, 1024 and 1440px. The backend was not running, so real sign-in, saving and live chat were not tested.
- Ran Hallmark's static checker in app-screen mode. It reported 267 failures, 229 of them elements with hard-coded colours. Contrast ratios were calculated separately.

**Labels used:** **[Seen]** means reproduced in the browser. **[Code]** means established by reading the code. Paths are relative to `frontend/src/`.

---

## 1. Executive summary

The dashboard is not badly built. It feels messy for three reasons:

1. **It was made in at least three visual styles.** Overview and the placeholder pages use large 28px cards and design tokens. Discover, Profile and Onboarding use small, dense type and hard-coded colours. Matches and Chats use a third set of radii, weights and greys.
2. **The shell competes with the pages.** Most pages show their title twice, the content's left edge moves from page to page, and seven of the thirteen sidebar destinations lead to the same placeholder.
3. **There are almost no shared parts.** Buttons, inputs, avatars, badges and messages are rewritten on each page, so they drift.

The audit also found **functional problems that a visual redesign would not fix, and could hide**:

| # | Problem | Evidence |
|---|---|---|
| B1 | **Saving after a failed profile load can erase a student's data.** The page stays editable with blank defaults, and Save sends an empty bio and reset preferences. | [Seen] `ProfilePage.jsx:252-256`, `303-324` |
| B2 | **Cancel does not cancel.** Unsaved edits remain on screen as if they were saved. | [Seen] `ProfilePage.jsx:280-283` |
| B3 | **Reply, Edit, Delete and Report cannot be reached by touch or keyboard.** They are hidden until mouse hover. Report is a safety feature. | [Seen] at 375px, [Code] `ChatsPage.jsx:711` |
| B4 | **Course, year and gender always show as missing on Profile,** and course is blank in onboarding. The pages read them from `/auth/me`, which does not return them. `/students/me` does, and both pages already load it. | [Seen] `ProfilePage.jsx:436`, `545-547`, `OnboardingPage.jsx:525` |
| B5 | **Match details shows raw database values** such as `early_riser` and `non_ac`. | [Seen] `MatchDetailsPage.jsx:85`, `94` |
| B6 | **A long chat list cannot be scrolled.** With 25 sample chats, the list was 1,925px tall in a 748px panel, with no scrolling. | [Seen] `ChatsPage.jsx:392-407` |
| B7 | **Discover miscounts and can skip students.** The first card read "Profile 19 of 30". After a like, "Load more" still asks from position 12 although the server list has become shorter. | Count [Seen], skipping [Code] `DiscoverPage.jsx:263`, `449` |
| B8 | **A failed chat list looks like an empty one:** "No conversations yet". | [Seen] `ChatsPage.jsx:408`, `568` |

**Recommendation:** approve the small behaviour fixes separately (section 11, phase 0), then redesign the **shell** first.

---

## 2. Existing dashboard architecture

```
App.jsx
└─ ProtectedRoute            session check; sends signed-out visitors to /auth
   └─ DashboardLayout        owns only the mobile drawer's open state
      ├─ Sidebar             navigation, Settings, identity, logout
      ├─ Topbar              menu button, title, bell, name
      └─ <main><Outlet/>     max-w-[1600px], one page
```

There is no shared data layer. Each page loads its own data when it opens.

### Actual state of each route

| Route | Component | State |
|---|---|---|
| `/dashboard` | `OverviewPage` | Working; uses onboarding status only |
| `/dashboard/onboarding` | `OnboardingPage` | Working |
| `/dashboard/profile` | `ProfilePage` | Working, with B1, B2 and B4 |
| `/dashboard/discover` | `DiscoverPage` | Working, with B7 |
| `/dashboard/matches` | `MatchesPage` | Working |
| `/dashboard/matches/:matchId` | `MatchDetailsPage` | Working, with B5 |
| `/dashboard/chats`, `/chats/:studentId` | `ChatsPage` | Working (REST and WebSocket), with B3, B6 and B8 |
| `/dashboard/hostel` | `DashboardSectionPage` | **Placeholder**, no backend |
| `/dashboard/services` | `DashboardSectionPage` | **Placeholder**, no backend |
| `/dashboard/payments` | `DashboardSectionPage` | **Placeholder**, no backend |
| `/dashboard/maintenance` | `DashboardSectionPage` | **Placeholder**, no backend |
| `/dashboard/visits-leave` | `DashboardSectionPage` | **Placeholder**, no backend |
| `/dashboard/announcements` | `DashboardSectionPage` | **Placeholder**, no backend |
| `/dashboard/settings` | `DashboardSectionPage` | **Placeholder**, no backend |

`RoomeraGuide.jsx` and `services/studentService.js` are not imported anywhere.

---

## 3. Dashboard shell audit

### Header (`Topbar.jsx`)

| Question | Finding |
|---|---|
| Is it needed in this form? | Not on desktop. It uses 78px to repeat the page title, brand and student name, all shown elsewhere. On mobile it is needed for the menu button. |
| Is the title well placed? | No. It is the `h1`, and most real pages add their own `h1` below ("My Matches" over "My Matches"). [Seen] |
| Is the title correct? | Not on match details or an open conversation. Both say "Dashboard", because titles are matched by exact path (`Topbar.jsx:25`). [Seen] |
| Is identity clear? | It is duplicated. The name appears here and in the sidebar, and neither opens a profile or account menu. |
| Are notifications sound? | No. The bell is a `♧` character, does nothing when clicked, and always shows an unread dot (`Topbar.jsx:50-57`). It implies a feature that does not exist. [Seen] |
| Other duplication | "ROOMERA / STUDENT PORTAL" sits above every title, and placeholder pages repeat it. |

### Main content

- **Inconsistent widths.** At a 1440px window, the content was 1090px (Overview), 1075px (Discover), 1024px (Matches), 900px (Profile), 896px (Match details) and 760px (Onboarding). Narrow pages are centred, so the left edge jumps during navigation. [Seen]
- **Inconsistent density.** Overview is airy, with little to say. Profile and Discover are crowded with 10 to 12px text.
- **Too many containers.** Profile has five bordered cards for one record. Overview puts a checklist card inside a card (`OverviewPage.jsx:162`).
- **Weak priority.** For a student who has finished setup, Overview leads with "Completed" twice instead of matches or messages.

### Recommended shell

- **Desktop, 1024px and up:** keep the sidebar and remove the top bar. The space goes to a shared page header inside `main`: one `h1`, one optional line of support, and the page's actions on the right.
- **Below 1024px:** a slim bar of about 56px with the menu button, page title and at most one action.
- **Identity** lives in one place, at the foot of the sidebar or drawer.
- **Notifications:** hide the bell until there is a notifications feature. Unread chats can appear beside "Chats" instead.
- **Three widths, one left edge:** about 720px for forms, 960px for details and 1200px for lists and chat. All start at the same left position.

**Risk to plan for:** the chat panel height is `calc(100vh-150px)` (`ChatsPage.jsx:389`), which assumes today's header. It must change together with the shell.

---

## 4. Sidebar and navigation audit

| Question | Finding |
|---|---|
| Is the hierarchy logical? | Partly. The two groups make sense, but "Complete Profile" sits last in the main group and stays there after setup is finished. |
| Are labels clear? | Mostly. "My Profile" and "Complete Profile" are easy to confuse. |
| Are icons consistent? | No. They are text characters (`⌂ ○ ⌕ ♡ ▤ ✎`) of different weights. `⌂` is used for both Overview and Room. `↗` is used for both Visits & Leave and **Logout** (`Sidebar.jsx:9-24`, `146`). |
| Are active states clear? | Yes for colour, and `NavLink` sets `aria-current`. The font weight does not change, and `design.md` asks for more than colour. |
| Are hover and focus clear? | Hover is clear. There is no designed focus style, only the browser default. |
| Is it too large? | The 270px width is reasonable. The height is not: 754px of links in a 529px space at 1366×768, so Announcements and others are hidden below a scrollbar. [Seen] |
| Is it honest? | No. Placeholder sections look identical to working ones. |
| Would grouping help? | Yes. See section 10. |
| Would a collapsible sidebar help? | Collapsing the **hostel group** helps now. An icon-only rail could later help between 1024 and 1279px, where an open conversation is only about 350px wide. It is not a first step, because icon-only navigation is harder to learn. |

**Mobile drawer problems**

- When closed, its 16 links and buttons are still reachable by keyboard while off-screen. The first Tab stops were invisible. [Seen]
- When open, focus stays behind it and Escape does not close it. [Seen]
- The close button has no 44px target, and logout is a small `↗` with only a tooltip.
- The slide has no reduced-motion alternative.

---

## 5. Page-by-page audit

### 5.1 Overview (`OverviewPage.jsx`)

- **Purpose:** greet the student, show setup progress and point to the next step.
- **Structure:** greeting; then either a setup panel with checklist and three link cards, or three status cards and three link cards; then a help strip.
- **Works well:** the setup panel has one clear goal, honest progress and the correct marigold button. Loading and error states exist, with a retry.
- **Messy or inconsistent:** two rows of three identical cards, text characters as icons, an arrow on every link, and uppercase labels.
- **Usability:** after setup it repeats the sidebar and reports nothing new. Before setup it suggests Discover, which then refuses access (5.4). Three links lead to placeholders: "View details" (hostel), "Open settings" and "Account settings". The Matches card mentions "roommate confirmations", which do not exist.
- **Visual:** the "YOUR ROOMERA SPACE" label has 2.1:1 contrast. "Need a little help?" offers no help.
- **Missing:** new matches, unread messages, a loading skeleton.
- **Recommended:** keep the setup panel, flattened to one layer. After setup, lead with one "what's next" area based on real data: unread chats, recent matches, or a prompt to discover. Matches and chats already have endpoints, but calling them here is new behaviour and needs approval.
- **Preserve:** `getOnboardingStatus`, the complete/incomplete branches, the three step flags and all links to working routes.

### 5.2 Onboarding, "Complete Profile" (`OnboardingPage.jsx`)

- **Purpose:** collect the introduction, living preferences and seven lifestyle answers.
- **Structure:** back link, header, three-step stepper, one panel with step content and a footer.
- **Works well:** the best flow in the dashboard. It has one task per step, saves each answer, resumes at the right step and uses friendly options with explanations.
- **Messy or inconsistent:** a different "back" pattern, small charcoal buttons instead of the brand button, and 10 to 12px supporting text.
- **Usability:**
  - The budget field accepts any text. Something like "abc" passes the check and is saved as no budget, without a warning. [Code] `OnboardingPage.jsx:373-390`, `610`
  - Course is blank (B4).
  - The finished screen's only button goes to the dashboard, although its text says the student is ready to discover roommates.
- **Visual:** helper text at 2.6 to 3.7:1. Selected options rely mainly on a pale fill and a small tick.
- **Missing:** real radio groups, field-level errors, announced messages.
- **Recommended:** keep the flow and restyle it with shared fields. Make answers true radio options, enlarge the text, use the marigold button, and finish with "Discover roommates".
- **Preserve:** save order, per-question saving, resume logic, step locking, question keys and answer values.

### 5.3 Profile (`ProfilePage.jsx`)

- **Purpose:** view and edit the introduction, avatar, preferences and lifestyle answers.
- **Structure:** back link, header with actions, identity card, then four cards in two columns. Edit mode changes everything at once.
- **Works well:** clear grouping, readable answer labels, a character count, and Save buttons at top and bottom.
- **Messy or inconsistent:** the name appears twice and the email twice. "Roomera student" is a badge that says nothing.
- **Usability:** B1, B2 and B4. Edit mode turns the page into one long form with 15 fields, twelve of them dropdowns, although onboarding asks the same questions with friendlier tiles. Three requests are sent together, so a partial save is possible, with one general error.
- **Visual:** labels of 10 to 11px in greys between 2.8 and 3.7:1. Avatar tints add colours outside the palette.
- **Missing:** a load-error state with retry, and a warning about unsaved changes.
- **Recommended:** one open page with divided sections, each with its own Edit. Block editing until the data has loaded. The chosen avatar currently appears only here: either show it across the app or explain that it is private.
- **Preserve:** all fields and limits, `null` handling for budget, payload shapes and the three save calls.

### 5.4 Discover roommates (`DiscoverPage.jsx`)

- **Purpose:** browse compatible students and like or pass.
- **Structure:** header with a count, search, Swipe/Grid switch, count badges, notices, card or grid, "Load more".
- **Works well:** compatibility reasons are shown, sample profiles are clearly separated and cannot be liked, search is delayed sensibly, and this page has the only real skeleton. It states the same-gender rule.
- **Messy or inconsistent:** four rows of controls and badges come before the first person. The page uses 30 different hard-coded colours. "Real student" is stated three times.
- **Usability:**
  - B7. Also, when the loaded cards run out, "No more profiles to show" can appear above a working "Load more".
  - Students who have not finished setup see an error box with "Try again", which can never succeed. They need a link to setup. [Seen]
  - If "Load more" fails, the error replaces the profiles already on screen. [Code]
  - The match message has no link to the match or chat.
  - Like and pass are final, with no undo, and a normal like gives no confirmation.
- **Visual:** this page feels most like a **dating app**: "Swipe", heart icons, "It's a match!" and a single centred card. That conflicts with the direction already agreed for the landing page. There is no actual swipe gesture, so the label is also inaccurate.
- **Missing:** a search label, pressed states on the view switch, announced results.
- **Recommended:** lead with **habits**, not a face-style card: name and course, then compatibility and reasons, then introduction. Rename the views "One at a time" and "List", replace hearts with a neutral icon, and use wording such as "Interested" and "Not for me". The data sent stays `like` and `pass`. Merge the badges into one quiet line that keeps the same-gender statement.
- **Preserve:** search delay, stale-request protection, `PAGE_SIZE`, the sample-profile rules, `like`/`pass` values, busy state and the same-gender and 50% rules, which the backend enforces.

### 5.5 My matches (`MatchesPage.jsx`)

- **Purpose:** list mutual matches.
- **Works well:** simple and scannable, with the whole card clickable.
- **Messy or inconsistent:** semibold headings where other pages use extra-bold, and default Tailwind reds for errors.
- **Usability:** chatting takes two steps from here. The empty state has no button. A failed load has no retry. Cards are buttons that navigate, so they cannot be opened in a new tab.
- **Visual:** a large heart in the empty state and `♡` in the sidebar.
- **Missing:** the match date, which the API already returns, and a skeleton.
- **Recommended:** a divided list with name, course, match date and two actions: "View details" and "Message". Replace the heart.
- **Preserve:** `getMatches`, and navigation by match ID.

### 5.6 Match details (`MatchDetailsPage.jsx`)

- **Purpose:** compare habits and preferences with a match, then start a chat.
- **Works well:** the most useful content in the product. It uses a side-by-side comparison with an icon as well as colour.
- **Usability:** B5. "You" and the student's name repeat on every row. A missing score would show "—%". The same or different icons have no text for screen readers.
- **Visual:** four stacked cards of equal weight. "Chat now" is charcoal here, but main actions are marigold elsewhere.
- **Missing:** retry on error, and a correct shell title.
- **Recommended:** one comparison table with a single header row, using the friendly labels that Profile already has. Put differences first or let students filter to them, since those are what roommates need to discuss. Stack the rows on mobile.
- **Preserve:** `openChat` before navigating, the loading state and the "Active match not found" case.

### 5.7 Chats (`ChatsPage.jsx`)

- **Purpose:** message mutual matches.
- **Structure:** list and conversation side by side from 640px, one at a time below.
- **Works well:** familiar layout, conversation starters, unread counts, reply/edit/delete, a reconnecting indicator and good mobile switching.
- **Usability:** B3, B6 and B8, plus:
  - Reporting uses a browser prompt and alert, and deleting uses a browser confirm. These feel unfinished for a safety feature. `ChatsPage.jsx:338`, `356`, `367`
  - "Live" describes the student's own connection, but it reads as if the other person is online. `ChatsPage.jsx:515`
  - If a conversation fails to load, the spinner never stops. [Seen]
  - Times have no dates, and the list shows no time although the API returns one.
- **Visual:** timestamps at 10px and 3:1. Message greys differ from the other pages.
- **Missing:** a name for the back and send buttons, a label for the message box, announced new messages, and a link to the match's details.
- **Recommended:** restyle around the existing logic. Make message actions available from an always-present button, replace browser dialogs with one accessible dialog, and change "Live" to show only when reconnecting.
- **Preserve:** every item in the chat part of section 12. This page carries the highest risk.

### 5.8 Placeholder pages (`DashboardSectionPage.jsx`)

Hostel, Services, Payments, Maintenance, Visits & Leave, Announcements and Settings share this component.

- **Works well:** nothing is faked, and one component serves all seven.
- **Usability:** descriptions read as if the feature works ("Submit and track maintenance requests."). The message is the same everywhere and offers no next step.
- **Visual:** a 300px dashed box holding a `✳`, and a 2.1:1 label.
- **Recommended:** a shorter page that says "Planned", explains what this section will do in future wording, and links to something useful today. Examples: Services can link to the laundry and mess preferences in Profile. Settings can link to Profile and offer logout.
- **Preserve:** all seven routes, titles and paths.

---

## 6. Shared component inventory

### Already exists

| Component | Path | Used by | Recommendation |
|---|---|---|---|
| `DashboardLayout` | `components/dashboard/DashboardLayout.jsx` | All dashboard routes | **Improve:** widths, skip link |
| `Sidebar` | `components/dashboard/Sidebar.jsx` | Layout | **Improve:** icons, grouping, drawer behaviour |
| `Topbar` | `components/dashboard/Topbar.jsx` | Layout | **Replace** with a mobile bar and page header |
| `DashboardSectionPage` | `pages/dashboard/DashboardSectionPage.jsx` | 7 placeholder routes | **Improve** |
| `RoomeraGuide` | `components/dashboard/RoomeraGuide.jsx` | Nowhere | **Leave unused.** It promises an AI assistant that does not exist |
| `PrimaryLink`, `SecondaryLink` | `components/landing/` | Landing page only | **Reuse the style, not the files.** They are links sized for marketing |

### Repeated inside pages

| Pattern | Where | Recommendation |
|---|---|---|
| `SectionHeading`, `InfoItem`, `PreferenceItem`, `SelectField`, `FieldLabelForProfile` | `ProfilePage.jsx` | Move useful parts into shared fields |
| `FieldLabel`, `TextInput`, `OptionCard`, `Stepper` | `OnboardingPage.jsx` | Share `OptionCard`; keep `Stepper` local |
| Avatar | Five versions: Profile, Discover, Matches/details, Chats, Sidebar | One shared `Avatar` |
| Question and preference labels | Onboarding and Profile, **missing** from Match details | One shared data file |
| Main button | Three styles: marigold pill, charcoal `rounded-lg`, charcoal `rounded-xl` | One shared `Button` |
| Error and success boxes | Seven pages, several colour sets | One shared `Notice` |

### Requested candidates

| Candidate | Exists? | Needed? |
|---|---|---|
| DashboardLayout, Sidebar | Yes | Improve |
| DashboardHeader | As `Topbar` | Becomes the mobile bar only |
| PageHeader | No | **Yes, first.** Fixes titles, widths and actions together |
| SectionHeader | Local to Profile | Small; include when Profile is redesigned |
| PrimaryButton, SecondaryButton | No | **Yes, as one `Button`** with variants |
| StatusBadge | Local to Discover | Only one, for "Sample" and "Planned" |
| EmptyState | No | **Yes** |
| LoadingState | Discover only | Yes, simple skeleton rows |
| FormField | Local versions | **Yes.** Fixes unlinked labels everywhere |
| Modal/Dialog | No | **Yes,** needed for reporting |
| ConfirmationDialog | No | A use of Dialog, not a separate component |
| ContentCard | No | **No.** It would encourage more cards |

Create each one when the first page needs it, not all in advance.

---

## 7. Design inconsistencies

| Area | Finding |
|---|---|
| Colour | 67 different hard-coded colours, used 315 times. Many copy tokens exactly (`#E8E2D9` 54 times, `#1C1B1A` 25 times). |
| Greys | At least eight near-identical text greys. Only `muted` is official. |
| Main action | Marigold on Overview, charcoal everywhere else. |
| Radius | Cards use 28px, 16px and 12px depending on the page. Inputs use 8px and 12px, never the 14px token. |
| Headings | `font-extrabold`, `font-bold` and `font-semibold` for the same level. |
| Text size | 25 uses of 10px and 11 of 11px. `design.md` sets 12px as the minimum. |
| Labels above headings | On the shell, Overview, Onboarding, Discover, Matches and placeholders. |
| Icons | Text characters in the shell, Overview and placeholders; `lucide-react` elsewhere. |
| Back links | "Dashboard" on Profile and Onboarding only. |
| Loading | Text, a bare spinner or a skeleton, depending on the page. |
| Page title | Every dashboard tab in the browser is titled "frontend". [Seen] |

---

## 8. Responsive and accessibility findings

### Layout

| Size | Finding |
|---|---|
| 320 and 375px | No sideways scrolling on any page. [Seen] The shell and page headings push content down; on Discover, Like and Pass sit below the first screen. |
| 768px | No sideways scrolling. Still uses the drawer, which suits this size. |
| 1024px | The sidebar takes a quarter of the screen. Chat is tight at about 350px. |
| 1440px | Works, but the left edge shifts between pages. |
| Tables | There are none. The comparison rows stack correctly on mobile. |

### Accessibility

| Severity | Finding | Improvement |
|---|---|---|
| High | Message actions unreachable by touch and keyboard (B3) | A visible "Message options" button |
| High | Form labels are not connected to fields. All 15 Profile fields were unlabelled for screen readers. [Seen] Discover search and the chat box have no label at all. | Shared `FormField` with linked labels |
| High | The closed drawer holds keyboard focus; the open one ignores Escape and does not take focus | `inert` when closed; move, contain and return focus |
| High | Low-contrast text: marigold labels 2.1:1; greys from 2.6 to 3.7:1 (4.5:1 is needed) | Use `muted`, which is 6.2:1 on cream |
| Medium | Errors, successes and new matches are not announced | `role="alert"` and `role="status"` |
| Medium | Selected answers, avatars and view switches are shown visually only | Radio groups or `aria-pressed` |
| Medium | Input focus is only a slight border change: 2.2:1 in chat, 3.2:1 elsewhere | The 2px charcoal outline from `design.md` |
| Medium | Many controls are under 44px, including Like, Pass, the view switch, menu and bell. [Seen] | 44px minimum target |
| Medium | Input borders are 1.3:1 | `border-muted`, or the proposed `control-border` |
| Medium | Two `h1` headings on most pages, and a `main` inside `main` on Chats. [Seen] | One of each |
| Medium | No reduced-motion handling in the dashboard, including smooth chat scrolling | `motion-reduce:` variants |
| Low | No "Skip to main content" link | Add to the layout |
| Low | 14px inputs make iPhones zoom in | 16px on mobile |
| Low | Validation messages appear at the top, not beside the field | Error below the field |

---

## 9. Recommended dashboard visual direction

**In one sentence:** a calm, well-kept noticeboard for student life, where the student's people and next step stand out and everything else stays quiet.

The landing page brings personality. The dashboard keeps the same typeface, colours and pressable button, but not the big illustrations.

| Element | Direction |
|---|---|
| Surface | Cream page. White only for things that are truly objects: a person, a conversation, a form. |
| Structure | Open sections and divided rows before cards. Never a card inside a card. |
| Colour | Marigold marks the main action, the current page and unread items. Nothing else. Green and red for status only. |
| Type | Page title 28 to 32px, section 20px, body 16px, supporting text 14px, minimum 12px. `design.md` allows page titles up to 48px, so the smaller size **needs approval**. |
| Radius | One for panels (16px), one for controls (`rounded-control`). The 28px `rounded-card` is too soft for dense screens. **This differs from `design.md` and needs approval.** |
| Buttons | One marigold action per view. Outlined for secondary, plain text for minor. |
| Icons | `lucide-react` only, 20px in navigation. No hearts. |
| Personality | Friendly wording, the brand dot for unread, and one small drawing in selected empty states. |
| Signature | The **habit comparison** from Match details: two students' routines side by side. It is what Roomera does that a dating app does not. Use it in Discover, Matches and Overview. |

**Roommates, not dates.** The rule agreed for the landing page should apply here: no hearts, no "swipe", no romantic wording, and the same-gender policy stated plainly and accurately.

---

## 10. Proposed navigation hierarchy

### Current

```
MAIN MENU   Overview, My Profile, Discover Roommates, My Matches, Chats, Complete Profile
MY HOSTEL   Room & Allocation, My Services, Payments & Billing, Maintenance, Visits & Leave, Announcements
Footer      Settings, name, logout
```

### Proposed

```
Primary          Overview
                 Discover roommates
                 Matches
                 Chats                    unread count

Setup            Finish your profile      only until setup is complete

My hostel        Room & allocation        collapsible group,
(planned)        Services                 labelled "Planned" once,
                 Payments & billing       closed by default
                 Maintenance
                 Visits & leave
                 Announcements

Account          Profile
(foot)           Settings
                 Log out                  icon and words
```

**No route or feature is removed.** `/dashboard/onboarding` still works by direct link after setup. As each hostel module ships, it leaves the "Planned" group.

- **Active state:** light marigold fill, heavier text and a solid icon or left mark. A parent stays active on its detail pages (Matches on match details), as it does today. If the active page is in the hostel group, the group opens.
- **Mobile:** a bottom bar with Overview, Discover, Matches, Chats and More. "More" opens the drawer with everything else. Hide the bar inside an open conversation so it does not crowd the message box.
- **Simpler alternative:** keep only the drawer and fix its keyboard behaviour. It is less work, but the main sections stay two taps away.

**Needs a decision:** the setup item and unread count need data the shell does not load today. Existing endpoints provide both. However, loading the chat list also creates missing conversation records on the server, so it should not be polled without thought.

---

## 11. Recommended redesign order

| Phase | Area | Why here |
|---|---|---|
| 0 | Behaviour fixes B1 to B8 | Data loss and safety should not wait for styling. Needs separate approval, because it changes behaviour. |
| **1** | **Shell, page header and placeholder page** | Every page inherits it. It fixes duplicate titles, shifting edges, icons and false signals on all 15 routes, and involves little logic. |
| 2 | Overview | First screen after sign-in. Low risk, and it proves the new style. |
| 3 | Profile and Onboarding | Establishes shared fields, answer tiles and labels. |
| 4 | Discover | The core task, and the page most in need of moving away from dating cues. |
| 5 | Matches and Match details | Reuses the shared labels from phase 3 and the comparison style. |
| 6 | Chats | Most complex and riskiest. By now every shared part is proven. |

If phase 0 is not approved as a group, at least B1 and B3 should be fixed first.

| Priority | Page/Component | Current issue | Proposed improvement | Risk to existing functionality |
|---|---|---|---|---|
| Critical | Profile | Failed load can lead to overwritten data (B1) | Block editing until loaded; show retry | Low; save logic unchanged |
| Critical | Chats: message actions | Report and others unreachable by touch and keyboard (B3) | Always-available options button | Medium; must call the same handlers |
| High | Shell | Duplicate titles, false bell, symbol icons, drawer focus | New page header, mobile bar, grouped navigation | Low to medium; logout and drawer state must keep working |
| High | Profile | Cancel keeps edits (B2); course, year and gender missing (B4) | Restore saved values; read data already loaded | Low |
| High | Match details | Raw values shown (B5) | Shared label data | Low; display only |
| High | Chats: list | Cannot scroll (B6); errors look empty (B8) | Correct panel layout; separate error state | Low to medium |
| High | Discover | Wrong count, skipped students (B7); dating cues; dead end before setup | Correct paging; habit-led layout; link to setup | Medium; protect like/pass and request handling |
| High | All forms | Labels not linked, weak focus | Shared `FormField` | Low |
| Medium | Overview | Repeats navigation, nothing current | Lead with the real next step | Low; new requests need approval |
| Medium | Onboarding | Invalid budget silently dropped; small text | Number field with message; shared tiles | Medium; keep save and resume logic |
| Medium | Matches | No retry, no action when empty | Divided list with two actions | Low |
| Medium | Chats: dialogs | Browser prompt, confirm and alert | One accessible dialog | Medium |
| Medium | All pages | 67 hard-coded colours, 10 to 11px text | Tokens and one type scale, page by page | Low |
| Low | Placeholder pages | Read as if available | "Planned" wording and a useful link | Very low |
| Low | Browser tab titles | "frontend" | A title per page | Very low |

---

## 12. Critical functionality preservation checklist

### Access and session

- [ ] `ProtectedRoute` still sends signed-out visitors to `/auth` and shows its loading state.
- [ ] All 15 dashboard paths still resolve, including both parameter routes.
- [ ] Logout calls `logout()`, blocks double clicks and goes to `/auth`.
- [ ] `AuthProvider`, cookies, CSRF headers and every file in `services/` are unchanged.

### Onboarding and profile

- [ ] Seven question keys and all answer values are unchanged.
- [ ] Preference values are unchanged, and an empty budget still sends `null` for amount and period.
- [ ] Onboarding saves each answer, resumes at the right step and keeps steps locked.
- [ ] 500-character limits and the required introduction remain.

### Discover and matches

- [ ] Requests still send `like` or `pass`, whatever the buttons say.
- [ ] Sample profiles stay labelled and cannot be liked.
- [ ] Same-gender filtering and the 50% minimum remain in the backend and are described accurately.
- [ ] Search delay and stale-request protection remain.
- [ ] A match still shows a message, and Chat still calls `openChat` first.

### Chats

- [ ] One WebSocket per open conversation, closed on leaving.
- [ ] Reconnecting still waits longer each time, up to 15 seconds.
- [ ] Messages, replies, edits and deletions still update live, without duplicates.
- [ ] Payloads for `message`, `reply`, `edit` and `delete` are unchanged.
- [ ] Reporting still needs a reason and uses the same endpoint.
- [ ] Unread counts, read ticks, the 2,000-character limit and starters remain.
- [ ] Mobile still switches between list and conversation.

### After every phase

- [ ] `npm run build` passes. ESLint shows nothing new; today it reports 3 errors and 1 warning in these pages.
- [ ] Checked at 320, 375, 768, 1024 and 1440px, by keyboard and with reduced motion.
- [ ] Tested with the real backend and two student accounts, which this audit could not do.

---

## Outside this audit

Noticed but not assessed: the public `Navbar` links to `/about`, which has no route, and the two `/admin` pages sit outside `ProtectedRoute` in the frontend. The chat admin endpoints I read check for the admin role on the server.
