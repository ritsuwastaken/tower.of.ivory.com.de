'use client'

import { useCatalogSearchParams } from '@/components/SearchParamsBoundary'
import { useTranslation } from '@/hooks/useTranslation'
import { expLevels } from '@/utils/exp'
import { updateSearchParams } from '@/utils/updateSearchParams'
import { useState } from 'react'
import styled from 'styled-components'

function setParams(values: Record<string, string | number | undefined>) {
  updateSearchParams((params) => {
    for (const [key, value] of Object.entries(values)) {
      if (value) params.set(key, String(value))
      else params.delete(key)
    }
  })
}

export default function ExpPage() {
  const { t, language } = useTranslation()
  const params = useCatalogSearchParams()
  const [hoveredLevel, setHoveredLevel] = useState<number>()

  const findRow = (level: number | undefined) =>
    expLevels.find((row) => row.level === level)

  const first = findRow(Number(params.get('from')))
  const last = first && findRow(Number(params.get('to')))
  const end = first && (last ?? findRow(hoveredLevel))
  const [from, to] =
    first && end && end.level < first.level ? [end, first] : [first, end]
  const total = from && to && from !== to ? to.total - from.total : undefined

  const format = (value: number) => value.toLocaleString(language)

  const selectLevel = (level: number) => {
    if (!first || last) setParams({ from: level, to: undefined })
    else if (level === first.level) setParams({ from: undefined })
    else {
      setParams({
        from: Math.min(first.level, level),
        to: Math.max(first.level, level),
      })
    }
  }

  return (
    <Container>
      <Table onMouseLeave={() => setHoveredLevel(undefined)}>
        <thead>
          <tr>
            <th scope="col">{t('expPage.levelColumn')}</th>
            <th scope="col">{t('expPage.totalColumn')}</th>
            <th scope="col">{t('expPage.nextColumn')}</th>
          </tr>
        </thead>
        <tbody>
          {expLevels.map((row) => {
            const isEdge = row === from || row === to
            const isInRange =
              from && to && row.level > from.level && row.level < to.level
            return (
              <Row
                key={row.level}
                $selection={isEdge ? 'edge' : isInRange ? 'range' : undefined}
                onClick={() => selectLevel(row.level)}
                onMouseEnter={() => setHoveredLevel(row.level)}
              >
                <th scope="row">
                  <LevelButton
                    type="button"
                    aria-pressed={row === first || row === last}
                  >
                    {row.level}
                  </LevelButton>
                </th>
                <td>{format(row.total)}</td>
                <td>{row.need ? format(row.need) : '—'}</td>
              </Row>
            )
          })}
        </tbody>
      </Table>
      {total !== undefined && (
        <Total>
          {from?.level} → {to?.level}: <strong>{format(total)}</strong>
        </Total>
      )}
    </Container>
  )
}

const Container = styled.div`
  display: flex;
  flex-direction: column;
  gap: ${({ theme }) => theme.spacing.lg};
  background-color: ${({ theme }) => theme.colors.surface};
  border-radius: ${({ theme }) => theme.radii.panel};
  padding: ${({ theme }) => theme.spacing.lg};

  @media (max-width: ${({ theme }) => theme.breakpoints.table}) {
    padding: ${({ theme }) => theme.spacing.sm};
    border-radius: ${({ theme }) => theme.radii.control};
  }
`

const Table = styled.table`
  width: 100%;
  border-collapse: collapse;
  table-layout: fixed;

  th,
  td {
    padding: ${({ theme }) => theme.spacing.md};
    border-bottom: 1px solid ${({ theme }) => theme.colors.control};
    font-weight: normal;
    text-align: left;
  }

  thead th {
    color: ${({ theme }) => theme.colors.muted};
    vertical-align: bottom;
  }

  th:first-child {
    width: 15%;
  }

  @media (max-width: ${({ theme }) => theme.breakpoints.mobile}) {
    th,
    td {
      padding: ${({ theme }) => theme.spacing.sm}
        ${({ theme }) => theme.spacing.xs};
      font-size: ${({ theme }) => theme.typography.caption};
      overflow-wrap: anywhere;
    }

    th:first-child {
      width: 20%;
    }
  }
`

const Row = styled.tr<{ $selection?: 'edge' | 'range' }>`
  background-color: ${({ theme, $selection }) =>
    $selection === 'edge'
      ? theme.colors.active
      : $selection === 'range'
        ? theme.colors.control
        : 'transparent'};
  cursor: pointer;
  user-select: none;

  &:hover {
    background-color: ${({ theme, $selection }) =>
      $selection === 'edge' ? theme.colors.active : theme.colors.hover};
  }
`

const LevelButton = styled.button`
  border: none;
  background: none;
  color: inherit;
  cursor: inherit;
`

const Total = styled.output`
  position: fixed;
  bottom: max(${({ theme }) => theme.spacing.lg}, env(safe-area-inset-bottom));
  left: 50%;
  translate: -50%;
  padding: ${({ theme }) => theme.spacing.md} ${({ theme }) => theme.spacing.lg};
  border: 1px solid ${({ theme }) => theme.colors.focus};
  border-radius: ${({ theme }) => theme.radii.panel};
  background-color: ${({ theme }) => theme.colors.control};
  font-size: ${({ theme }) => theme.typography.heading};
  white-space: nowrap;
  pointer-events: none;
`
