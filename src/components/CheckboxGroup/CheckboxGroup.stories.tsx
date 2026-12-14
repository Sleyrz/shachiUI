import { useState } from 'react'
import type { Meta, StoryObj } from '@storybook/react-vite'
import { expect, fn, userEvent, within } from 'storybook/test'
import { Checkbox } from '../Checkbox/Checkbox'
import { CheckboxGroup, type CheckboxGroupProps } from './CheckboxGroup'

const options = [
  { value: 'orders', label: 'Order updates', helper: 'Shipping and delivery status.' },
  { value: 'offers', label: 'Offers and discounts', helper: 'At most one email a week.' },
  { value: 'news', label: 'Product news', helper: 'New features and tips.' },
]

const renderOptions = () =>
  options.map((o) => (
    <Checkbox key={o.value} value={o.value} label={o.label} helperText={o.helper} />
  ))

const meta = {
  title: 'Components/CheckboxGroup',
  component: CheckboxGroup,
  subcomponents: { Checkbox },
  parameters: {
    layout: 'centered',
    design: {
      type: 'figma',
      url: 'https://www.figma.com/design/jfdFFhtEQ8Ol23O2I1pR3x/Shachi-UI?node-id=237-11776',
    },
  },
  args: {
    label: 'Email notifications',
    defaultValue: ['orders'],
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
  render: (args) => <CheckboxGroup {...args}>{renderOptions()}</CheckboxGroup>,
} satisfies Meta<typeof CheckboxGroup>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const Required: Story = {
  args: { required: true, defaultValue: [], helperText: 'Pick at least one.' },
}

export const Error: Story = {
  args: {
    required: true,
    defaultValue: [],
    status: 'error',
    helperText: 'Select at least one option to continue.',
  },
}

export const Warning: Story = {
  args: { defaultValue: [], status: 'warning', helperText: 'You may miss delivery updates.' },
}

export const Success: Story = {
  args: { defaultValue: ['orders', 'news'], status: 'success', helperText: 'Preferences saved.' },
}

export const ReadOnly: Story = {
  args: { readOnly: true, helperText: 'Managed by your organization.' },
}

export const Disabled: Story = { args: { disabled: true } }

export const Horizontal: Story = {
  args: { orientation: 'horizontal', label: 'Channels', defaultValue: ['email'] },
  render: (args) => (
    <CheckboxGroup {...args}>
      <Checkbox value="email" label="Email" />
      <Checkbox value="sms" label="SMS" />
      <Checkbox value="push" label="Push" />
      <Checkbox value="post" label="Post" disabled />
    </CheckboxGroup>
  ),
}

export const Controlled: Story = {
  render: function ControlledStory(args: CheckboxGroupProps) {
    const [value, setValue] = useState<string[]>(['offers'])
    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
        <CheckboxGroup {...args} value={value} onChange={setValue}>
          {renderOptions()}
        </CheckboxGroup>
        <code data-testid="value">value: {JSON.stringify(value)}</code>
      </div>
    )
  },
}

export const SelectAll: Story = {
  render: function SelectAllStory(args: CheckboxGroupProps) {
    const all = options.map((o) => o.value)
    const [value, setValue] = useState<string[]>(['orders'])
    const allOn = value.length === all.length
    const someOn = value.length > 0 && !allOn
    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
        <Checkbox
          label="All notifications"
          checked={allOn}
          indeterminate={someOn}
          onChange={() => setValue(allOn ? [] : all)}
        />
        <div style={{ paddingLeft: 32 }}>
          <CheckboxGroup {...args} label="Choose which ones" value={value} onChange={setValue}>
            {renderOptions()}
          </CheckboxGroup>
        </div>
      </div>
    )
  },
}

/* ---------- Interaction tests ---------- */

/** Ticking and unticking boxes reports the whole new value. */
export const TogglesValues: Story = {
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement)
    await userEvent.click(canvas.getByRole('checkbox', { name: /Offers and discounts/ }))
    await expect(args.onChange).toHaveBeenCalledWith(['orders', 'offers'], expect.anything())
    await expect(canvas.getByRole('checkbox', { name: /Offers and discounts/ })).toBeChecked()

    await userEvent.click(canvas.getByRole('checkbox', { name: /Order updates/ }))
    await expect(args.onChange).toHaveBeenLastCalledWith(['offers'], expect.anything())
    await expect(canvas.getByRole('checkbox', { name: /Order updates/ })).not.toBeChecked()
  },
}

/** Controlled: the change is reported, but `value` decides. A box's own onChange runs too. */
export const ControlledValue: Story = {
  args: { value: ['news'] },
  render: (args) => (
    <CheckboxGroup {...args}>
      <Checkbox value="orders" label="Order updates" onChange={args.onChange as never} />
      <Checkbox value="news" label="Product news" />
    </CheckboxGroup>
  ),
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement)
    const orders = canvas.getByRole('checkbox', { name: 'Order updates' })
    await userEvent.click(orders)
    await expect(args.onChange).toHaveBeenCalledWith(['news', 'orders'], expect.anything())
    // Once from the group, once from the box's own handler.
    await expect(args.onChange).toHaveBeenCalledTimes(2)
    await expect(orders).not.toBeChecked()
  },
}

/** A read-only group keeps its value. */
export const ReadOnlyGroup: Story = {
  args: { readOnly: true },
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement)
    await userEvent.click(canvas.getByRole('checkbox', { name: /Order updates/ }))
    await userEvent.click(canvas.getByRole('checkbox', { name: /Product news/ }))
    await expect(canvas.getByRole('checkbox', { name: /Order updates/ })).toBeChecked()
    await expect(canvas.getByRole('checkbox', { name: /Product news/ })).not.toBeChecked()
    await expect(args.onChange).not.toHaveBeenCalled()
  },
}
