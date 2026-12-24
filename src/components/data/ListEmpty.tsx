import { Button } from '@chakra-ui/react'
import type { LucideIcon } from 'lucide-react'
import { EmptyState } from './States'

type ListEmptyProps = {
  icon: LucideIcon
  hasFilters: boolean
  onClear: () => void
  title: string
  text?: string
  actionLabel?: string
  onAction?: () => void
}

/** Two cases: the filters match nothing, or there is nothing saved yet. */
export const ListEmpty = ({
  icon,
  hasFilters,
  onClear,
  title,
  text,
  actionLabel,
  onAction,
}: ListEmptyProps) =>
  hasFilters ? (
    <EmptyState
      icon={icon}
      title="Nothing matches"
      text="Try another word or remove a filter."
      action={
        <Button variant="outline" h="44px" onClick={onClear}>
          Clear filters
        </Button>
      }
    />
  ) : (
    <EmptyState
      icon={icon}
      title={title}
      text={text}
      action={
        actionLabel && (
          <Button h="44px" onClick={onAction}>
            {actionLabel}
          </Button>
        )
      }
    />
  )
