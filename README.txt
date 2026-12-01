PRATIKSHA JANBANDHU — A SMALL PERSONAL WORKSPACE
Built 30 November 2026

🌐 Live Portfolio: [Visit My Portfolio](https://pratiksha-portfolio-beta.vercel.app/)

OPEN
Double-click index.html. No installation or build step is required.
Or, from this folder:
  python -m http.server 8765 --bind 127.0.0.1
Then open http://127.0.0.1:8765

THE DIRECTION
A quiet grid, serif and sans typography, a tactile hero object, a floating
dock, and separate spaces for work, a profile, and playful experiments.
The pocket workspace, illustrations, icons, layout code, and interactions
are original implementations. Cindy's photos, artwork, source code, and
personal biography are not included. A reference credit is in the footer.

PERSONAL CONTENT
Edit content.js. It now contains the details from the supplied resume:
Pratiksha Janbandhu, education, projects, open-source experience,
achievements, email, and profile URLs.

name / shortName / initials       Identity
greeting / role                   Small hero introduction
heroLine1 / heroLine2             Main headline, kept short
availability / targetRole         Opportunity and role information
aboutLead / about                 Introduction
education / educationSummary      Degree, dates, institution
socials                          GitHub, LinkedIn, coding profiles
resume                           Local PDF path or a complete URL
portrait                         Optional portrait, null by default
skills / experience              Toolkit and contributions
achievements                     The three profile notes
updated                          Footer date
siteUrl                          Optional final public canonical URL

The resume is bundled at assets/resume.pdf.
Replace that file to update the downloadable version.

C++ is presented as a language and native open-source contribution.
Repository Intel and Cafe Hop Girlies retain their actual technology
stacks from the resume, rather than being relabelled as C++ projects.
The short introduction is edited copy based on that resume.
No employers, client testimonials, or extra metrics were invented.

PROJECTS
Each projects[] entry has:
  id, title, category, categoryLabel, type, date, cover, subtitle,
  description, challenge, approach, outcome, tags, demo, source, image.

category: "project" or "opensource" matches the filters.
cover: "repository", "cafe", "native", or "mapping" selects an illustration.
The covers are labelled project illustration. They are not application
screenshots. To show a real screenshot instead:
1. Add it to assets/.
2. Set image: "assets/your-project.webp".
3. Keep image null to use the original illustration.

Set demo or source to null when no public link is available.
No empty link buttons are shown. Project notes use your own text.

NAVIGATION
The dock links to:
  #home         Pocket workspace and introduction
  #work         Projects and open-source contributions
  #about        Profile, education, skills, and achievements
  #playground   Terminal and sticker canvas

Back, Forward, reloads, and direct hash links work.
Left/Right arrows move focus within the dock. Enter follows a link.
Ctrl+K / Command+K opens quick navigation.
Native dialogs support Escape, focus trapping, and focus restoration.
Contact opens from Email or the dock's hello icon.

POCKET WORKSPACE
Run: plays a small build illustration.
Light: changes the screen between day and night.
About: opens the profile.
The build is a browser animation; no C++ compiler or remote server runs.

PLAYGROUND
Terminal commands: help, about, work, skills, contact, clear.
Unknown input is displayed as plain text. It never executes shell code.
The output is limited to 30 lines.
The illustrated sticker canvas now appears first in Playground.
It has seven original SVG designs: flower, coffee, cat, star, floppy disk,
heart, and plant. Click to add, or drag one onto the canvas or the page.
Keyboard: Tab to a sticker; arrows move; R turns; Delete/Backspace removes.
The local canvas holds 16 stickers. Reset clears it.
The terminal and local canvas do not save or transmit visitor input.

THE SITE-WIDE STICKER DESK
Use the visible Stickers button on any page (near the top right on phones).
Drag a sticker out of the drawer, or click one to add it to your desk.
The drawer gets out of the way during a drag. Stickers settle with a small
amount of momentum, and remain in place as you switch pages.
Undo reverses an add, move, rotation, removal, or clear. Clear desk removes
the current desk arrangement; Undo can restore it during the same visit.
The desk holds 24 stickers. Their kind, angle, and relative position are
saved only in localStorage (portfolio-desk-stickers-v1) on this browser.
No sticker data is sent anywhere. The Playground canvas stays separate.

FLUID MOTION
The device leans and settles in response to the pointer or a gentle drag.
It stays still when idle and stops following the pointer over its buttons.
The dock magnifies nearby icons with a damped spring response.
Page changes blend with a small amount of depth and blur using the native
View Transitions API. A local animation fallback works without that API.
The header, dock, and desk stickers remain stable through transitions.
Filtering work animates cards into their new positions.
Work cards use looser, offset paper compositions with softer shadows.
Motion off and the system reduced-motion preference remove these effects;
all navigation, sticker placement, and controls still work.

ACCESS AND PRIVACY
Motion preference is available in the footer and persists locally.
The system's reduced-motion setting takes priority.
There are no autoplay sounds, tracking, external fonts, runtime CDNs,
or server calls. Contact links open your email application.
Copy email uses the clipboard on supported browsers, with a selection
fallback if clipboard access is unavailable.
The live project demos and profile links open their own external sites.

FILES
index.html       Page and dialog markup.
content.js       All editable personal content.
styles.css       Responsive grid, typography, artwork, and device.
app.js           Navigation, rendering, dialogs, and browser toys.
fluid.js         Transitions, springs, and illustrated sticker interactions.
fluid.css        Motion, paper styling, dock, drawer, and sticker layouts.
assets/stickers/ Seven original local SVG illustrations.
assets/          Local fonts, resume, and preserved earlier assets.
foundation.js    Historical Phase 1 code; not loaded by this design.
assets/vendor/   Historical local dependencies; not loaded by this design.

The earlier Dribbble version is preserved in a separate checkpoint.
This redesign follows the user's newer Cindy Ly reference request.
It does not automatically implement later phases of the old prompt pack.


VERIFICATION — 30 NOVEMBER 2026
Chrome and Edge passed all four views at 320, 360, 390, 768, 1280, 1440,
and 1920 pixels, with no page overflow. Checked project filters and every
project dialog, Escape and focus return, quick navigation, pocket device
controls, clipboard copying, terminal commands and safe text handling,
sticker movement/deletion/reset, persisted motion settings, system reduced
motion, direct file opening, and the bundled PDF's exact content hash.
No observed page errors, console warnings, or external runtime requests.
A final 320/390 pixel check verified space between the profile collage
and its text after the mobile polish.


FLUID REVISION — 30 NOVEMBER 2026
This revision addresses the missing/discreet sticker feature and the rigid
spacing and transitions. The prior version is preserved separately.
The site still uses plain HTML/CSS/JavaScript with no framework or build.
Current packages: developer-portfolio.zip and developer-portfolio-fluid.zip.


FLUID REVISION VERIFICATION
Chrome and Edge: seven widths (320 to 1920), all four views, no overflow.
Checked desktop and touch sticker drag/drop, persistence, rotation, removal,
undo/reset, keyboard use after dragging, drawer fit on short screens,
rapid navigation, motion changes mid-transition, transition fallback,
project dialogs/filters, contact copying, resume integrity, file opening,
and reduced motion. No observed script errors or runtime external requests.
Personal content remains byte-for-byte unchanged from before this revision.
