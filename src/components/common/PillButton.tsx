import { Button, type ButtonProps } from '@chakra-ui/react'

/** The large dark button of the pages seen before logging in. */
export const PillButton = (props: ButtonProps) => (
  <Button
    h="52px"
    px="7"
    fontSize="md"
    borderRadius="full"
    bg="ink"
    color="white"
    _hover={{ bg: 'navy.soft' }}
    {...props}
  />
)
