import type { Meta, StoryObj } from '@storybook/react-vite'
import { expect, fn, userEvent, within } from 'storybook/test'
import { Checkbox, type CheckboxProps, type CheckboxStatus } from './Checkbox'

const statuses: CheckboxStatus[] = ['default', 'error', 'warning', 'success']

const sample = {
  label: 'Email me order updates',
  helper: 'You can change this at any time.',
}

const meta = {
  title: 'Components/Checkbox',
  component: Checkbox,
  parameters: {
    layout: 'centered',
    design: {
      type: 'figma',
      url: 'https://www.figma.com/design/jfdFFhtEQ8Ol23O2I1pR3x/Shachi-UI?node-id=237-11776',
    },
  },
  args: {
    label: sample.label,
    helperText: sample.helper,
    status: 'default',
    indeterminate: false,
    required: false,
    readOnly: false,
    disabled: false,
    onChange: fn(),
  },
  argTypes: {
    status: { control: 'inline-radio', options: statuses },
    helperText: { control: 'text' },
    label: { control: 'text' },
  },
} satisfies Meta<typeof Checkbox>

export default meta
type Story = StoryObj<typeof meta>

export const Unchecked: Story = {}
export const Checked: Story = { args: { defaultChecked: true } }
export const Indeterminate: Story = { args: { indeterminate: true } }
export const Required: Story = { args: { required: true } }
export const ReadOnly: Story = { args: { readOnly: true, defaultChecked: true } }

export const Error: Story = {
  args: { status: 'error', required: true, helperText: 'Check this box to continue.' },
}

export const Warning: Story = {
  args: { status: 'warning', helperText: 'You may miss delivery updates.' },
}

export const Success: Story = {
  args: { status: 'success', defaultChecked: true, helperText: 'Preference saved.' },
}

export const Disabled: Story = { args: { disabled: true, defaultChecked: true } }

const rows: { name: string; props: Partial<CheckboxProps> }[] = [
  { name: 'Default', props: {} },
  { name: 'Read only', props: { readOnly: true } },
  { name: 'Error', props: { status: 'error', helperText: 'Check this box to continue.' } },
  { name: 'Warning', props: { status: 'warning', helperText: 'You may miss delivery updates.' } },
  { name: 'Success', props: { status: 'success', helperText: 'Preference saved.' } },
  { name: 'Disabled', props: { disabled: true } },
]

const columns: { name: string; props: Partial<CheckboxProps> }[] = [
  { name: 'Unchecked', props: { checked: false } },
  { name: 'Checked', props: { checked: true } },
  { name: 'Indeterminate', props: { checked: false, indeterminate: true } },
]

export const AllStates: Story = {
  parameters: { layout: 'padded' },
  render: (args) => (
    <div
      style={{
        display: 'grid',
        gridTemplateColumns: 'max-content repeat(3, 300px)',
        gap: '28px 40px',
        alignItems: 'start',
        fontFamily: 'Inter, system-ui, sans-serif',
        fontSize: 12,
      }}
    >
      <span />
      {columns.map((c) => (
        <strong key={c.name}>{c.name}</strong>
      ))}
      {rows.map(({ name, props }) => (
        <div key={name} style={{ display: 'contents' }}>
          <strong style={{ paddingTop: 4 }}>{name}</strong>
          {columns.map((c) => (
            <Checkbox key={c.name} {...args} {...props} {...c.props} onChange={() => {}} />
          ))}
        </div>
      ))}
    </div>
  ),
}

/* ---------- Interaction tests ---------- */

/** A click on the label toggles the box. */
export const TogglesOnClick: Story = {
  play: async ({ args, canvasElement }) => {
    const box = within(canvasElement).getByRole('checkbox', { name: /Email me order updates/ })
    await userEvent.click(within(canvasElement).getByText('Email me order updates'))
    await expect(box).toBeChecked()
    await expect(args.onChange).toHaveBeenCalledTimes(1)
    await userEvent.click(box)
    await expect(box).not.toBeChecked()
    await expect(args.onChange).toHaveBeenCalledTimes(2)
  },
}

/** Read-only keeps its state; the caller's onClick still runs. */
export const ReadOnlyBlocksClick: Story = {
  args: { readOnly: true, defaultChecked: true, onClick: fn() },
  play: async ({ args, canvasElement }) => {
    const box = within(canvasElement).getByRole('checkbox')
    await expect(box).toHaveAttribute('aria-readonly', 'true')
    await userEvent.click(box)
    await expect(args.onClick).toHaveBeenCalledTimes(1)
    await expect(box).toBeChecked()
    await expect(args.onChange).not.toHaveBeenCalled()
  },
}

/** `indeterminate` is set on the DOM element. */
export const IndeterminateState: Story = {
  args: { indeterminate: true },
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).getByRole('checkbox')).toBePartiallyChecked()
  },
}
