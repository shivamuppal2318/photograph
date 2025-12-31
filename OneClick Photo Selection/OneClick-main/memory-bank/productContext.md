# Product Context

The Photo Selection Platform exists to streamline the process of managing and sharing photo albums and flipbooks for photographers, labs, and their clients. The platform solves the following problems:

- Inconsistent user experience across dialogs and actions
- Error-prone server communication and feedback
- Difficulty in scaling and maintaining UI components

How it should work:

- All dialogs (create, rename, delete) for flipbooks and albums should behave consistently, using the `open` prop for visibility and `onOpenChange` for state updates.
- All server mutations (create, update, delete) should use the custom `useMutation` hook, which provides built-in toast notifications for success and error states.

User experience goals:

- Users should always receive clear feedback for their actions
- Dialogs should open and close reliably, with no prop mismatches
- The UI should be intuitive and predictable, reducing user error
