import { useState } from 'react'
import type { Meta, StoryObj } from '@storybook/react-vite'
import { fn } from 'storybook/test'
import {
  CircleButton,
  type CircleButtonColor,
  type CircleButtonSize,
  type CircleButtonStyle,
} from './CircleButton'

const variants: CircleButtonStyle[] = ['solid', 'ghost', 'outline']
const colors: CircleButtonColor[] = [
  'primary',
  'neutral',
  'secondary',
  'warning',
  'danger',
  'info',
  'success',
]
const sizes: CircleButtonSize[] = ['small', 'medium', 'large']

const meta = {
  title: 'Components/CircleButton',
  component: CircleButton,
  parameters: {
    layout: 'centered',
    design: {
      type: 'figma',
      url: 'https://www.figma.com/design/jfdFFhtEQ8Ol23O2I1pR3x/Shachi-UI?node-id=207-7793',
    },
  },
  args: {
    'aria-label': 'Add',
    variant: 'solid',
    color: 'primary',
    size: 'medium',
    disabled: false,
    onClick: fn(),
  },
  argTypes: {
    variant: { control: 'inline-radio', options: variants },
    color: { control: 'select', options: colors },
    size: { control: 'inline-radio', options: sizes },
    selected: { control: 'boolean' },
    icon: { control: false },
  },
} satisfies Meta<typeof CircleButton>

export default meta
type Story = StoryObj<typeof meta>

export const Solid: Story = {}
export const Ghost: Story = { args: { variant: 'ghost' } }
export const Outline: Story = { args: { variant: 'outline' } }
export const Selected: Story = { args: { selected: true } }
export const Disabled: Story = { args: { disabled: true } }

/** Toggle button: click to switch `aria-pressed`. */
export const Toggle: Story = {
  args: { variant: 'ghost' },
  render: function ToggleStory(args) {
    const [on, setOn] = useState(false)
    return <CircleButton {...args} selected={on} onClick={() => setOn((v) => !v)} />
  },
}

const stateColumns = [
  { label: 'Default', props: {} },
  { label: 'Selected', props: { selected: true } },
  { label: 'Disabled', props: { disabled: true } },
] as const

/**
 * Every style × color × size, in the Figma canvas order.
 * Hover, focus and pressed are live: point at, tab to or click a button.
 */
export const AllVariants: Story = {
  parameters: { layout: 'padded' },
  render: (args) => (
    <div
      style={{
        display: 'grid',
        gridTemplateColumns: `repeat(${variants.length}, max-content)`,
        gap: '32px 64px',
        fontFamily: 'Inter, system-ui, sans-serif',
        fontSize: 12,
      }}
    >
      {variants.map((variant) => (
        <div key={variant} style={{ fontWeight: 500, textTransform: 'capitalize' }}>
          {variant}: {stateColumns.map((c) => c.label).join(' · ')}
        </div>
      ))}
      {colors.map((color) =>
        variants.map((variant) => (
          <div
            key={`${color}-${variant}`}
            style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 48px)', gap: 12 }}
          >
            {sizes.map((size) =>
              stateColumns.map(({ label, props }) => (
                <div
                  key={`${size}-${label}`}
                  style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}
                >
                  <CircleButton
                    {...args}
                    {...props}
                    variant={variant}
                    color={color}
                    size={size}
                    aria-label={`${color} ${variant} ${size} ${label}`}
                  />
                </div>
              )),
            )}
          </div>
        )),
      )}
    </div>
  ),
}
