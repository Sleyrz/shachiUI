import { useState, type CSSProperties } from 'react'
import type { Meta, StoryObj } from '@storybook/react-vite'
import { expect, fn, userEvent, waitFor, within } from 'storybook/test'
import { Button } from '../Button/Button'
import { Switch } from '../Switch/Switch'
import { Popover, type PopoverPlacement, type PopoverProps } from './Popover'

const form = {
  title: 'Map layers',
  description: 'Choose what the map shows.',
  secondaryLabel: 'Reset',
  confirmLabel: 'Apply',
}

const confirm = {
  tone: 'danger' as const,
  title: 'Remove saved route?',
  description: 'Sopot → Brzeźno will disappear from your saved routes.',
  secondaryLabel: 'Cancel',
  confirmLabel: 'Remove',
}

function LayerSwitches() {
  return (
    <>
      <Switch label="SKM stops" defaultChecked />
      <Switch label="Bike paths" defaultChecked />
      <Switch label="Beach entrances" />
    </>
  )
}

/** Room around the trigger so the popover fits on every side. */
const stage = { display: 'grid', placeItems: 'center', minHeight: 420, fontFamily: 'Inter, system-ui, sans-serif' }

function Demo({ withSwitches, triggerLabel, ...args }: Omit<PopoverProps, 'trigger'> & { withSwitches?: boolean; triggerLabel: string }) {
  const [result, setResult] = useState<string>()
  const [open, setOpen] = useState(false)
  return (
    <div style={stage}>
      <div style={{ display: 'grid', gap: 12, justifyItems: 'center' }}>
        <Popover
          {...args}
          open={open}
          onOpenChange={(next, reason) => {
            setOpen(next)
            if (!next) setResult(`closed (${reason})`)
          }}
          onConfirm={() => {
            setOpen(false)
            setResult('confirmed')
          }}
          trigger={(props) => (
            <Button variant="ghost" {...props}>
              {triggerLabel}
            </Button>
          )}
        >
          {withSwitches ? <LayerSwitches /> : undefined}
        </Popover>
        {result && <span style={{ fontSize: 12, color: 'var(--color-text-secondary)' }}>Last result: {result}</span>}
      </div>
    </div>
  )
}

const meta = {
  title: 'Components/Popover',
  component: Popover,
  parameters: {
    layout: 'padded',
    design: {
      type: 'figma',
      url: 'https://www.figma.com/design/jfdFFhtEQ8Ol23O2I1pR3x/Shachi-UI?node-id=116-2834',
    },
  },
  args: { placement: 'bottom', showClose: true, trigger: () => null, ...form },
  argTypes: {
    placement: { control: 'inline-radio', options: ['top', 'right', 'bottom', 'left'] },
    tone: { control: 'inline-radio', options: ['default', 'danger'] },
    trigger: { table: { disable: true } },
    open: { table: { disable: true } },
    defaultOpen: { table: { disable: true } },
  },
} satisfies Meta<typeof Popover>

export default meta
type Story = StoryObj<typeof meta>

export const Form: Story = {
  render: (args) => <Demo {...args} withSwitches triggerLabel="Map layers" />,
}

export const Confirm: Story = {
  args: { ...confirm, placement: 'top' },
  render: (args) => <Demo {...args} triggerLabel="Remove route" />,
}

/** Every Figma variant, held open so they can be compared. */
export const AllPlacements: Story = {
  render: () => {
    const placements: PopoverPlacement[] = ['top', 'right', 'bottom', 'left']
    // Each cell is big enough for the card; the trigger sits on the side opposite the card.
    const cell: CSSProperties = { display: 'flex', width: 380, height: 330, padding: 8 }
    const triggerSide: Record<PopoverPlacement, CSSProperties> = {
      top: { alignItems: 'flex-end', justifyContent: 'center' },
      bottom: { alignItems: 'flex-start', justifyContent: 'center' },
      right: { alignItems: 'center', justifyContent: 'flex-start' },
      left: { alignItems: 'center', justifyContent: 'flex-end' },
    }
    return (
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, max-content)', gap: 24, fontFamily: 'Inter, system-ui, sans-serif' }}>
        {placements.flatMap((placement) =>
          [
            { key: 'form', props: form, body: <LayerSwitches /> },
            { key: 'confirm', props: confirm, body: undefined },
          ].map(({ key, props, body }) => (
            <div key={`${placement}-${key}`} style={{ ...cell, ...triggerSide[placement] }}>
              <Popover
                {...props}
                open
                placement={placement}
                trigger={(t) => (
                  <Button variant="ghost" size="small" {...t}>
                    {placement}
                  </Button>
                )}
              >
                {body}
              </Popover>
            </div>
          )),
        )}
      </div>
    )
  },
}

/* ---------- Interaction tests ---------- */

/** Uncontrolled popover with a trigger, plus another button to press outside. */
const interactive: Story = {
  args: {
    onOpenChange: fn(),
    onConfirm: fn(),
    trigger: (props) => (
      <Button variant="ghost" {...props}>
        Map layers
      </Button>
    ),
  },
  render: (args) => (
    <div style={stage}>
      <div style={{ display: 'flex', gap: 24, alignItems: 'start' }}>
        <Popover {...args}>
          <LayerSwitches />
        </Popover>
        <Button variant="ghost">Elsewhere</Button>
      </div>
    </div>
  ),
}

const triggerOf = (root: HTMLElement) => within(root).getByRole('button', { name: 'Map layers' })

/** The trigger opens it and moves focus to the card; a second press closes it. */
export const TogglesWithTrigger: Story = {
  ...interactive,
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement)
    const trigger = triggerOf(canvasElement)

    await userEvent.click(trigger)
    const card = canvas.getByRole('dialog', { name: 'Map layers' })
    await expect(args.onOpenChange).toHaveBeenCalledWith(true, undefined)
    await expect(trigger).toHaveAttribute('aria-expanded', 'true')
    await expect(trigger).toHaveAttribute('aria-controls', card.id)
    await expect(card).toHaveFocus()

    await userEvent.click(trigger)
    await expect(args.onOpenChange).toHaveBeenLastCalledWith(false, 'trigger')
    await expect(canvas.queryByRole('dialog')).not.toBeInTheDocument()
    await expect(trigger).toHaveAttribute('aria-expanded', 'false')
  },
}

/** A press outside closes it. Focus returns to the trigger unless the press focused something else. */
export const ClosesOnOutsideClick: Story = {
  ...interactive,
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement)
    const trigger = triggerOf(canvasElement)

    await userEvent.click(trigger)
    // A press inside the card keeps it open.
    await userEvent.click(canvas.getByText('Choose what the map shows.'))
    await expect(canvas.getByRole('dialog')).toBeInTheDocument()

    await userEvent.click(document.body)
    await expect(args.onOpenChange).toHaveBeenLastCalledWith(false, 'outside')
    await expect(canvas.queryByRole('dialog')).not.toBeInTheDocument()
    await waitFor(() => expect(trigger).toHaveFocus())

    await userEvent.click(trigger)
    const elsewhere = canvas.getByRole('button', { name: 'Elsewhere' })
    await userEvent.click(elsewhere)
    await expect(args.onOpenChange).toHaveBeenLastCalledWith(false, 'outside')
    // Give the focus check its turn, then make sure it left focus where the press put it.
    await new Promise((resolve) => setTimeout(resolve, 0))
    await expect(elsewhere).toHaveFocus()
  },
}

/** Esc closes it and returns focus to the trigger. */
export const ClosesOnEscape: Story = {
  ...interactive,
  play: async ({ args, canvasElement }) => {
    const trigger = triggerOf(canvasElement)
    await userEvent.click(trigger)
    // Esc on the switches inside the card bubbles up to the popover.
    await userEvent.tab()
    await userEvent.keyboard('{Escape}')
    await expect(args.onOpenChange).toHaveBeenLastCalledWith(false, 'escape')
    await expect(trigger).toHaveFocus()

    // Esc with the popover closed is left alone.
    await userEvent.keyboard('{Escape}')
    await expect(args.onOpenChange).toHaveBeenCalledTimes(2)
  },
}

/** The secondary button cancels, the close button closes, and the main action calls onConfirm. */
export const CancelAndCloseButtons: Story = {
  ...interactive,
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement)
    const trigger = triggerOf(canvasElement)

    await userEvent.click(trigger)
    await userEvent.click(canvas.getByRole('button', { name: 'Reset' }))
    await expect(args.onOpenChange).toHaveBeenLastCalledWith(false, 'cancel-button')
    await expect(trigger).toHaveFocus()

    await userEvent.click(trigger)
    await userEvent.click(canvas.getByRole('button', { name: 'Close' }))
    await expect(args.onOpenChange).toHaveBeenLastCalledWith(false, 'close-button')
    await expect(trigger).toHaveFocus()

    await userEvent.click(trigger)
    await userEvent.click(canvas.getByRole('button', { name: 'Apply' }))
    await expect(args.onConfirm).toHaveBeenCalledTimes(1)
  },
}

/** Danger tone focuses Cancel on open; a custom onSecondary replaces the default close. */
export const DangerFocusesCancel: Story = {
  ...interactive,
  args: { ...interactive.args, ...confirm, onSecondary: fn() },
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement)
    await userEvent.click(triggerOf(canvasElement))
    const cancel = canvas.getByRole('button', { name: 'Cancel' })
    await expect(cancel).toHaveFocus()
    await expect(canvas.getByRole('button', { name: 'Remove' })).toHaveClass('button--danger')

    await userEvent.click(cancel)
    await expect(args.onSecondary).toHaveBeenCalledTimes(1)
    await expect(args.onOpenChange).toHaveBeenCalledTimes(1)
  },
}

/** Controlled: requests to close are reported, but `open` decides. */
export const Controlled: Story = {
  ...interactive,
  args: { ...interactive.args, open: true },
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement)
    await userEvent.click(canvas.getByRole('button', { name: 'Close' }))
    await expect(args.onOpenChange).toHaveBeenCalledWith(false, 'close-button')
    await expect(canvas.getByRole('dialog')).toBeInTheDocument()
  },
}
