# Active Context

## Current Focus

- Ensuring all dialog components use the `open` prop for visibility
- All server mutations use the custom `useMutation` hook for consistency and toast handling

## Recent Changes

- Refactored `RenameFlipbookDialog` and `CreateFlipbookDialog` to use `open` instead of `isOpen`
- Updated usages in `AlbumFlipbooks` to match the new prop naming
- Verified that mutation integration uses the custom hook everywhere

## Next Steps

- Audit remaining dialogs and mutation usages for consistency
- Continue documenting and enforcing these patterns as new features are added
