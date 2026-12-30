import { createRoot } from 'react-dom/client'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { AppRouter } from './app/router'
import './index.css'
import './services/cloud'
const client = new QueryClient()
createRoot(document.getElementById('root')!).render(
  <QueryClientProvider client={client}><AppRouter /></QueryClientProvider>)
