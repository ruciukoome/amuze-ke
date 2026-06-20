## Banner: height purpose + font choices

### Why "Height" exists
The Height slider controls the banner's `min-height` (e.g. 320–720px). It changes how tall the banner appears on the **published blog page**, not in the editor preview — which is why your submitted banner looked the same regardless of value. The preview pane is also fixed-size, so dragging the slider doesn't visibly change it there.

Two fixes for this:
1. Make the dialog **preview reflect the chosen height** live (scale the preview's min-height to the slider value, capped to fit the dialog).
2. Add a small helper text under the slider: "Controls banner height on the published post."

If you'd rather drop the control entirely, we can remove it and ship a single sensible default (e.g. 480px). Let me know which you prefer.

### Font choices for heading + subtext
Add two new selectors in the banner dialog:
- **Heading font** (dropdown) + **Heading size** (slider or preset: M/L/XL/2XL)
- **Subtext font** (dropdown) + **Subtext size** (preset: S/M/L)

Font list reuses the same whitelist already registered for the editor (Inter, Playfair Display, Merriweather, Lora, Poppins, Montserrat, Oswald, Raleway, Georgia, etc.) so output stays consistent with the rest of the post.

### Technical notes
- Extend `BannerBlot`'s `__bannerData` with `headingFont`, `headingSize`, `subFont`, `subSize`.
- Apply via inline `style="font-family: '<font>'; font-size: <px>"` on the `<h2>` and `<p>` so it survives sanitize (style already allowed).
- Update `saveBanner`, `editExistingBanner`, and the live preview to read/write these fields.
- Update preview container `min-height` binding so the Height slider is visible in the dialog.
- No changes to `sanitize.ts` needed (style + font-family already permitted).

### Files to change
- `src/components/portals/marketing/editors/CreativeBlogEditor.tsx` (only)
