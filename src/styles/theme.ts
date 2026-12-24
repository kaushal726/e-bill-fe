import { createSystem, defaultConfig, defineConfig, defineRecipe } from '@chakra-ui/react'

const FONT_STACK = `'Inter', system-ui, -apple-system, 'Segoe UI', sans-serif`
/** Very large type on the landing page. */
const DISPLAY_FONT_STACK = `'Gabarito', 'Inter', system-ui, sans-serif`

const buttonRecipe = defineRecipe({
  base: {
    fontWeight: '600',
    borderRadius: '12px',
    cursor: 'pointer',
    transitionProperty: 'background, border-color, color',
    transitionDuration: '120ms',
    _focusVisible: { outline: '2px solid', outlineColor: 'accent', outlineOffset: '2px' },
    _disabled: { opacity: 0.5, cursor: 'not-allowed' },
  },
  variants: {
    variant: {
      solid: { bg: 'accent', color: 'white', _hover: { bg: 'accent.strong' } },
      outline: {
        bg: 'surface',
        color: 'ink',
        borderWidth: '1px',
        borderColor: 'line.strong',
        _hover: { bg: 'surface.muted' },
      },
      ghost: {
        bg: 'transparent',
        color: 'ink.soft',
        _hover: { bg: 'surface.muted', color: 'ink' },
      },
    },
  },
})

const config = defineConfig({
  globalCss: {
    'html, body, #root': {
      height: '100%',
      margin: 0,
      padding: 0,
      color: 'ink',
      background: 'canvas',
    },
    body: { fontFamily: 'body' },
  },
  theme: {
    keyframes: {
      riseIn: {
        from: { opacity: 0, transform: 'translateY(5px)' },
        to: { opacity: 1, transform: 'none' },
      },
    },
    tokens: {
      // The library's own values are up to three times longer.
      durations: {
        moderate: { value: '120ms' },
        slow: { value: '140ms' },
        slower: { value: '160ms' },
        slowest: { value: '180ms' },
      },
      animations: { riseIn: { value: 'riseIn 130ms ease-out' } },
      fonts: {
        body: { value: FONT_STACK },
        heading: { value: FONT_STACK },
        display: { value: DISPLAY_FONT_STACK },
      },
    },
    semanticTokens: {
      colors: {
        canvas: { value: '#F3F5F9' },
        surface: {
          DEFAULT: { value: '#FFFFFF' },
          muted: { value: '#F6F8FB' },
          sunken: { value: '#EBEFF5' },
        },
        line: { DEFAULT: { value: '#E6EAF1' }, strong: { value: '#D3DAE5' } },
        ink: {
          DEFAULT: { value: '#0F172A' },
          soft: { value: '#475569' },
          muted: { value: '#64748B' },
        },
        accent: {
          DEFAULT: { value: '#0F766E' },
          strong: { value: '#0B5D57' },
          soft: { value: '#E3F3F1' },
          text: { value: '#0F766E' },
        },
        navy: { DEFAULT: { value: '#0F172A' }, soft: { value: '#1E293B' } },
        warm: { DEFAULT: { value: '#EA580C' }, soft: { value: '#FFF1E6' } },
        good: { DEFAULT: { value: '#16825D' }, soft: { value: '#E6F4EE' } },
        warn: { DEFAULT: { value: '#A05A00' }, soft: { value: '#FDF1DF' } },
        bad: {
          DEFAULT: { value: '#C8372D' },
          strong: { value: '#A92C23' },
          soft: { value: '#FCEBEA' },
        },
      },
    },
    recipes: { button: buttonRecipe },
  },
})

export const system = createSystem(defaultConfig, config)
