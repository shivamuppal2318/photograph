# System Patterns

## Dialog Visibility Pattern

- All dialog components must use the `open` prop (not `isOpen`) to control visibility.
- The `onOpenChange` prop is used for state updates.
- This ensures consistency across the codebase and prevents bugs where dialogs do not open or close as expected.

## Mutation Integration Pattern

- All server mutations (create, update, delete) must use the custom `useMutation` hook from `hooks/useMutation.ts`.
- This hook provides built-in toast notifications for success and error states, reducing boilerplate and ensuring a consistent user experience.
- Manual toast handling in mutation consumers is discouraged, as the hook handles it globally.

## Rationale

- These patterns reduce the risk of prop mismatches and inconsistent feedback, making the UI more reliable and maintainable.
- They also make it easier for new contributors to follow established conventions.
