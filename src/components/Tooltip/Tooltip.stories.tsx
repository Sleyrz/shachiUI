import type { Meta, StoryObj } from '@storybook/react-vite'
import { Button } from '../Button/Button'
import { CircleButton } from '../CircleButton/CircleButton'
import { Icon } from '../Icon/Icon'
import { Tooltip, type TooltipPlacement } from './Tooltip'

const copyTrigger: Meta<typeof Tooltip>['args'] = {
  trigger: (props) => (
    <CircleButton aria-label="Copy link" variant="outline" icon={<Icon name="copy" size={16} />} {...props} />
  ),
}

const description = 'Saved areas work without a network. They update over Wi-Fi.'

/** Room around the trigger so the tooltip fits on every side. */
const stage = { display: 'grid', placeItems: 'center', minHeight: 240, fontFamily: 'Inter, system-ui, sans-serif' }

const meta = {
  title: 'Components/Tooltip',
  component: Tooltip,
  parameters: {
    layout: 'padded',
    design: {
      type: 'figma',
      url: 'https://www.figma.com/design/jfdFFhtEQ8Ol23O2I1pR3x/Shachi-UI?node-id=112-2448',
    },
  },
  decorators: [
    (Story) => (
      <div style={stage}>
        <Story />
      </div>
    ),
  ],
  args: {
    ...copyTrigger,
    label: 'Copy link',
    shortcut: 'Ctrl+C',
    placement: 'top',
  },
  argTypes: {
    placement: { control: 'inline-radio', options: ['top', 'right', 'bottom', 'left'] },
    trigger: { table: { disable: true } },
  },
} satisfies Meta<typeof Tooltip>

export default meta
type Story = StoryObj<typeof meta>

/** Hover the button or tab to it. Esc closes the tooltip. */
export const Default: Story = {}

export const Open: Story = {
  args: { defaultOpen: true },
}

export const WithoutShortcut: Story = {
  args: { shortcut: undefined, defaultOpen: true },
}

export const Description: Story = {
  args: {
    label: 'Offline maps',
    description,
    shortcut: undefined,
    defaultOpen: true,
    trigger: (props) => (
      <Button variant="ghost" {...props}>
        Offline maps
      </Button>
    ),
  },
}

const placements: TooltipPlacement[] = ['top', 'right', 'bottom', 'left']

/** Every placement of both types, pinned open. */
export const AllPlacements: Story = {
  decorators: [],
  render: () => (
    <div
      style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(2, 560px)',
        gridAutoRows: 200,
        placeItems: 'center',
        fontFamily: 'Inter, system-ui, sans-serif',
      }}
    >
      {placements.flatMap((placement) => [
        <Tooltip
          key={`${placement}-label`}
          open
          placement={placement}
          label="Copy link"
          shortcut="Ctrl+C"
          trigger={(props) => (
            <CircleButton aria-label="Copy link" variant="outline" icon={<Icon name="copy" size={16} />} {...props} />
          )}
        />,
        <Tooltip
          key={`${placement}-description`}
          open
          placement={placement}
          label="Offline maps"
          description={description}
          trigger={(props) => (
            <CircleButton aria-label="Offline maps" variant="outline" icon={<Icon name="map-2" size={16} />} {...props} />
          )}
        />,
      ])}
    </div>
  ),
}
