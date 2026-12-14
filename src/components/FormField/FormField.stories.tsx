import { useState } from 'react'
import type { Meta, StoryObj } from '@storybook/react-vite'
import { expect, fn, userEvent, within } from 'storybook/test'
import { FormField, type FormFieldControl, type FormFieldProps } from './FormField'

const controls: FormFieldControl[] = ['text', 'select', 'multiline']

const ticketOptions = (
  <>
    <option value="Anna Nowak">Anna Nowak</option>
    <option value="Jan Kowalski">Jan Kowalski</option>
    <option value="Ola Wiśniewska">Ola Wiśniewska</option>
  </>
)

const meta = {
  title: 'Components/FormField',
  component: FormField,
  parameters: {
    layout: 'centered',
    design: {
      type: 'figma',
      url: 'https://www.figma.com/design/jfdFFhtEQ8Ol23O2I1pR3x/Shachi-UI?node-id=178-8683',
    },
  },
  args: {
    label: 'Full name',
    placeholder: 'e.g. Anna Nowak',
    message: 'As it appears on your season ticket.',
    status: 'default',
    required: true,
    disabled: false,
    readOnly: false,
    onChange: fn(),
  },
  argTypes: {
    control: { control: 'inline-radio', options: controls },
    status: { control: 'inline-radio', options: ['default', 'error', 'warning', 'success'] },
    leadingIcon: { control: 'select', options: [undefined, 'user', 'mail', 'map-pin', 'search'] },
    label: { control: 'text' },
    description: { control: 'text' },
    message: { control: 'text' },
  },
} satisfies Meta<typeof FormField>

export default meta
type Story = StoryObj<typeof meta>

export const Text: Story = {}

export const Select: Story = {
  args: { control: 'select', defaultValue: '', children: ticketOptions } as Story['args'],
}

export const Multiline: Story = {
  args: { control: 'multiline' },
}

export const WithDescriptionAndCounter: Story = {
  args: {
    description: 'First and last name.',
    info: 'We print this on your season ticket.',
    leadingIcon: 'user',
    maxLength: 60,
    showCounter: true,
    defaultValue: 'Anna Nowak',
  },
}

export const Optional: Story = {
  args: { required: false, optional: true, label: 'Nickname', placeholder: 'e.g. Ania', message: undefined },
}

export const ErrorState: Story = {
  name: 'Error',
  args: { status: 'error', defaultValue: 'Anna', message: 'Enter your full name to continue.' },
}

export const Warning: Story = {
  args: {
    status: 'warning',
    defaultValue: 'Ana Nowak',
    message: 'Check the spelling before you continue.',
  },
}

export const Success: Story = {
  args: { status: 'success', defaultValue: 'Anna Nowak', message: 'Matches your season ticket.' },
}

export const ReadOnly: Story = {
  args: { readOnly: true, defaultValue: 'Anna Nowak', message: 'Comes from your profile.' },
}

export const Disabled: Story = {
  args: { disabled: true, defaultValue: 'Anna Nowak' },
}

type Row = { name: string; props: Partial<FormFieldProps>; pseudo?: string }

const rows: Row[] = [
  { name: 'Empty', props: {} },
  { name: 'Default', props: { defaultValue: 'Anna Nowak' } },
  { name: 'Hover', props: { defaultValue: 'Anna Nowak' }, pseudo: 'hover' },
  { name: 'Focus', props: { defaultValue: 'Anna Nowak' }, pseudo: 'focus' },
  { name: 'Read only', props: { defaultValue: 'Anna Nowak', readOnly: true, message: 'Comes from your profile.' } },
  { name: 'Error', props: { defaultValue: 'Anna Nowak', status: 'error', message: 'Enter your full name to continue.' } },
  { name: 'Warning', props: { defaultValue: 'Anna Nowak', status: 'warning', message: 'Check the spelling before you continue.' } },
  { name: 'Success', props: { defaultValue: 'Anna Nowak', status: 'success', message: 'Matches your season ticket.' } },
  { name: 'Disabled', props: { defaultValue: 'Anna Nowak', disabled: true } },
]

/** Hover and focus are pinned with inline overrides, so every state shows at once. */
const pseudoCss =
  '.form-field-preview--hover .form-field__field{--form-field-bg:var(--color-bg-surface);--form-field-border:var(--color-brand-sea-dark)}' +
  '.form-field-preview--focus .form-field__field{box-shadow:0 0 2px var(--spacing-3xs) var(--color-brand-sea-accent)}'

export const AllStates: Story = {
  parameters: { layout: 'padded' },
  render: (args) => (
    <div style={{ fontFamily: 'Inter, system-ui, sans-serif' }}>
      <style>{pseudoCss}</style>
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'max-content repeat(3, 328px)',
          gap: '40px 32px',
          alignItems: 'start',
        }}
      >
        <span />
        {controls.map((c) => (
          <strong key={c} style={{ textTransform: 'capitalize', fontSize: 14 }}>
            {c}
          </strong>
        ))}
        {rows.map((row) => (
          <div key={row.name} style={{ display: 'contents' }}>
            <strong style={{ fontSize: 12, paddingTop: 2 }}>{row.name}</strong>
            {controls.map((control) => {
              const props = {
                ...args,
                ...row.props,
                control,
                className: row.pseudo ? `form-field-preview--${row.pseudo}` : undefined,
                ...(control === 'select' ? { children: ticketOptions, defaultValue: row.props.defaultValue ?? '' } : {}),
              } as FormFieldProps
              return <FormField key={control} {...props} />
            })}
          </div>
        ))}
      </div>
    </div>
  ),
}

export const Example: Story = {
  parameters: { layout: 'padded' },
  render: function Render() {
    const [name, setName] = useState('')
    const [stop, setStop] = useState('')
    const [notes, setNotes] = useState('')
    const nameStatus = name === '' ? 'default' : name.trim().includes(' ') ? 'success' : 'error'

    return (
      <form
        style={{
          display: 'grid',
          gap: 24,
          width: 360,
          padding: 24,
          border: '1px solid var(--color-border-default)',
          borderRadius: 12,
        }}
        onSubmit={(e) => e.preventDefault()}
      >
        <FormField
          label="Full name"
          required
          leadingIcon="user"
          placeholder="e.g. Anna Nowak"
          value={name}
          onChange={(e) => setName(e.target.value)}
          status={nameStatus}
          message={
            nameStatus === 'error'
              ? 'Enter your full name to continue.'
              : nameStatus === 'success'
                ? 'Looks good.'
                : 'As it appears on your season ticket.'
          }
        />
        <FormField
          control="select"
          label="Home stop"
          required
          leadingIcon="map-pin"
          placeholder="Choose a stop"
          value={stop}
          onChange={(e) => setStop(e.target.value)}
        >
          <option value="sopot">Sopot</option>
          <option value="gdansk">Gdańsk Główny</option>
          <option value="gdynia">Gdynia Główna</option>
        </FormField>
        <FormField label="E-mail" readOnly defaultValue="anna.nowak@example.com" message="Comes from your profile." />
        <FormField
          control="multiline"
          label="Notes"
          optional
          description="Anything the conductor should know."
          maxLength={200}
          showCounter
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
        />
      </form>
    )
  },
}

/* ---------- Interaction tests ---------- */

/** Typing reports each change and updates the counter. */
export const TypingUpdatesCounter: Story = {
  args: { maxLength: 20, showCounter: true, leadingIcon: 'user' },
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement)
    const input = canvas.getByRole('textbox', { name: /Full name/ })
    await expect(canvas.getByText('0/20')).toBeInTheDocument()
    await userEvent.type(input, 'Anna')
    await expect(input).toHaveValue('Anna')
    await expect(args.onChange).toHaveBeenCalledTimes(4)
    await expect(canvas.getByText('4/20')).toBeInTheDocument()
  },
}

/** Controlled: changes are reported, the field shows `value`. */
export const ControlledText: Story = {
  args: { value: 'Anna', maxLength: 20, showCounter: true },
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement)
    const input = canvas.getByRole('textbox', { name: /Full name/ })
    await userEvent.type(input, 'x')
    await expect(args.onChange).toHaveBeenCalledTimes(1)
    await expect(input).toHaveValue('Anna')
    await expect(canvas.getByText('4/20')).toBeInTheDocument()
  },
}

/** A read-only text field cannot be edited. */
export const ReadOnlyBlocksTyping: Story = {
  args: { readOnly: true, defaultValue: 'Anna Nowak' },
  play: async ({ args, canvasElement }) => {
    const input = within(canvasElement).getByRole('textbox', { name: /Full name/ })
    await userEvent.type(input, 'x')
    await expect(input).toHaveValue('Anna Nowak')
    await expect(args.onChange).not.toHaveBeenCalled()
  },
}

/** Picking an option reports it and drops the empty style. */
export const SelectChanges: Story = {
  args: { control: 'select', defaultValue: '', children: ticketOptions } as Story['args'],
  play: async ({ args, canvasElement }) => {
    const select = within(canvasElement).getByRole('combobox', { name: /Full name/ })
    await expect(canvasElement.querySelector('.form-field')).toHaveClass('form-field--empty')
    await userEvent.selectOptions(select, 'Jan Kowalski')
    await expect(args.onChange).toHaveBeenCalledTimes(1)
    await expect(select).toHaveValue('Jan Kowalski')
    await expect(canvasElement.querySelector('.form-field')).not.toHaveClass('form-field--empty')
  },
}

/** A read-only select blocks the pointer and keys other than Tab, and stays focusable. */
export const ReadOnlySelect: Story = {
  args: { control: 'select', readOnly: true, defaultValue: 'Anna Nowak', children: ticketOptions } as Story['args'],
  play: async ({ canvasElement }) => {
    const select = within(canvasElement).getByRole('combobox', { name: /Full name/ })
    await expect(select).toHaveAttribute('aria-readonly', 'true')

    const press = new MouseEvent('mousedown', { bubbles: true, cancelable: true })
    select.dispatchEvent(press)
    await expect(press.defaultPrevented).toBe(true)

    const arrow = new KeyboardEvent('keydown', { key: 'ArrowDown', bubbles: true, cancelable: true })
    select.dispatchEvent(arrow)
    await expect(arrow.defaultPrevented).toBe(true)

    const tab = new KeyboardEvent('keydown', { key: 'Tab', bubbles: true, cancelable: true })
    select.dispatchEvent(tab)
    await expect(tab.defaultPrevented).toBe(false)
    await expect(select).toHaveValue('Anna Nowak')
  },
}
