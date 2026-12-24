import { chakra, type HTMLChakraProps } from '@chakra-ui/react'

/** The five folded planes of the Axiom mark and their shades. */
const PLANES = [
  { points: '21,47 75,1 63,65', fill: '#aeb5c0' },
  { points: '75,1 63,65 126,102', fill: '#263244' },
  { points: '21,47 0,102 29,66', fill: '#596374' },
  { points: '21,47 29,66 63,65', fill: '#111a28' },
  { points: '29,66 63,65 0,102', fill: '#394455' },
]

export const AxiomMark = (props: HTMLChakraProps<'svg'>) => (
  <chakra.svg viewBox="0 0 126 103" aria-hidden {...props}>
    {PLANES.map(({ points, fill }) => (
      <polygon key={points} points={points} fill={fill} />
    ))}
  </chakra.svg>
)
