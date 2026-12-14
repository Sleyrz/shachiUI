import { useState } from 'react'
import type { Meta, StoryObj } from '@storybook/react-vite'
import { expect, fn, userEvent, within } from 'storybook/test'
import { Radio } from '../Radio/Radio'
import { RadioGroup, type RadioGroupProps } from './RadioGroup'

const options = [
  { value: 'standard', label: 'Standard delivery', helper: 'Arrives in 3–5 business days.' },
  { value: 'express', label: 'Express delivery', helper: 'Arrives tomorrow.' },
  { value: 'pickup', label: 'Pickup point', helper: 'Collect it within 7 days.' },
]

const renderOptions = () =>
  options.map((o) => <Radio key={o.value} value={o.value} label={o.label} helperText={o.helper} />)

const meta = {
  title: 'Components/RadioGroup',
  component: RadioGroup,
  subcomponents: { Radio },
  parameters: {
    layout: 'centered',
    design: {
      type: 'figma',
      url: 'https://www.figma.com/design/jfdFFhtEQ8Ol23O2I1pR3x/Shachi-UI?node-id=237-11268',
    },
  },
  args: {
    label: 'Delivery method',
    defaultValue: 'standard',
    status: 'default',
    orientation: 'vertical',
    required: false,
    disabled: false,
    readOnly: false,
    onChange: fn(),
    children: null,
  },
  argTypes: {
    status: { control: 'inline-radio', options: ['default', 'error', 'warning', 'success'] },
    orientation: { control: 'inline-radio', options: ['vertical', 'horizontal'] },
    helperText: { control: 'text' },
    label: { control: 'text' },
    children: { control: false },
  },
  render: (args) => <RadioGroup {...args}>{renderOptions()}</RadioGroup>,
} satisfies Meta<typeof RadioGroup>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const Required: Story = {
  args: { required: true, defaultValue: undefined, helperText: 'Choose how you want to get your order.' },
}

export const Error: Story = {
  args: {
    required: true,
    defaultValue: undefined,
    status: 'error',
    helperText: 'Select an option to continue.',
  },
}

export const Warning: Story = {
  args: { defaultValue: 'pickup', status: 'warning', helperText: 'This option may take longer.' },
}

export const Success: Story = {
  args: { status: 'success', helperText: 'Delivery option saved.' },
}

export const ReadOnly: Story = {
  args: { readOnly: true, helperText: 'Delivery method can’t be changed after payment.' },
}

export const Disabled: Story = { args: { disabled: true } }

export const Horizontal: Story = {
  args: { orientation: 'horizontal', label: 'Size' },
  render: (args) => (
    <RadioGroup {...args} defaultValue="m">
      <Radio value="s" label="S" />
      <Radio value="m" label="M" />
      <Radio value="l" label="L" />
      <Radio value="xl" label="XL" disabled />
    </RadioGroup>
  ),
}

export const Controlled: Story = {
  render: function ControlledStory(args: RadioGroupProps) {
    const [value, setValue] = useState('express')
    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
        <RadioGroup {...args} value={value} onChange={setValue}>
          {renderOptions()}
        </RadioGroup>
        <code>value: {value}</code>
      </div>
    )
  },
}

/* ---------- Interaction tests ---------- */

/** Picking another option reports its value. */
export const ChangesValue: Story = {
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement)
    await expect(canvas.getByRole('radio', { name: /Standard delivery/ })).toBeChecked()
    await userEvent.click(canvas.getByRole('radio', { name: /Express delivery/ }))
    await expect(args.onChange).toHaveBeenCalledWith('express', expect.anything())
    await expect(canvas.getByRole('radio', { name: /Express delivery/ })).toBeChecked()
    await expect(canvas.getByRole('radio', { name: /Standard delivery/ })).not.toBeChecked()
  },
}

/** Controlled: the change is reported, but `value` decides. A radio's own onChange runs too. */
export const ControlledValue: Story = {
  args: { value: 'pickup' },
  render: (args) => (
    <RadioGroup {...args}>
      <Radio value="express" label="Express delivery" onChange={args.onChange as never} />
      <Radio value="pickup" label="Pickup point" />
    </RadioGroup>
  ),
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement)
    await userEvent.click(canvas.getByRole('radio', { name: 'Express delivery' }))
    await expect(args.onChange).toHaveBeenCalledWith('express', expect.anything())
    await expect(args.onChange).toHaveBeenCalledTimes(2)
    await expect(canvas.getByRole('radio', { name: 'Pickup point' })).toBeChecked()
  },
}

/** A read-only group keeps its value. */
export const ReadOnlyGroup: Story = {
  args: { readOnly: true },
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement)
    await expect(canvas.getByRole('radiogroup')).toHaveAttribute('aria-readonly', 'true')
    await userEvent.click(canvas.getByRole('radio', { name: /Express delivery/ }))
    await expect(canvas.getByRole('radio', { name: /Standard delivery/ })).toBeChecked()
    await expect(args.onChange).not.toHaveBeenCalled()
  },
}
