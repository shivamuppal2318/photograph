# Tech Context

## Technologies Used

- React (function components, hooks)
- TanStack Query for data fetching and mutation management
- Custom hooks (e.g., useMutation, use-toast)
- Supabase for backend data and storage
- Lucide-react for icons
- Tailwind CSS for styling

## Development Setup

- All dialogs and modals use the `open` and `onOpenChange` props
- All server mutations are integrated via the custom `useMutation` hook
- Toast notifications are handled globally via hooks

## Technical Constraints

- No manual toast handling in mutation consumers
- All dialog visibility must be controlled via the `open` prop
- Consistent prop naming and mutation patterns are required for maintainability
