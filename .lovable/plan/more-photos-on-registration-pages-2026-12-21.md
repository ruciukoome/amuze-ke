# More photos on registration pages

## What staff and visitors get

- Every registration page editor gets a "More Photos" section: Camps (Easter, Summer, End Year, Mid-Term, Day Camps), Homeschooling, Weekend Tamasha, Little Forest Explorers, Experiences, Team Building, Parties and School Adventures.
- Staff add photos by uploading from their device or picking from the existing photo library, add a short description for each, reorder them and remove them.
- On the public page the photos appear under the main picture in an automatic mosaic: tall and wide photos are arranged by their shape, with no column setting to manage.
- Tapping a photo opens it large, with next and previous arrows, swipe on phones, a photo counter, the description as a caption, and close by button, tapping outside or the Esc key.
- A page with no extra photos looks exactly as it does today.

## What stays the same

- The main picture or video on each page, the two-column layout, colours, fonts, rounded corners and the booking form itself.
- Weekend Tamasha's existing extra photos are kept and move into the new mosaic; its paste-an-address fields are replaced by the upload and library picker (pasted addresses already saved keep working).
- No change to bookings, prices or emails.

## Build steps

1. Shared mosaic and enlarged-photo viewer, used by every page.
2. Shared "More Photos" control for the editors, reusing the existing uploader and photo library (images only).
3. Add the saved photo list to each page's settings, defaulting to empty so existing saved pages are unaffected.
4. Place the mosaic under the main picture on each public page and the control in each editor.
5. Tests for the photo-list rules, then a preview check on desktop and phone: add photos in an editor, see the mosaic, open, move between and close photos.

## Technical details

- `src/lib/pagePhotos.ts`: `PagePhoto { url, alt }`, `normalizePagePhotos` (drops rows without a URL, trims, caps the list at 24), reorder helpers; unit tests beside the existing tests.
- `src/components/content/PhotoMosaic.tsx`: CSS-columns masonry (`columns-2 sm:columns-3`, `break-inside-avoid`, natural aspect ratio, `rounded-2xl`, lazy loading, existing hover styling, semantic tokens only); each photo is a button with an accessible name.
- `src/components/content/PhotoLightbox.tsx`: built on the existing `Dialog` and `carousel` components; keyboard arrows, focus trap and Esc come from Dialog.
- `src/components/portals/marketing/editors/PagePhotosEditor.tsx`: multi-file upload to the `page-media` bucket under `images/`, `MediaLibrary` with its image-only filter, HEIC and 25 MB checks matching `MediaUploader`.
- Config: add `gallery: PagePhoto[]` to `useHomeschoolingPageConfig`, `useLittleForestConfig`, `useKenyanExperiencesPageConfig`, `useTeamBuildingPageConfig`, `usePartiesPageConfig`, `useExperiencePageConfig` (School Adventures) and `useCampPageConfig`; `useWeekendTamashaConfig` already has it. Stored inside each page's existing saved content, so no database change.
- Public pages: `HomeschoolingProgram`, `LittleForestProgram`, `KenyanExperiencesProgram`, `TeamBuildingProgram`, `PartiesInformation`, `SchoolExperienceProgram`, `WeekendTamashaProgram` (replaces its plain grid) and the five camp pages.
- Editors: `HomeschoolingPageEditor`, `LittleForestEditor`, `KenyanExperiencesPageEditor`, `TeamBuildingEditor`, `PartiesPageEditor`, `SchoolAdventuresPageEditor`, `WeekendTamashaEditor`, `CampPageEditor`.
- Team Building and Parties: confirm the `contentVersion` rule for older saves keeps the new photo list alongside the main picture.
- Day Camps stays hidden; it only receives the shared block so it matches when re-enabled.

## Optional ideas

- A choice of fixed column layouts per page, if the automatic mosaic ever feels too loose.
- Videos in the extra-photo list.
