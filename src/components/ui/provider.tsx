import { ChakraProvider } from '@chakra-ui/react'
import { ThemeProvider } from 'next-themes'
import type { ReactNode } from 'react'
import { system } from '@/styles/theme'

export function Provider({ children }: { children: ReactNode }) {
  return (
    // The app has one light look. Forcing it stops a saved dark setting from mixing in.
    <ThemeProvider attribute="class" forcedTheme="light">
      <ChakraProvider value={system}>{children}</ChakraProvider>
    </ThemeProvider>
  )
}
