# Project Brief

This project is a Photo Selection Platform designed to allow users (such as photographers, labs, and admins) to manage, share, and interact with photo albums and flipbooks. The platform emphasizes:

- Consistent, modern UI/UX patterns across all dialogs and components
- Robust integration with server actions using a custom mutation hook
- Clear, maintainable code and prop naming conventions
- Scalable architecture for future features

Core requirements:

- Users can create, rename, and delete flipbooks within albums
- All dialog components must use the `open` prop for visibility control
- All server mutations must use the custom `useMutation` hook for consistency and toast handling
- The system should be easy to extend for additional media types and user roles
