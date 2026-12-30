# Home page sections

Each home page section lives in its own Astro component in this directory.
`src/pages/index.astro` only assembles these sections inside `BaseLayout`.
The `/kontakt/` page uses separate sections in `src/components/contact` and the
shared header/footer. `ContactForm.astro` contains the supplied intake questions
and consent text. Native POST submits via FormSubmit to futurewebstudio@gmail.com.
The recipient must activate FormSubmit through its confirmation email before
delivery can be considered live. CAPTCHA is left enabled; a honeypot is included.
Selected rooms are combined into one field before POST. The button is enabled
after validation initializes. Browser checks intercept the POST locally and do
not send test emails or prove inbox delivery.
Room selection requires at least one checkbox; other required fields use native
validation. No responses are persisted in browser storage.
The form has four steps controlled by `src/scripts/contact-form.ts`: contact
details, service, rooms, and expectations/consent. Only one panel is visible;
hidden inputs remain enabled so the final POST contains every answer. Next and
Enter validate the current step, Back retains values, and final submission
revalidates every panel, revealing any earlier invalid field before focusing it.
The form shell has a fixed height (48rem mobile, 46rem from sm); only the middle
viewport scrolls. Progress and actions remain in place. GSAP fades/slides between
panels, locks navigation during the transition, and makes panels inert until the
entrance finishes. Reduced motion switches steps immediately. The final POST
still includes all enabled fields, including answers from hidden steps.
The routes `/o-mnie/`, `/oferta/`, `/jak-pracuje/` and `/inspiracje/` use
`InnerLayout` and `PageIntro`, composing existing section components plus the
separate `InspirationNotes` section. Header routes live in `src/data/site.ts`.
The current page is marked with `aria-current`. Service links lead to specific
offer details or the first-step section, while old homepage anchors still exist.

`BaseLayout` uses Barba.js (`@barba/core`), not Astro ClientRouter. The page slot
is a Barba container; the curtain stays outside it. GSAP covers the old page in
450 ms and reveals the new one in 650 ms. `src/scripts/page-transitions.ts`
centrally initializes every interactive feature, including when a visitor
starts on a subpage. Do not rely on scripts in fetched HTML being re-executed.
The runtime updates titles, focus, route announcements and scroll positions.
Failed navigation clears the curtain. Reduced motion disables the transition.
Entrance animations skip reduced motion, hash links and restored scroll positions.
Menu, form and marquee clean up on `simplify:before-leave`, then initialize
again in Barba enter. Keep this lifecycle when adding interactive components.

The home page follows the supplied reference layout, with Polish decluttering content.
Header, hero, introduction, services, process, small steps, everyday life, inspiration,
focus, offer, wide image, manifesto, about, contact and footer each have a separate file.
Shared presentation components are in `src/components/shared`.
`VideoFrame.astro` uses user-provided clips from `public/video` with extracted
WebP posters. Videos autoplay muted and loop inline without native controls,
using a 4:5 crop and metadata preload. Focus is no longer mounted on the homepage.
Original source videos and replaced photos are preserved.
All component styling uses Tailwind utility classes, including responsive states,
hover, focus, menu visibility and the detached gallery. `src/styles/global.css`
contains only imports and the Tailwind `@theme` palette and font configuration.
Do not add component CSS blocks or `@apply` wrappers. The gallery updates only
two numeric CSS custom properties at runtime for its continuous curved animation;
Tailwind utilities consume those values.

The home marquee is implemented in `src/scripts/home-motion.ts`.
Shared photo/video parallax lives in `src/scripts/parallax.ts`, initialized on
every Barba enter and cleaned up before swaps by `page-transitions.ts`.
The home pause button broadcasts `simplify:motion-pause` to the shared effects.
On each page, `src/scripts/reveals.ts` uses one IntersectionObserver to animate
visible content once. Use `data-reveal` to group related elements into one entrance.
The observer releases each target on entry. GSAP only changes opacity and transforms,
and the content stays visible when scripts are unavailable or motion is reduced.
The hero headline loops left at 48 px/s (32 px/s on mobile). Its visual copies
are hidden from assistive technology; the H1 exposes one complete sentence.
Images inside `data-parallax-frame` use `data-parallax-image` for subtle scroll
motion with enough overscan to prevent empty edges. Logos and inline decorative
thumbnails remain stationary. The hero pause button stops both effects, and
`prefers-reduced-motion` restores a static layout. Without JavaScript, the text
and photos remain visible. Static layout and clipping are still Tailwind-only;
GSAP controls runtime transforms.
The supplied Instagram bio informs the copy. Contact links use the real Instagram
profile in `src/data/site.ts`; the page does not claim unverified client reviews,
credentials, prices, locations or availability.

`GallerySection.astro` is intentionally disconnected from the home page, but preserved
with its script, Tailwind classes, data and images for future reuse. It contains the gallery markup, carousel controls and modal.
Edit photo captions and alternative text in `src/data/gallery.ts`; images live in `public/images/gallery`.
The current images are demonstration photos from Unsplash, not the original photos in the reference.

Source image IDs (https://images.unsplash.com/photo-ID):
- meadow: 1510798831971-661eb04b3739
- cabin: 1449158743715-0a90ebb6d2d8
- snow: 1418985991508-e47386d96a71
- forest: 1441974231531-c6227db76b6e
- outdoors: 1448375240586-882707db888b
- interior: 1449247709967-d4461a6a6103
- lake: 1470770841072-f978cf4d019e

Home page photos are illustrative Unsplash images, not Kasia's own projects or
photos downloaded from Instagram. Sources (https://images.unsplash.com/photo-ID):
- living-room: 1600210492486-724fe5c67fb0
- closet: 1595428774223-ef52624120d2
- clothes: 1489987707025-afc232f7ea0f
- kitchen: 1556912172-45b7abe8b7e1
- detail: 1494438639946-1ebd1d20bf85
- linen: 1631679706909-1844bbd07221
- bedroom: 1616486338812-3dadae4b4ace
- wardrobe (kitchen image): 1484154218962-a197022b5858
- interior: 1600607687920-4e2a09cf159d

Manrope Variable is served locally via `@fontsource-variable/manrope` (SIL OFL).
