import type { Meta, StoryObj } from '@storybook/react-vite'
import { fn } from 'storybook/test'
import { Button, type ButtonSize, type ButtonVariant } from './Button'

const variants: ButtonVariant[] = [
  'default',
  'primary',
  'secondary',
  'ghost',
  'warning',
  'danger',
  'info',
  'success',
  'disabled',
]
const sizes: ButtonSize[] = ['small', 'medium', 'large']

const meta = {
  title: 'Components/Button',
  component: Button,
  parameters: {
    layout: 'centered',
    design: {
      type: 'figma',
      url: 'https://www.figma.com/design/jfdFFhtEQ8Ol23O2I1pR3x/Shachi-UI?node-id=10-20',
    },
  },
  args: {
    children: 'Label',
    variant: 'default',
    size: 'medium',
    withIcon: false,
    onlyIcon: false,
    onClick: fn(),
  },
  argTypes: {
    variant: { control: 'select', options: variants },
    size: { control: 'inline-radio', options: sizes },
    icon: { control: false },
  },
} satisfies Meta<typeof Button>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const Primary: Story = { args: { variant: 'primary' } }
export const Secondary: Story = { args: { variant: 'secondary' } }
export const Ghost: Story = { args: { variant: 'ghost' } }
export const Warning: Story = { args: { variant: 'warning' } }
export const Danger: Story = { args: { variant: 'danger' } }
export const Info: Story = { args: { variant: 'info' } }
export const Success: Story = { args: { variant: 'success' } }
export const Disabled: Story = { args: { variant: 'disabled' } }

export const WithIcon: Story = { args: { variant: 'primary', withIcon: true } }

export const OnlyIcon: Story = {
  args: { variant: 'primary', onlyIcon: true, 'aria-label': 'Add' },
}

export const AllVariants: Story = {
  parameters: { layout: 'padded' },
  render: (args) => (
    <div
      style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(7, max-content)',
        gap: '24px 48px',
        alignItems: 'center',
      }}
    >
      {variants.map((variant) => (
        <div key={variant} style={{ display: 'contents' }}>
          {sizes.map((size) => (
            <Button key={`${size}-text`} {...args} variant={variant} size={size} />
          ))}
          {sizes.map((size) => (
            <Button key={`${size}-icon`} {...args} variant={variant} size={size} withIcon />
          ))}
          <Button {...args} variant={variant} onlyIcon aria-label="Add" />
        </div>
      ))}
    </div>
  ),
}
