import type { Meta, StoryObj } from '@storybook/react-vite'
import { expect, fn, userEvent, within } from 'storybook/test'
import { Radio, type RadioProps, type RadioStatus } from './Radio'

const statuses: RadioStatus[] = ['default', 'error', 'warning', 'success']

const sample = {
  label: 'Standard delivery',
  helper: 'Arrives in 3–5 business days.',
}

const meta = {
  title: 'Components/Radio',
  component: Radio,
  parameters: {
    layout: 'centered',
    design: {
      type: 'figma',
      url: 'https://www.figma.com/design/jfdFFhtEQ8Ol23O2I1pR3x/Shachi-UI?node-id=237-11268',
    },
  },
  args: {
    label: sample.label,
    helperText: sample.helper,
    name: 'delivery',
    value: 'standard',
    status: 'default',
    required: false,
    readOnly: false,
    disabled: false,
    onChange: fn(),
  },
  argTypes: {
    status: { control: 'inline-radio', options: statuses },
    helperText: { control: 'text' },
    label: { control: 'text' },
    checked: { control: 'boolean' },
  },
} satisfies Meta<typeof Radio>

export default meta
type Story = StoryObj<typeof meta>

export const Unchecked: Story = {}
export const Checked: Story = { args: { defaultChecked: true } }
export const ReadOnly: Story = { args: { readOnly: true, defaultChecked: true } }

export const Error: Story = {
  args: { status: 'error', helperText: 'Select an option to continue.' },
}

export const Warning: Story = {
  args: { status: 'warning', defaultChecked: true, helperText: 'This option may take longer.' },
}

export const Success: Story = {
  args: { status: 'success', defaultChecked: true, helperText: 'Delivery option saved.' },
}

export const Disabled: Story = { args: { disabled: true, defaultChecked: true } }

const rows: { name: string; props: Partial<RadioProps> }[] = [
  { name: 'Default', props: {} },
  { name: 'Read only', props: { readOnly: true } },
  { name: 'Error', props: Error.args as Partial<RadioProps> },
  { name: 'Warning', props: { status: 'warning', helperText: 'This option may take longer.' } },
  { name: 'Success', props: { status: 'success', helperText: 'Delivery option saved.' } },
  { name: 'Disabled', props: { disabled: true } },
]

export const AllStates: Story = {
  parameters: { layout: 'padded' },
  render: (args) => (
    <div
      style={{
        display: 'grid',
        gridTemplateColumns: 'max-content 300px 300px',
        gap: '28px 40px',
        alignItems: 'start',
        fontFamily: 'Inter, system-ui, sans-serif',
        fontSize: 12,
      }}
    >
      <span />
      <strong>Unchecked</strong>
      <strong>Checked</strong>
      {rows.map(({ name, props }) => (
        <div key={name} style={{ display: 'contents' }}>
          <strong style={{ paddingTop: 4 }}>{name}</strong>
          <Radio {...args} {...props} name={`${name}-off`} checked={false} onChange={() => {}} />
          <Radio {...args} {...props} name={`${name}-on`} checked onChange={() => {}} />
        </div>
      ))}
    </div>
  ),
}

/* ---------- Interaction tests ---------- */

/** A click on the label selects the radio. */
export const SelectsOnClick: Story = {
  play: async ({ args, canvasElement }) => {
    const radio = within(canvasElement).getByRole('radio')
    await userEvent.click(canvasElement.querySelector('.radio__label')!)
    await expect(radio).toBeChecked()
    await expect(args.onChange).toHaveBeenCalledTimes(1)
  },
}

/** Read-only stays unselected; the caller's onClick still runs. */
export const ReadOnlyBlocksClick: Story = {
  args: { readOnly: true, onClick: fn() },
  play: async ({ args, canvasElement }) => {
    const radio = within(canvasElement).getByRole('radio')
    await userEvent.click(radio)
    await expect(args.onClick).toHaveBeenCalledTimes(1)
    await expect(radio).not.toBeChecked()
    await expect(args.onChange).not.toHaveBeenCalled()
  },
}
