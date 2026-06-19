# Creative Blog Editor — Fixes

All changes are scoped to `src/components/portals/marketing/editors/CreativeBlogEditor.tsx`. No design system, color, or unrelated component changes.

## 1. Banner dialog is not scrollable
On small viewports (e.g. 1267×639) the dialog overflows and the lower fields (Overlay, Height, Insert button) get cut off.

- Change `DialogContent` to `max-w-3xl max-h-[90vh] flex flex-col p-0`.
- Wrap the two-column body in a `<div className="flex-1 overflow-y-auto px-6 py-4">…</div>`.
- Keep `DialogHeader` (px-6 pt-6) and `DialogFooter` (px-6 pb-6 border-t) outside the scroll area so they remain pinned.

## 2. Inserted banner disappears after "Insert banner"
Root cause: Quill's whitelist strips the raw `<div class="blog-banner" style="…">` block on the next `onChange`, so the banner vanishes from the editor even though preview looked fine.

Fix: register a custom Quill block-embed blot for banners, then insert it through Quill's API instead of dangerouslyPasteHTML.

```ts
const BlockEmbed = Quill.import('blots/block/embed') as any;
class BannerBlot extends BlockEmbed {
  static blotName = 'blogBanner';
  static tagName  = 'div';
  static className = 'blog-banner';
  static create(value: BannerData) {
    const node = super.create();
    node.setAttribute('data-banner', '1');
    node.setAttribute('contenteditable', 'false');
    node.innerHTML = renderBannerInner(value);     // overlay + heading + sub
    applyBannerStyle(node, value);                  // bg, min-height, flex
    (node as any).__bannerData = value;             // round-trip for edit
    return node;
  }
  static value(node: HTMLElement) { return (node as any).__bannerData; }
}
Quill.register(BannerBlot, true);
```

- Add `'blogBanner'` to the `formats` array.
- Replace `editor.clipboard.dangerouslyPasteHTML(...)` with `editor.insertEmbed(range.index, 'blogBanner', data, 'user')` followed by `editor.insertText(range.index + 1, '\n')`.
- Update `saveBanner` (edit path) to also use `insertEmbed` after deleting the old blot via `editor.deleteText(blotIndex, 1)` (looked up with `Quill.find(bannerEditing)` + `editor.getIndex`).
- Update `editExistingBanner` to read `__bannerData` from the node when present (fall back to current style-parsing for legacy banners).

## 3. Selected image needs resize / delete / adjust
Today only a small S/M/L width preset bar appears.

- Keep the existing align + caption buttons, and add to the same selected-image toolbar:
  - **Width slider** 20–100% bound to `selectedImg.style.width` (live), so the user can size precisely instead of only S/M/L.
  - **Replace** button → opens `MediaLibrary` (`setLibrary('inline')` with a "replace mode" flag) or file picker; swaps `selectedImg.src`.
  - **Alt text** button → prompts and sets `alt`.
  - **Delete** button (`Trash2` icon) → removes the image (or its wrapping `<figure>`) and calls `onChange(editor.root.innerHTML)`.
- All actions go through the existing `applyImageStyle` / direct DOM mutation pattern and call `onChange` so Quill state stays in sync.

## 4. More fonts and sizes
Quill ships with a tiny default font/size whitelist, which is why the dropdowns are nearly empty.

- Register a font whitelist:
  - `Inter`, `Georgia`, `Merriweather`, `Playfair Display`, `Lora`, `Source Serif`, `Poppins`, `Montserrat`, `Roboto`, `Open Sans`, `Nunito`, `Lato`, `Oswald`, `Raleway`, `Courier New`, `Monospace`.
  - `const Font = Quill.import('formats/font'); Font.whitelist = [...slugs]; Quill.register(Font, true);`
  - Add matching `.ql-font-<slug>` CSS (scoped, inline `<style>` injected once at module load — no edits to `index.css` per project rules) and corresponding `.ql-picker-label[data-value=…]::before` labels so the dropdown shows the names.
  - Load the non-system families via a single Google Fonts `<link>` appended once on mount.
- Register a size whitelist using explicit pixel sizes:
  - `['10px','12px','14px','16px','18px','20px','24px','28px','32px','40px','48px','64px']`
  - `const Size = Quill.import('attributors/style/size'); Size.whitelist = […]; Quill.register(Size, true);`
  - Replace `[{ size: ['small', false, 'large', 'huge'] }]` in the toolbar with `[{ size: Size.whitelist }]` and inject CSS labels for each value.

## Technical notes
- All Quill registrations are guarded with an `if (!(<Blot>).__lov_registered)` flag like the existing Image patch to survive Vite HMR.
- No schema, no backend, no other components touched.
- Verification: open Marketing → Blog editor at 1267×639, insert a banner (must appear inline and re-open via double-click), upload an image and use slider/replace/delete, switch fonts/sizes from the toolbar.
