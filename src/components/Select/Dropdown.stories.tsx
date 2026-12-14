import { useState } from 'react'
import type { Meta, StoryObj } from '@storybook/react-vite'
import { expect, fn, userEvent, waitFor, within } from 'storybook/test'
import { Dropdown, type DropdownItem } from './Dropdown'

const routeActions: DropdownItem[] = [
  { id: 'save', label: 'Save route', icon: 'device-floppy' },
  { id: 'share', label: 'Share', icon: 'share' },
  { id: 'copy', label: 'Copy link', icon: 'copy' },
  'divider',
  { id: 'delete', label: 'Delete route', icon: 'trash', danger: true },
]

const meta = {
  title: 'Components/Select/Dropdown',
  component: Dropdown,
  parameters: {
    layout: 'padded',
    design: {
      type: 'figma',
      url: 'https://www.figma.com/design/jfdFFhtEQ8Ol23O2I1pR3x/Shachi-UI?node-id=99-782',
    },
  },
  decorators: [
    (Story) => (
      // Leaves room for the menu, which opens below the trigger.
      <div style={{ minHeight: 280 }}>
        <Story />
      </div>
    ),
  ],
  args: {
    label: 'Route options',
    items: routeActions,
    disabled: false,
    align: 'start',
    onAction: fn(),
  },
  argTypes: {
    align: { control: 'inline-radio', options: ['start', 'end'] },
    label: { control: 'text' },
  },
} satisfies Meta<typeof Dropdown>

export default meta
type Story = StoryObj<typeof meta>

export const Closed: Story = {}

export const Open: Story = { args: { defaultOpen: true } }

export const Disabled: Story = { args: { disabled: true } }

export const WithDisabledAction: Story = {
  args: {
    defaultOpen: true,
    items: [
      { id: 'save', label: 'Save route', icon: 'device-floppy', meta: 'Already saved', disabled: true },
      ...routeActions.slice(1),
    ],
  },
}

/** Hover and focus are pinned with inline overrides, so every state shows at once. */
const previewCss =
  '.dropdown-preview--hover .dropdown__trigger{--dropdown-bg:var(--color-brand-sea-light);--dropdown-fg:var(--color-brand-sea-dark)}' +
  '.dropdown-preview--focus .dropdown__trigger{box-shadow:0 0 2px var(--spacing-3xs) var(--color-brand-sea-accent)}'

export const AllStates: Story = {
  render: (args) => (
    <div
      style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(2, 320px)',
        gap: 32,
        alignItems: 'start',
        fontFamily: 'Inter, system-ui, sans-serif',
      }}
    >
      <style>{previewCss}</style>
      {[
        { name: 'Closed', props: {} },
        { name: 'Hover', props: { className: 'dropdown-preview--hover' } },
        { name: 'Focus', props: { className: 'dropdown-preview--focus' } },
        { name: 'Disabled', props: { disabled: true } },
        { name: 'Open', props: { defaultOpen: true } },
      ].map((s) => (
        <div key={s.name} style={{ display: 'grid', gap: 8, justifyItems: 'start' }}>
          <span style={{ fontSize: 12, color: 'var(--color-text-secondary)' }}>{s.name}</span>
          <Dropdown {...args} {...s.props} />
        </div>
      ))}
    </div>
  ),
}

export const Example: Story = {
  render: function Render(args) {
    const [log, setLog] = useState<string>('No action yet.')
    return (
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          width: 480,
          padding: 16,
          border: '1px solid var(--color-border-default)',
          borderRadius: 8,
          fontFamily: 'Inter, system-ui, sans-serif',
        }}
      >
        <div style={{ display: 'grid', gap: 4 }}>
          <strong style={{ fontSize: 16 }}>Gdańsk → Hel</strong>
          <span style={{ fontSize: 14, color: 'var(--color-text-secondary)' }}>{log}</span>
        </div>
        <Dropdown {...args} align="end" onAction={(id) => setLog(`Last action: ${id}`)} />
      </div>
    )
  },
}

/* ---------- Interaction tests ---------- */

const saveRoute = fn()

const item = (root: HTMLElement, name: string) => within(root).getByRole('menuitem', { name })

/** ArrowDown, Enter and Space open on the first action, ArrowUp on the last. Esc returns focus. */
export const OpensWithKeyboard: Story = {
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement)
    const trigger = canvas.getByRole('button', { name: 'Route options' })
    trigger.focus()

    for (const key of ['{ArrowDown}', '{Enter}', ' ']) {
      await userEvent.keyboard(key)
      await expect(trigger).toHaveAttribute('aria-expanded', 'true')
      await waitFor(() => expect(item(canvasElement, 'Save route')).toHaveFocus())
      await userEvent.keyboard('{Escape}')
      await expect(canvas.queryByRole('menu')).not.toBeInTheDocument()
      await expect(trigger).toHaveFocus()
    }

    await userEvent.keyboard('{ArrowUp}')
    await waitFor(() => expect(item(canvasElement, 'Delete route')).toHaveFocus())
    await userEvent.keyboard('{Escape}')
    await expect(trigger).toHaveAttribute('aria-expanded', 'false')

    // Other keys on the trigger do nothing.
    await userEvent.keyboard('a')
    await expect(trigger).toHaveAttribute('aria-expanded', 'false')
    await expect(args.onAction).not.toHaveBeenCalled()
  },
}

/** Arrows wrap, Home and End jump, typing moves to a matching action, Enter runs it. */
export const KeyboardNavigation: Story = {
  play: async ({ args, canvasElement }) => {
    const trigger = within(canvasElement).getByRole('button', { name: 'Route options' })
    trigger.focus()
    await userEvent.keyboard('{Enter}')
    await waitFor(() => expect(item(canvasElement, 'Save route')).toHaveFocus())

    await userEvent.keyboard('{ArrowDown}')
    await expect(item(canvasElement, 'Share')).toHaveFocus()
    await userEvent.keyboard('{ArrowDown}{ArrowDown}')
    await expect(item(canvasElement, 'Delete route')).toHaveFocus()
    // Wraps from the last action to the first and back.
    await userEvent.keyboard('{ArrowDown}')
    await expect(item(canvasElement, 'Save route')).toHaveFocus()
    await userEvent.keyboard('{ArrowUp}')
    await expect(item(canvasElement, 'Delete route')).toHaveFocus()
    await userEvent.keyboard('{Home}')
    await expect(item(canvasElement, 'Save route')).toHaveFocus()
    await userEvent.keyboard('{End}')
    await expect(item(canvasElement, 'Delete route')).toHaveFocus()

    // Typeahead: "c" finds Copy link.
    await userEvent.keyboard('c')
    await expect(item(canvasElement, 'Copy link')).toHaveFocus()
    // Ctrl+letter is not typeahead.
    await userEvent.keyboard('{Control>}s{/Control}')
    await expect(item(canvasElement, 'Copy link')).toHaveFocus()

    await userEvent.keyboard('{Enter}')
    await expect(args.onAction).toHaveBeenCalledWith('copy')
    await expect(within(canvasElement).queryByRole('menu')).not.toBeInTheDocument()
    await expect(trigger).toHaveFocus()
  },
}

/** Several typed letters match the start of a longer label. */
export const TypeaheadSeveralLetters: Story = {
  play: async ({ canvasElement }) => {
    const trigger = within(canvasElement).getByRole('button', { name: 'Route options' })
    trigger.focus()
    await userEvent.keyboard('{ArrowDown}')
    await waitFor(() => expect(item(canvasElement, 'Save route')).toHaveFocus())

    await userEvent.keyboard('sh')
    await expect(item(canvasElement, 'Share')).toHaveFocus()
    // No action starts with "shx": focus stays.
    await userEvent.keyboard('x')
    await expect(item(canvasElement, 'Share')).toHaveFocus()
  },
}

/** Tab closes the menu and lets focus move on. */
export const TabClosesMenu: Story = {
  play: async ({ args, canvasElement }) => {
    const trigger = within(canvasElement).getByRole('button', { name: 'Route options' })
    trigger.focus()
    await userEvent.keyboard('{ArrowDown}')
    await waitFor(() => expect(item(canvasElement, 'Save route')).toHaveFocus())

    await userEvent.tab()
    await expect(within(canvasElement).queryByRole('menu')).not.toBeInTheDocument()
    await expect(trigger).toHaveAttribute('aria-expanded', 'false')
    await expect(args.onAction).not.toHaveBeenCalled()
  },
}

/** Clicks toggle the menu and run actions: the action's own onSelect first, then onAction. */
export const ClickToSelect: Story = {
  args: {
    items: [{ id: 'save', label: 'Save route', icon: 'device-floppy', onSelect: saveRoute }, ...routeActions.slice(1)],
  },
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement)
    const trigger = canvas.getByRole('button', { name: 'Route options' })

    await userEvent.click(trigger)
    await expect(trigger).toHaveAttribute('aria-expanded', 'true')
    await expect(trigger).toHaveAttribute('aria-controls', canvas.getByRole('menu').id)
    await userEvent.click(trigger)
    await expect(trigger).toHaveAttribute('aria-expanded', 'false')

    await userEvent.click(trigger)
    await userEvent.click(item(canvasElement, 'Save route'))
    await expect(saveRoute).toHaveBeenCalledTimes(1)
    await expect(args.onAction).toHaveBeenCalledWith('save')
    await expect(canvas.queryByRole('menu')).not.toBeInTheDocument()
    await expect(trigger).toHaveFocus()

    await userEvent.click(trigger)
    await userEvent.click(item(canvasElement, 'Delete route'))
    await expect(args.onAction).toHaveBeenLastCalledWith('delete')
  },
}

/** A press outside the dropdown closes it; a press inside does not. */
export const ClickOutsideCloses: Story = {
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement)
    const trigger = canvas.getByRole('button', { name: 'Route options' })

    await userEvent.click(trigger)
    await userEvent.click(canvas.getByRole('separator'))
    await expect(canvas.getByRole('menu')).toBeInTheDocument()

    await userEvent.click(document.body)
    await expect(canvas.queryByRole('menu')).not.toBeInTheDocument()
    await expect(args.onAction).not.toHaveBeenCalled()
  },
}

/** A disabled action is skipped by the keyboard and cannot be clicked. */
export const DisabledActionSkipped: Story = {
  args: WithDisabledAction.args,
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement)
    const trigger = canvas.getByRole('button', { name: 'Route options' })
    // defaultOpen: close first, then open again from the keyboard.
    await userEvent.click(trigger)
    trigger.focus()
    await userEvent.keyboard('{ArrowDown}')

    const save = canvas.getByRole('menuitem', { name: /Save route/ })
    await expect(save).toBeDisabled()
    await waitFor(() => expect(item(canvasElement, 'Share')).toHaveFocus())
    await userEvent.keyboard('{ArrowUp}')
    await expect(item(canvasElement, 'Delete route')).toHaveFocus()

    await userEvent.click(save, { pointerEventsCheck: 0 })
    await expect(args.onAction).not.toHaveBeenCalled()
    await expect(canvas.getByRole('menu')).toBeInTheDocument()
  },
}

/** A disabled dropdown never opens. */
export const DisabledIgnoresClicks: Story = {
  args: { disabled: true, defaultOpen: true },
  play: async ({ canvasElement }) => {
    const trigger = within(canvasElement).getByRole('button', { name: 'Route options' })
    await expect(trigger).toBeDisabled()
    await expect(trigger).toHaveAttribute('aria-expanded', 'false')
    await userEvent.click(trigger, { pointerEventsCheck: 0 })
    await expect(within(canvasElement).queryByRole('menu')).not.toBeInTheDocument()
  },
}
