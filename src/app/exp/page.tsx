import ExpPage from '@/components/ExpPage'
import { SearchParamsBoundary } from '@/components/SearchParamsBoundary'

export const metadata = { title: 'Exp Table' }

export default function Page() {
  return (
    <SearchParamsBoundary>
      <ExpPage />
    </SearchParamsBoundary>
  )
}
