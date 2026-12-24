import PageRouter from './routes/PageRouter.tsx'
import { Provider as ReduxProvider } from 'react-redux'

import { shouldRetry } from '@/api/request'
import { CrashBoundary } from '@/components/common/CrashScreen'
import { store } from '@/redux/store.ts'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { Provider as UIProvider } from '@/components/ui/provider.tsx'

// Offline, a page should say that it could not load. By default the library waits without a word.
const queryClient = new QueryClient({
  defaultOptions: {
    queries: { retry: shouldRetry, networkMode: 'always', refetchOnReconnect: true },
    mutations: { networkMode: 'always' },
  },
})

const App = () => {
  return (
    <QueryClientProvider client={queryClient}>
      <ReduxProvider store={store}>
        <UIProvider>
          <CrashBoundary>
            <PageRouter />
          </CrashBoundary>
        </UIProvider>
      </ReduxProvider>
    </QueryClientProvider>
  )
}

export default App
