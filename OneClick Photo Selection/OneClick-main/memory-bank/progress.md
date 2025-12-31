# Progress

## What Works

- Flipbook dialogs (create, rename, delete) now use the `open` prop for visibility
- All flipbook mutations use the custom `useMutation` hook for server actions and toast handling
- UI feedback is consistent and reliable for flipbook actions

## What's Left to Build

- Audit and refactor any remaining dialogs and mutation usages in the app to follow the same patterns
- Continue to enforce and document these conventions as new features are added

## Current Status

- Dialog and mutation patterns are consistent for flipbook-related features
- No known issues with dialog visibility or mutation feedback in the flipbook flow

## Known Issues

- Other parts of the app may still use legacy patterns (e.g., `isOpen` or manual mutation handling)
- Ongoing need to review and update as the codebase evolves
