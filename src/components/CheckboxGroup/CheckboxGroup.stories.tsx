import { useState } from 'react'
import type { Meta, StoryObj } from '@storybook/react-vite'
import { fn } from 'storybook/test'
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

/** Controlled: the selected values live in the parent. */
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

/**
 * "Select all" parent: indeterminate when only some options are on,
 * which is what the Figma description reserves the state for.
 */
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
