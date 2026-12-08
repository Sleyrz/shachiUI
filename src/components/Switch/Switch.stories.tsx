import type { Meta, StoryObj } from '@storybook/react-vite'
import { fn } from 'storybook/test'
import { Switch, type SwitchColor } from './Switch'

const colors: SwitchColor[] = [
  'sea',
  'eco',
  'neutral',
  'success',
  'warning',
  'danger',
  'info',
  'disabled',
]

const meta = {
  title: 'Components/Switch',
  component: Switch,
  parameters: {
    layout: 'centered',
    design: {
      type: 'figma',
      url: 'https://www.figma.com/design/jfdFFhtEQ8Ol23O2I1pR3x/Shachi-UI?node-id=237-11283',
    },
  },
  args: {
    label: 'Show bike paths',
    helperText: 'Visible on the map.',
    color: 'sea',
    disabled: false,
    onChange: fn(),
  },
  argTypes: {
    color: { control: 'inline-radio', options: colors },
    helperText: { control: 'text' },
    label: { control: 'text' },
  },
} satisfies Meta<typeof Switch>

export default meta
type Story = StoryObj<typeof meta>

export const Off: Story = {}
export const On: Story = { args: { defaultChecked: true } }
export const WithoutHelper: Story = { args: { helperText: undefined } }
export const Disabled: Story = { args: { disabled: true, defaultChecked: true } }

/** Every color, off and on. Click any switch, and tab to see focus. */
export const AllStates: Story = {
  parameters: { layout: 'padded' },
  render: (args) => (
    <div
      style={{
        display: 'grid',
        gridTemplateColumns: 'max-content repeat(2, 220px)',
        gap: '20px 40px',
        alignItems: 'start',
        fontFamily: 'Inter, system-ui, sans-serif',
        fontSize: 12,
      }}
    >
      <span />
      <strong>Off</strong>
      <strong>On</strong>
      {colors.map((color) => (
        <div key={color} style={{ display: 'contents' }}>
          <strong style={{ paddingTop: 4, textTransform: 'capitalize' }}>{color}</strong>
          <Switch {...args} color={color} defaultChecked={false} />
          <Switch {...args} color={color} defaultChecked />
        </div>
      ))}
    </div>
  ),
}
