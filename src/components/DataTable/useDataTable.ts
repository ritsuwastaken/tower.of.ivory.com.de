import { useFormatColumnName } from '@/hooks/useFormatColumnName'
import { SortConfig } from '@/utils/pagination'
import { updateSearchParams } from '@/utils/updateSearchParams'
import { useCatalogSearchParams } from '@/components/SearchParamsBoundary'
import {
  startTransition,
  addTransitionType,
  useCallback,
  useDeferredValue,
  useState,
} from 'react'

interface UseDataTableOptions {
  itemsPerPage?: number
  defaultColumnVisibility?: Record<string, boolean>
  columnLabels?: Record<string, string>
  onResetFilters?: () => void
}

export function useDataTable<T>({
  itemsPerPage = 50,
  defaultColumnVisibility = {},
  onResetFilters,
  columnLabels,
}: UseDataTableOptions = {}) {
  const formatColumnName = useFormatColumnName()
  const searchParams = useCatalogSearchParams()
  const searchTerm = searchParams.get('search') || ''
  const deferredSearchTerm = useDeferredValue(searchTerm)
  const currentPage = Math.max(
    1,
    parseInt(searchParams.get('page') || '1', 10) || 1,
  )
  const [sortConfig, setSortConfig] = useState<SortConfig<T>>({
    column: null,
    direction: 'asc',
  })
  const [columnVisibility, setColumnVisibility] = useState(
    defaultColumnVisibility,
  )

  const handleSort = (column: keyof T) => {
    startTransition(() => {
      addTransitionType('table-sort')
      setSortConfig((prev) => ({
        column,
        direction:
          prev.column === column && prev.direction === 'asc' ? 'desc' : 'asc',
      }))
    })
  }

  const handleColumnVisibilityChange = useCallback(
    (column: string, visible: boolean) => {
      setColumnVisibility((prev) => ({ ...prev, [column]: visible }))
    },
    [],
  )

  const handleViewModeChange = (mode: 'table' | 'grid') => {
    updateSearchParams((params) => params.set('view', mode))
  }

  const handlePageChange = (page: number) => {
    updateSearchParams((params) => {
      if (page > 1) params.set('page', String(page))
      else params.delete('page')
    })
  }

  const handleSearchChange = (value: string) => {
    updateSearchParams((params) => {
      if (value) params.set('search', value)
      else params.delete('search')
      params.delete('page')
    })
  }

  const handleResetFilters = () => {
    updateSearchParams((params) => {
      params.delete('search')
      params.delete('page')
    })
    setColumnVisibility(defaultColumnVisibility)
    onResetFilters?.()
  }

  const viewMode = useDeferredValue<'table' | 'grid'>(
    searchParams.get('view') === 'grid' ? 'grid' : 'table',
  )

  return {
    deferredSearchTerm,
    itemsPerPage,
    tableProps: {
      searchTerm,
      isSearchPending: searchTerm !== deferredSearchTerm,
      currentPage,
      sortConfig,
      columnVisibility,
      formatColumnName,
      columns: Object.entries(columnVisibility).map(([key, visible]) => ({
        key,
        visible,
        label:
          columnLabels?.[key] ?? (key === 'icon' ? '' : formatColumnName(key)),
      })),
      viewMode,
      onSort: handleSort,
      onColumnVisibilityChange: handleColumnVisibilityChange,
      onViewModeChange: handleViewModeChange,
      onPageChange: handlePageChange,
      onSearchChange: handleSearchChange,
      onResetFilters: handleResetFilters,
    },
  }
}
