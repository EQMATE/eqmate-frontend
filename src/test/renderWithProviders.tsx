import { QueryClientProvider } from '@tanstack/react-query'
import { render } from '@testing-library/react'
import type { ReactElement } from 'react'
import { MemoryRouter } from 'react-router-dom'
import { createQueryClient } from '../app/queryClient'

/** Renders with a fresh QueryClient and a MemoryRouter at `path` (or a history stack ending at its last entry). */
export function renderWithProviders(ui: ReactElement, path: string | string[] = '/') {
  const client = createQueryClient()
  client.setDefaultOptions({ queries: { retry: false } })
  return render(
    <QueryClientProvider client={client}>
      <MemoryRouter initialEntries={Array.isArray(path) ? path : [path]}>{ui}</MemoryRouter>
    </QueryClientProvider>,
  )
}
