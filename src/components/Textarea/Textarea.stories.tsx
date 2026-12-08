import type { Meta, StoryObj } from '@storybook/react-vite'
import { fn } from 'storybook/test'
import { Textarea, type TextareaProps, type TextareaStatus } from './Textarea'

const statuses: TextareaStatus[] = ['default', 'error', 'warning', 'success']

const sample = {
  label: 'Description',
  placeholder: 'Describe what happened…',
  value: 'The order was marked as delivered,\nbut I haven’t received it.',
  helper: 'Include any details that could help.',
}

const meta = {
  title: 'Components/Textarea',
  component: Textarea,
  parameters: {
    layout: 'centered',
    design: {
      type: 'figma',
      url: 'https://www.figma.com/design/jfdFFhtEQ8Ol23O2I1pR3x/Shachi-UI?node-id=237-11253',
    },
  },
  args: {
    label: sample.label,
    placeholder: sample.placeholder,
    helperText: sample.helper,
    status: 'default',
    required: true,
    readOnly: false,
    disabled: false,
    onChange: fn(),
  },
  argTypes: {
    status: { control: 'inline-radio', options: statuses },
    helperText: { control: 'text' },
    label: { control: 'text' },
  },
} satisfies Meta<typeof Textarea>

export default meta
type Story = StoryObj<typeof meta>

export const Empty: Story = {}

export const Filled: Story = {
  args: { defaultValue: sample.value },
}

export const ReadOnly: Story = {
  args: { readOnly: true, defaultValue: sample.value },
}

export const Error: Story = {
  args: {
    status: 'error',
    defaultValue: 'Missing order',
    helperText: 'Enter at least 20 characters.',
  },
}

export const Warning: Story = {
  args: {
    status: 'warning',
    defaultValue: 'Please call me at 555-0100 about the missing order.',
    helperText: 'Avoid sharing personal information.',
  },
}

export const Success: Story = {
  args: {
    status: 'success',
    defaultValue: sample.value,
    helperText: 'Description meets the requirements.',
  },
}

export const Disabled: Story = {
  args: { disabled: true, defaultValue: sample.value },
}

const states: { name: string; props: Partial<TextareaProps> }[] = [
  { name: 'Empty', props: {} },
  { name: 'Filled', props: { defaultValue: sample.value } },
  { name: 'Read only', props: { readOnly: true, defaultValue: sample.value } },
  { name: 'Error', props: Error.args as Partial<TextareaProps> },
  { name: 'Warning', props: Warning.args as Partial<TextareaProps> },
  { name: 'Success', props: Success.args as Partial<TextareaProps> },
  { name: 'Disabled', props: { disabled: true, defaultValue: sample.value } },
]

/** Every state from the design. Hover and focus are live: point at or click a field. */
export const AllStates: Story = {
  parameters: { layout: 'padded' },
  render: (args) => (
    <div
      style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(4, 328px)',
        gap: '40px 36px',
        alignItems: 'start',
      }}
    >
      {states.map(({ name, props }) => (
        <Textarea key={name} {...args} {...props} />
      ))}
    </div>
  ),
}
