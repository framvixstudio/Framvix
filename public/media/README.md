# FRAMVIX media assets

## Existing preview media

Files in `placeholders/` are development visual studies. They are not a statement that the photographs are commissioned FRAMVIX client work. The immersive homepage currently uses 11 available still images from this directory.

## Infinite wedding dive — production asset requirements

The homepage renderer reads its ordered scene list from `src/data/infiniteStory.ts`.

To produce the mathematically seamless version of the infinite nested-photo dive, prepare an approved set of 33 square master images:

1. Each master must contain the following scene in its exact centre.
2. The next scene must occupy exactly the central 50% of the current image's width and height.
3. The embedded next scene must be pixel-identical to that scene's own master image.
4. Scene 33 must contain scene 1 in the same exact relationship.
5. Keep the same colour profile and avoid resampling differences between the embedded version and the standalone master.

A normal set of 33 unrelated photographs is not sufficient for pixel-perfect handovers. The shader softens the frame edges for a pleasant preview, but only correctly nested source masters can make every handover truly invisible.

Recommended production delivery:
- Square WebP masters at 2048 px and 4096 px.
- 512 px thumbnails for cards and early loading.
- Optimised 1024 px intermediate assets for mobile and slower connections.
- A matching ordered manifest with alt text, chapter, title and caption.
- Written approval for every photograph used publicly.

Do not replace these previews with unapproved client photographs.
