import { Accordion, Grid } from '@chakra-ui/react'
import { Plus } from 'lucide-react'
import { PAINT } from '@/styles/paint'
import { Heading, Panel } from './parts'

const QUESTIONS = [
  {
    question: 'Do I have to install anything?',
    answer: 'No. It opens in the browser of your phone, tablet or computer.',
  },
  {
    question: 'Can I use it on my phone and computer both?',
    answer: 'Yes. Log in on both and you see the same bills, stock and dues.',
  },
  {
    question: 'Can I send the bill on WhatsApp?',
    answer: 'Yes. On your phone, open the bill, press Share and pick WhatsApp. It goes as a PDF.',
  },
  {
    question: 'I already have my products in Excel. Do I type them again?',
    answer: 'No. You can bring products, customers, suppliers and staff from an Excel file.',
  },
  {
    question: 'Can I make a bill without GST?',
    answer: 'Yes. Set the GST to 0 on that product or on that bill.',
  },
  {
    question: 'Does it need internet?',
    answer: 'Yes, you need internet to make bills and see your reports.',
  },
]

export const Questions = () => (
  <Panel id="questions" bg={PAINT.beige} color="ink">
    <Grid
      gap={{ base: '6', lg: '12' }}
      templateColumns={{ base: 'minmax(0, 1fr)', lg: 'minmax(0, 0.7fr) minmax(0, 1fr)' }}
    >
      <Heading>Questions shops ask.</Heading>
      <Accordion.Root collapsible defaultValue={[QUESTIONS[0].question]} variant="plain">
        {QUESTIONS.map(({ question, answer }) => (
          <Accordion.Item
            key={question}
            value={question}
            borderBottomWidth="1px"
            borderColor="line.strong"
          >
            <Accordion.ItemTrigger
              py="5"
              cursor="pointer"
              justifyContent="space-between"
              fontSize={{ base: 'lg', lg: 'xl' }}
              fontWeight="600"
              textAlign="left"
            >
              {question}
              <Accordion.ItemIndicator _open={{ transform: 'rotate(45deg)' }} color="ink">
                <Plus size={22} aria-hidden />
              </Accordion.ItemIndicator>
            </Accordion.ItemTrigger>
            <Accordion.ItemContent>
              <Accordion.ItemBody pt="0" pb="6" fontSize="lg" color="ink.soft" maxW="56ch">
                {answer}
              </Accordion.ItemBody>
            </Accordion.ItemContent>
          </Accordion.Item>
        ))}
      </Accordion.Root>
    </Grid>
  </Panel>
)
