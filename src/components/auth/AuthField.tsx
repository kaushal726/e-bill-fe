import { Box, Field, IconButton, Input } from '@chakra-ui/react'
import { Eye, EyeOff } from 'lucide-react'
import { useState } from 'react'

/** Browsers paint saved logins pale blue. This keeps the field's own colour. */
const AUTOFILL_STYLE = {
  '&:-webkit-autofill, &:-webkit-autofill:hover, &:-webkit-autofill:focus': {
    WebkitTextFillColor: 'var(--chakra-colors-ink)',
    transition: 'background-color 9999s',
  },
}

type AuthFieldProps = {
  label: string
  value: string
  error?: string
  type?: 'text' | 'email' | 'password'
  autoComplete: string
  maxLength?: number
  onChange: (value: string) => void
}

/** A large filled field with its label inside, for the pages seen before logging in. */
export const AuthField = ({ label, error, type = 'text', onChange, ...input }: AuthFieldProps) => {
  const [isShown, setIsShown] = useState(false)
  const isPassword = type === 'password'
  const EyeIcon = isShown ? EyeOff : Eye

  return (
    <Field.Root invalid={!!error} gap="1.5">
      <Box
        position="relative"
        w="full"
        bg="canvas"
        borderRadius="18px"
        borderWidth="2px"
        borderColor={error ? 'bad' : 'transparent'}
        _focusWithin={{ borderColor: 'ink', bg: 'white' }}
      >
        <Field.Label
          position="absolute"
          top="11px"
          left="4"
          fontSize="13px"
          fontWeight="600"
          color="ink.soft"
          pointerEvents="none"
        >
          {label}
        </Field.Label>
        <Input
          {...input}
          type={isPassword && isShown ? 'text' : type}
          onChange={(event) => onChange(event.target.value)}
          h="70px"
          pt="26px"
          pb="6px"
          pl="4"
          pr={isPassword ? '60px' : '4'}
          bg="transparent"
          border="none"
          borderRadius="16px"
          outline="none"
          fontSize="18px"
          fontWeight="600"
          color="ink"
          css={AUTOFILL_STYLE}
        />
        {isPassword && (
          <IconButton
            aria-label={isShown ? 'Hide password' : 'Show password'}
            variant="ghost"
            position="absolute"
            right="2"
            top="11px"
            boxSize="44px"
            minW="44px"
            color="ink"
            onClick={() => setIsShown(!isShown)}
          >
            <EyeIcon size={20} />
          </IconButton>
        )}
      </Box>
      <Field.ErrorText fontWeight="500">{error}</Field.ErrorText>
    </Field.Root>
  )
}
