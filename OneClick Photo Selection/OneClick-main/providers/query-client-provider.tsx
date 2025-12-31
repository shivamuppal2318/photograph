import { QueryClient, QueryClientProvider as QCP } from "@tanstack/react-query"
import { ReactQueryDevtools } from "@tanstack/react-query-devtools"

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 1000 * 60 * 5, // Data remains fresh for 5 minutes
      gcTime: 1000 * 60 * 30, // Cache is kept for 30 minutes
      retry: 1,
      refetchOnWindowFocus: false,
      refetchOnMount: false,
    },
  },
})

export default function QueryClientProvider({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <QCP client={queryClient}>
      {children}
      <ReactQueryDevtools initialIsOpen={false} />
    </QCP>
  )
}
