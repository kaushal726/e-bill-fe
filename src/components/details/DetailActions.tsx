import { Button, IconButton } from '@chakra-ui/react'
import { Pencil, Trash2 } from 'lucide-react'

export const EditButton = ({ onClick }: { onClick: () => void }) => (
  <Button variant="outline" onClick={onClick}>
    <Pencil size={15} aria-hidden /> Edit
  </Button>
)

export const DeleteButton = ({ onClick }: { onClick: () => void }) => (
  <IconButton
    aria-label="Delete"
    variant="outline"
    color="bad"
    minW="44px"
    mr="auto"
    onClick={onClick}
  >
    <Trash2 size={16} />
  </IconButton>
)
