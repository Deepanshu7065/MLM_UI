import './index.css'
import { StrictMode } from 'react'
import { isAxiosError } from 'axios'
import ReactDOM from 'react-dom/client'
import { RouterProvider, createRouter } from '@tanstack/react-router'
import { routeTree } from './routeTree.gen'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { ThemeProvider } from './theme/ThemeProvider'
import { NotFound, PageError } from './components/Layout/NotFound'
import { SocketProvider } from './context/SocketProvider'
import { Toaster } from 'sonner'
import { reloadOnMissingFiles } from './lib/freshPage'

reloadOnMissingFiles()



const router = createRouter({
    routeTree,
    scrollRestoration: true,
    defaultNotFoundComponent: NotFound,
    defaultErrorComponent: PageError,
})

declare module '@tanstack/react-router' {
    interface Register {
        router: typeof router
    }
}

// Render the app
export const queryClient = new QueryClient({
    defaultOptions: {
        queries: {
            // Phones often lose the connection for a moment. An answer from the server is not asked again.
            retry: (failures, error) => failures < 3 && isAxiosError(error) && !error.response,
        },
    }
});


const rootElement = document.getElementById('root')!
if (!rootElement.innerHTML) {
    const root = ReactDOM.createRoot(rootElement)
    root.render(
        <StrictMode>
            <ThemeProvider>
                <SocketProvider>
                    <QueryClientProvider client={queryClient}>
                        <RouterProvider router={router} />
                        <Toaster position="top-center" richColors />
                        {/* <GlobalModal /> */}
                    </QueryClientProvider>
                </SocketProvider>
            </ThemeProvider>
        </StrictMode>,
    )
}