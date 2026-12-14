import { useState } from 'react'
import type { Meta, StoryObj } from '@storybook/react-vite'
import { expect, fn, userEvent, waitFor, within } from 'storybook/test'
import { Select, type SelectOption, type SelectProps } from './Select'

const stops: SelectOption[] = [
  { value: 'gdansk-wrzeszcz', label: 'Gdańsk Wrzeszcz', meta: 'SKM · 8 min' },
  { value: 'sopot', label: 'Sopot', meta: 'SKM · 17 min' },
  { value: 'gdynia-orlowo', label: 'Gdynia Orłowo', meta: 'SKM · 32 min' },
  { value: 'hel', label: 'Hel', meta: 'Ferry · summer only', disabled: true },
]

const meta = {
  title: 'Components/Select/Select',
  component: Select,
  parameters: {
    layout: 'padded',
    design: {
      type: 'figma',
      url: 'https://www.figma.com/design/jfdFFhtEQ8Ol23O2I1pR3x/Shachi-UI?node-id=98-737',
    },
  },
  decorators: [
    (Story) => (
      // Leaves room for the list, which opens below the field.
      <div style={{ minHeight: 360 }}>
        <Story />
      </div>
    ),
  ],
  args: {
    label: 'Destination',
    options: stops.map((o) => ({ ...o, meta: undefined })),
    placeholder: 'Choose a stop',
    message: 'We use it to plan your route.',
    status: 'default',
    required: true,
    disabled: false,
    readOnly: false,
    onChange: fn(),
  },
  argTypes: {
    status: { control: 'inline-radio', options: ['default', 'error', 'warning', 'success'] },
    label: { control: 'text' },
    message: { control: 'text' },
    description: { control: 'text' },
  },
} satisfies Meta<typeof Select>

export default meta
type Story = StoryObj<typeof meta>

export const Empty: Story = {}

export const WithValue: Story = { args: { defaultValue: 'sopot' } }

export const Open: Story = { args: { defaultValue: 'sopot', defaultOpen: true } }

export const WithMeta: Story = {
  name: 'Options with meta',
  args: { options: stops, defaultValue: 'sopot', defaultOpen: true },
}

export const ErrorState: Story = {
  name: 'Error',
  args: { status: 'error', message: 'Choose a destination to continue.' },
}

export const Warning: Story = {
  args: {
    status: 'warning',
    options: stops.map((o) => ({ ...o, disabled: false, meta: undefined })),
    defaultValue: 'hel',
    message: 'The ferry to Hel runs in summer only.',
  },
}

export const Success: Story = {
  args: { status: 'success', defaultValue: 'sopot', message: 'Direct SKM connection available.' },
}

export const ReadOnly: Story = {
  args: { readOnly: true, defaultValue: 'sopot', message: 'Set by your season ticket.' },
}

export const Disabled: Story = { args: { disabled: true, defaultValue: 'sopot' } }

const states: { name: string; props: Partial<SelectProps>; className?: string }[] = [
  { name: 'Empty', props: {} },
  { name: 'Default', props: { defaultValue: 'sopot' } },
  { name: 'Hover', props: { defaultValue: 'sopot' }, className: 'select-preview--hover' },
  { name: 'Focus', props: { defaultValue: 'sopot' }, className: 'select-preview--focus' },
  { name: 'Read only', props: { defaultValue: 'sopot', readOnly: true, message: 'Set by your season ticket.' } },
  { name: 'Error', props: { status: 'error', message: 'Choose a destination to continue.' } },
  {
    name: 'Warning',
    props: {
      status: 'warning',
      options: [...stops.slice(0, 3), { value: 'hel', label: 'Hel' }],
      defaultValue: 'hel',
      message: 'The ferry to Hel runs in summer only.',
    },
  },
  { name: 'Success', props: { status: 'success', defaultValue: 'sopot', message: 'Direct SKM connection available.' } },
  { name: 'Disabled', props: { disabled: true, defaultValue: 'sopot' } },
]

/** Hover and focus are pinned with inline overrides, so every state shows at once. */
const previewCss =
  '.select-preview--hover .form-field__field{--form-field-bg:var(--color-bg-surface);--form-field-border:var(--color-brand-sea-dark)}' +
  '.select-preview--focus .form-field__field{box-shadow:0 0 2px var(--spacing-3xs) var(--color-brand-sea-accent)}'

export const AllStates: Story = {
  decorators: [(Story) => <Story />],
  render: (args) => (
    <div
      style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(2, 328px)',
        gap: '32px',
        fontFamily: 'Inter, system-ui, sans-serif',
      }}
    >
      <style>{previewCss}</style>
      {states.map((s) => (
        <div key={s.name} style={{ display: 'grid', gap: 8, alignContent: 'start' }}>
          <span style={{ fontSize: 12, color: 'var(--color-text-secondary)' }}>{s.name}</span>
          <Select {...args} {...s.props} className={s.className} />
        </div>
      ))}
    </div>
  ),
}

export const Example: Story = {
  render: function Render(args) {
    const [stop, setStop] = useState<string | null>(null)
    const option = stops.find((s) => s.value === stop)

    return (
      <form style={{ display: 'grid', gap: 24 }} onSubmit={(e) => e.preventDefault()}>
        <Select
          {...args}
          name="destination"
          options={stops}
          value={stop}
          onChange={(v) => setStop(v)}
          status={stop ? 'success' : 'default'}
          message={option ? `Travel time: ${option.meta}.` : 'We use it to plan your route.'}
        />
      </form>
    )
  },
}

/* ---------- Interaction tests ---------- */

const lines: SelectOption[] = [
  { value: 'gdansk-glowny', label: 'Gdańsk Główny' },
  { value: 'gdansk-oliwa', label: 'Gdańsk Oliwa' },
  { value: 'gdansk-wrzeszcz', label: 'Gdańsk Wrzeszcz' },
  { value: 'gdynia-glowna', label: 'Gdynia Główna' },
  { value: 'hel', label: 'Hel', disabled: true },
  { value: 'sopot', label: 'Sopot' },
]

/** Fifteen stops, two of them disabled, for PageUp and PageDown. */
const longList: SelectOption[] = Array.from({ length: 15 }, (_, i) => ({
  value: `stop-${i + 1}`,
  label: `Stop ${String(i + 1).padStart(2, '0')}`,
  disabled: i === 3 || i === 14,
}))

/** The option the combobox points at with aria-activedescendant. */
const activeOption = (combobox: HTMLElement) => {
  const id = combobox.getAttribute('aria-activedescendant')
  return id ? document.getElementById(id) : null
}

const expectActive = async (combobox: HTMLElement, label: string) => {
  await waitFor(() => expect(activeOption(combobox)).toHaveTextContent(label))
}

/** ArrowDown, ArrowUp, Enter, Space, Home and End open a closed list. */
export const OpensWithKeyboard: Story = {
  args: { options: lines },
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement)
    const combobox = canvas.getByRole('combobox')
    combobox.focus()

    for (const key of ['{ArrowDown}', '{ArrowUp}', '{Enter}', ' ']) {
      await userEvent.keyboard(key)
      await expect(combobox).toHaveAttribute('aria-expanded', 'true')
      // Nothing selected yet, so the first enabled option is active.
      await expectActive(combobox, 'Gdańsk Główny')
      await userEvent.keyboard('{Escape}')
      await expect(combobox).toHaveAttribute('aria-expanded', 'false')
      await expect(canvas.queryByRole('listbox')).not.toBeInTheDocument()
    }

    await userEvent.keyboard('{Home}')
    await expectActive(combobox, 'Gdańsk Główny')
    await userEvent.keyboard('{Escape}')

    await userEvent.keyboard('{End}')
    await expectActive(combobox, 'Sopot')
    await userEvent.keyboard('{Escape}')

    await expect(args.onChange).not.toHaveBeenCalled()
  },
}

/** Arrows, Home and End move through the list and skip disabled options. */
export const KeyboardNavigation: Story = {
  args: { options: lines, defaultValue: 'gdansk-wrzeszcz' },
  play: async ({ args, canvasElement }) => {
    const combobox = within(canvasElement).getByRole('combobox')
    combobox.focus()

    // Opens on the selected option.
    await userEvent.keyboard('{ArrowDown}')
    await expectActive(combobox, 'Gdańsk Wrzeszcz')
    await expect(within(canvasElement).getByRole('option', { name: 'Gdańsk Wrzeszcz' })).toHaveAttribute(
      'aria-selected',
      'true',
    )

    await userEvent.keyboard('{ArrowDown}')
    await expectActive(combobox, 'Gdynia Główna')
    // Hel is disabled: the next step lands on Sopot.
    await userEvent.keyboard('{ArrowDown}')
    await expectActive(combobox, 'Sopot')
    // The last option: ArrowDown stays put.
    await userEvent.keyboard('{ArrowDown}')
    await expectActive(combobox, 'Sopot')
    await userEvent.keyboard('{ArrowUp}')
    await expectActive(combobox, 'Gdynia Główna')
    await userEvent.keyboard('{Home}')
    await expectActive(combobox, 'Gdańsk Główny')
    // The first option: ArrowUp stays put.
    await userEvent.keyboard('{ArrowUp}')
    await expectActive(combobox, 'Gdańsk Główny')
    await userEvent.keyboard('{End}')
    await expectActive(combobox, 'Sopot')

    await userEvent.keyboard('{Enter}')
    await expect(args.onChange).toHaveBeenCalledWith('sopot', expect.objectContaining({ value: 'sopot' }))
    await expect(combobox).toHaveAttribute('aria-expanded', 'false')
    await expect(combobox).toHaveTextContent('Sopot')
    await expect(combobox).toHaveFocus()

    // Space picks the active option too.
    await userEvent.keyboard(' ')
    await userEvent.keyboard('{ArrowUp}')
    await expectActive(combobox, 'Gdynia Główna')
    await userEvent.keyboard(' ')
    await expect(args.onChange).toHaveBeenLastCalledWith('gdynia-glowna', expect.objectContaining({ label: 'Gdynia Główna' }))
    await expect(combobox).toHaveTextContent('Gdynia Główna')

    // Alt+ArrowUp picks the active option. It is already selected, so onChange stays quiet.
    await userEvent.keyboard('{ArrowDown}')
    await userEvent.keyboard('{Alt>}{ArrowUp}{/Alt}')
    await expect(combobox).toHaveAttribute('aria-expanded', 'false')
    await expect(args.onChange).toHaveBeenCalledTimes(2)
  },
}

/** PageDown and PageUp jump ten options and step off disabled ones. */
export const PageNavigation: Story = {
  args: { options: longList },
  play: async ({ canvasElement }) => {
    const combobox = within(canvasElement).getByRole('combobox')
    combobox.focus()

    await userEvent.keyboard('{ArrowDown}')
    await expectActive(combobox, 'Stop 01')
    await userEvent.keyboard('{PageDown}')
    await expectActive(combobox, 'Stop 11')
    // Stop 15 is disabled, so PageDown stops one earlier.
    await userEvent.keyboard('{PageDown}')
    await expectActive(combobox, 'Stop 14')
    // Stop 04 is disabled, so PageUp lands one later.
    await userEvent.keyboard('{PageUp}')
    await expectActive(combobox, 'Stop 05')
    await userEvent.keyboard('{PageUp}')
    await expectActive(combobox, 'Stop 01')
    // End skips the disabled last option.
    await userEvent.keyboard('{End}')
    await expectActive(combobox, 'Stop 14')
  },
}

/** Typing a letter on a closed select opens it on the first match after the selection. */
export const TypeaheadOpensList: Story = {
  args: { options: lines },
  play: async ({ args, canvasElement }) => {
    const combobox = within(canvasElement).getByRole('combobox')
    combobox.focus()

    await userEvent.keyboard('s')
    await expect(combobox).toHaveAttribute('aria-expanded', 'true')
    await expectActive(combobox, 'Sopot')

    await userEvent.keyboard('{Enter}')
    await expect(args.onChange).toHaveBeenCalledWith('sopot', expect.objectContaining({ value: 'sopot' }))
  },
}

/** Repeating one letter cycles through the options that start with it. */
export const TypeaheadRepeatedLetter: Story = {
  args: { options: lines },
  play: async ({ canvasElement }) => {
    const combobox = within(canvasElement).getByRole('combobox')
    combobox.focus()
    await userEvent.keyboard('{ArrowDown}')
    await expectActive(combobox, 'Gdańsk Główny')

    await userEvent.keyboard('g')
    await expectActive(combobox, 'Gdańsk Oliwa')
    await userEvent.keyboard('g')
    await expectActive(combobox, 'Gdańsk Wrzeszcz')
    await userEvent.keyboard('g')
    await expectActive(combobox, 'Gdynia Główna')
    // Wraps around to the start.
    await userEvent.keyboard('g')
    await expectActive(combobox, 'Gdańsk Główny')
  },
}

/** Several letters, a space included, match the start of a longer label. */
export const TypeaheadSeveralLetters: Story = {
  args: { options: lines },
  play: async ({ args, canvasElement }) => {
    const combobox = within(canvasElement).getByRole('combobox')
    combobox.focus()
    await userEvent.keyboard('{ArrowDown}')

    await expectActive(combobox, 'Gdańsk Główny')

    // Ctrl+letter is not typeahead.
    await userEvent.keyboard('{Control>}s{/Control}')
    await expectActive(combobox, 'Gdańsk Główny')

    // While typing, Space is part of the text instead of picking an option.
    await userEvent.keyboard('gdańsk w')
    await expectActive(combobox, 'Gdańsk Wrzeszcz')
    await expect(combobox).toHaveAttribute('aria-expanded', 'true')

    await userEvent.keyboard('{Enter}')
    await expect(args.onChange).toHaveBeenCalledWith('gdansk-wrzeszcz', expect.anything())
  },
}

/** A letter that only matches a disabled option does nothing. */
export const TypeaheadSkipsDisabled: Story = {
  args: { options: lines },
  play: async ({ canvasElement }) => {
    const combobox = within(canvasElement).getByRole('combobox')
    combobox.focus()

    await userEvent.keyboard('h')
    await expect(combobox).toHaveAttribute('aria-expanded', 'false')
  },
}

/** Tab picks the active option and closes the list. */
export const TabSelectsActive: Story = {
  args: { options: lines },
  play: async ({ args, canvasElement }) => {
    const combobox = within(canvasElement).getByRole('combobox')
    combobox.focus()

    await userEvent.keyboard('{ArrowDown}{ArrowDown}')
    await expectActive(combobox, 'Gdańsk Oliwa')
    await userEvent.tab()
    await expect(args.onChange).toHaveBeenCalledWith('gdansk-oliwa', expect.anything())
    await expect(combobox).toHaveAttribute('aria-expanded', 'false')
  },
}

/** Tab with no enabled option only closes the list. */
export const TabClosesWithoutOption: Story = {
  args: {
    options: lines.map((o) => ({ ...o, disabled: true })),
    defaultOpen: true,
  },
  play: async ({ args, canvasElement }) => {
    const combobox = within(canvasElement).getByRole('combobox')
    await expect(combobox).toHaveAttribute('aria-expanded', 'true')
    await expect(combobox).not.toHaveAttribute('aria-activedescendant')
    combobox.focus()

    // Enter with nothing active does not pick anything.
    await userEvent.keyboard('{Enter}')
    await expect(combobox).toHaveAttribute('aria-expanded', 'true')

    await userEvent.tab()
    await expect(combobox).toHaveAttribute('aria-expanded', 'false')
    await expect(args.onChange).not.toHaveBeenCalled()
  },
}

/** With defaultOpen and a disabled value, the first enabled option is active. */
export const DefaultOpenOnDisabledValue: Story = {
  args: { options: lines, defaultValue: 'hel', defaultOpen: true },
  play: async ({ canvasElement }) => {
    const combobox = within(canvasElement).getByRole('combobox')
    await expect(combobox).toHaveAttribute('aria-expanded', 'true')
    await expectActive(combobox, 'Gdańsk Główny')
  },
}

/** Clicks open, pick, ignore disabled options and close outside. The label focuses the field. */
export const MouseInteraction: Story = {
  args: { options: lines },
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement)
    const combobox = canvas.getByRole('combobox')

    await userEvent.click(canvas.getByText('Destination'))
    await expect(combobox).toHaveFocus()
    await expect(combobox).toHaveAttribute('aria-expanded', 'false')

    await userEvent.click(combobox)
    await expect(combobox).toHaveAttribute('aria-expanded', 'true')
    await userEvent.click(canvas.getByRole('option', { name: 'Sopot' }))
    await expect(args.onChange).toHaveBeenCalledWith('sopot', expect.objectContaining({ value: 'sopot' }))
    await expect(combobox).toHaveAttribute('aria-expanded', 'false')
    await expect(combobox).toHaveTextContent('Sopot')

    // A second click on the field closes the list.
    await userEvent.click(combobox)
    await expect(combobox).toHaveAttribute('aria-expanded', 'true')
    await userEvent.click(combobox)
    await expect(combobox).toHaveAttribute('aria-expanded', 'false')

    // A disabled option cannot be picked.
    await userEvent.click(combobox)
    await userEvent.click(canvas.getByRole('option', { name: 'Hel' }))
    await expect(combobox).toHaveAttribute('aria-expanded', 'true')
    await expect(args.onChange).toHaveBeenCalledTimes(1)

    // A press inside the field keeps it open; a press outside closes it.
    await userEvent.click(canvas.getByRole('listbox'))
    await expect(combobox).toHaveAttribute('aria-expanded', 'true')
    await userEvent.click(document.body)
    await expect(combobox).toHaveAttribute('aria-expanded', 'false')
  },
}

/** In controlled mode the shown value follows the `value` prop, not the click. */
export const Controlled: Story = {
  args: { options: lines, value: 'sopot', name: 'destination' },
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement)
    const combobox = canvas.getByRole('combobox')
    const input = canvasElement.querySelector<HTMLInputElement>('input[name="destination"]')
    await expect(input).toHaveValue('sopot')

    await userEvent.click(combobox)
    await userEvent.click(canvas.getByRole('option', { name: 'Gdańsk Oliwa' }))
    await expect(args.onChange).toHaveBeenCalledWith('gdansk-oliwa', expect.anything())
    await expect(combobox).toHaveTextContent('Sopot')
    await expect(input).toHaveValue('sopot')
  },
}

/** The `Example` form keeps the value in state: picking updates the field and its message. */
export const ControlledWithState: Story = {
  ...Example,
  name: 'Controlled with state',
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    const combobox = canvas.getByRole('combobox')
    await userEvent.click(combobox)
    await userEvent.click(canvas.getByRole('option', { name: /Sopot/ }))
    await expect(combobox).toHaveTextContent('Sopot')
    await expect(canvas.getByText('Travel time: SKM · 17 min.')).toBeVisible()
    await expect(canvasElement.querySelector('input[name="destination"]')).toHaveValue('sopot')
  },
}

/** Read-only and disabled selects ignore keys and clicks. */
export const ReadOnlyIgnoresInput: Story = {
  args: { options: lines, readOnly: true, defaultValue: 'sopot', defaultOpen: true },
  play: async ({ args, canvasElement }) => {
    const combobox = within(canvasElement).getByRole('combobox')
    await expect(combobox).toHaveAttribute('aria-expanded', 'false')
    await expect(combobox).toHaveAttribute('aria-readonly', 'true')

    combobox.focus()
    await userEvent.keyboard('{ArrowDown}')
    await userEvent.click(combobox)
    await expect(combobox).toHaveAttribute('aria-expanded', 'false')
    await expect(args.onChange).not.toHaveBeenCalled()
  },
}
