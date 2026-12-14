import { useState, type CSSProperties, type ReactNode } from 'react'
import type { Meta, StoryObj } from '@storybook/react-vite'
import { expect, fn, userEvent, waitFor, within } from 'storybook/test'
import { Button } from '../Button/Button'
import { Checkbox } from '../Checkbox/Checkbox'
import { FormField } from '../FormField/FormField'
import { Switch } from '../Switch/Switch'
import { Drawer, type DrawerLayout, type DrawerProps } from './Drawer'

const groupLabel: CSSProperties = { margin: 0, fontSize: 14, fontWeight: 600, color: 'var(--color-text-primary)' }
const divider: CSSProperties = { height: 1, background: 'var(--color-border-default)', border: 0, margin: 0, flexShrink: 0 }

function FilterFields() {
  return (
    <>
      <fieldset style={{ display: 'grid', gap: 12, margin: 0, padding: 0, border: 0 }}>
        <legend style={{ ...groupLabel, padding: 0, marginBottom: 12 }}>Transport</legend>
        <Checkbox label="SKM train" name="transport" value="skm" defaultChecked />
        <Checkbox label="Tram" name="transport" value="tram" defaultChecked />
        <Checkbox label="Bus" name="transport" value="bus" />
      </fieldset>
      <hr style={divider} />
      <Switch label="Step-free stops only" helperText="Lifts or ramps at the platform." />
      <FormField control="select" label="Sort by" defaultValue="nearest">
        <option value="nearest">Nearest first</option>
        <option value="name">Name A–Z</option>
        <option value="departures">Most departures</option>
      </FormField>
    </>
  )
}

function LayerFields() {
  return (
    <>
      <Switch label="Bike paths" helperText="Marked paths and lanes." defaultChecked />
      <Switch label="Tram and bus stops" helperText="Shown when you zoom in." defaultChecked />
      <Switch label="Beaches" helperText="Entrances and lifeguard posts." />
      <Switch label="Car parks" helperText="Including park and ride." />
    </>
  )
}

function EditFields() {
  return (
    <>
      <FormField label="Route name" defaultValue="Saturday at the beach" />
      <FormField control="select" label="Start stop" defaultValue="wrzeszcz">
        <option value="wrzeszcz">Gdańsk Wrzeszcz</option>
        <option value="oliwa">Gdańsk Oliwa</option>
      </FormField>
      <FormField control="select" label="Destination" defaultValue="sopot">
        <option value="sopot">Sopot beach</option>
        <option value="brzezno">Brzeźno beach</option>
      </FormField>
    </>
  )
}

const variants = {
  filters: {
    title: 'Filter stops',
    description: '12 stops match your filters.',
    secondaryLabel: 'Clear all',
    confirmLabel: 'Show 12 stops',
  },
  layers: {
    title: 'Map layers',
    description: 'Changes apply right away.',
    secondaryLabel: 'Reset',
    confirmLabel: 'Done',
  },
  edit: {
    title: 'Edit route',
    description: 'Saturday at the beach',
    secondaryLabel: 'Cancel',
    confirmLabel: 'Save changes',
  },
}

const bodies: Record<keyof typeof variants, ReactNode> = {
  filters: <FilterFields />,
  layers: <LayerFields />,
  edit: <EditFields />,
}

/** Opens from a button, so the backdrop, focus trap, Esc and drag can be tried. */
function Demo({ triggerLabel, body, ...args }: Partial<DrawerProps> & { triggerLabel: string; body: ReactNode }) {
  const [open, setOpen] = useState(false)
  const [result, setResult] = useState<string>()
  const close = (outcome: string) => {
    setOpen(false)
    setResult(outcome)
  }
  return (
    <div style={{ display: 'grid', gap: 12, justifyItems: 'start', fontFamily: 'Inter, system-ui, sans-serif' }}>
      <Button variant="primary" onClick={() => setOpen(true)}>
        {triggerLabel}
      </Button>
      {result && <span style={{ fontSize: 12, color: 'var(--color-text-secondary)' }}>Last result: {result}</span>}
      <Drawer
        title=""
        {...args}
        open={open}
        onClose={(reason) => close(`dismissed (${reason})`)}
        onConfirm={() => close('confirmed')}
        onSecondary={() => close('secondary action')}
      >
        {body}
      </Drawer>
    </div>
  )
}

const meta = {
  title: 'Components/Drawer',
  component: Drawer,
  parameters: {
    layout: 'padded',
    design: {
      type: 'figma',
      url: 'https://www.figma.com/design/jfdFFhtEQ8Ol23O2I1pR3x/Shachi-UI?node-id=147-5479',
    },
  },
  args: { open: false, layout: 'auto', showClose: true, closeOnBackdropClick: true, ...variants.filters },
  argTypes: {
    layout: { control: 'inline-radio', options: ['auto', 'side', 'sheet'] },
    open: { table: { disable: true } },
    modal: { table: { disable: true } },
  },
} satisfies Meta<typeof Drawer>

export default meta
type Story = StoryObj<typeof meta>

export const Filters: Story = {
  args: variants.filters,
  render: (args) => <Demo {...args} body={bodies.filters} triggerLabel="Filters" />,
}

export const Layers: Story = {
  args: variants.layers,
  render: (args) => <Demo {...args} body={bodies.layers} triggerLabel="Map layers" />,
}

export const Edit: Story = {
  args: variants.edit,
  render: (args) => <Demo {...args} body={bodies.edit} triggerLabel="Edit route" />,
}

export const BottomSheet: Story = {
  name: 'Bottom sheet (drag the handle down)',
  args: { ...variants.layers, layout: 'sheet' },
  render: (args) => <Demo {...args} body={bodies.layers} triggerLabel="Map layers" />,
}

/** Every Figma variant, rendered in place (`modal={false}`) so they can be compared. */
export const AllVariants: Story = {
  render: () => {
    const layouts: DrawerLayout[] = ['side', 'sheet']
    return (
      <div style={{ display: 'grid', gap: 32, fontFamily: 'Inter, system-ui, sans-serif' }}>
        {layouts.map((layout) => (
          <div key={layout} style={{ display: 'grid', gap: 8 }}>
            <span style={{ fontSize: 12, color: 'var(--color-text-secondary)' }}>
              {layout === 'side' ? 'Side panel (desktop)' : 'Bottom sheet (below 480 px with layout="auto")'}
            </span>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 32, alignItems: 'start' }}>
              {(Object.keys(variants) as (keyof typeof variants)[]).map((key) => (
                <Drawer key={key} modal={false} open layout={layout} {...variants[key]}>
                  {bodies[key]}
                </Drawer>
              ))}
            </div>
          </div>
        ))}
      </div>
    )
  },
}

/* ---------- Interaction tests ---------- */

/** Opens from a button; every dismissal goes to `args.onClose` and closes it. */
const interactive: Story = {
  args: { onClose: fn(), onConfirm: fn(), onSecondary: fn() },
  render: function Render({ onClose, ...args }) {
    const [open, setOpen] = useState(false)
    return (
      <>
        <Button variant="primary" onClick={() => setOpen(true)}>
          Open drawer
        </Button>
        <Drawer
          {...args}
          open={open}
          onClose={(reason) => {
            onClose?.(reason)
            setOpen(false)
          }}
        >
          {bodies.layers}
        </Drawer>
      </>
    )
  },
}

const openDrawer = async (root: HTMLElement) => {
  await userEvent.click(within(root).getByRole('button', { name: 'Open drawer' }))
  const dialog = within(root).getByRole('dialog', { hidden: true }) as HTMLDialogElement
  await waitFor(() => expect(dialog.open).toBe(true))
  return dialog
}

/** A click on the backdrop closes it; a click on the panel does not. */
export const ClosesOnBackdropClick: Story = {
  ...interactive,
  play: async ({ args, canvasElement }) => {
    const dialog = await openDrawer(canvasElement)

    await userEvent.click(within(dialog).getByRole('heading', { name: 'Filter stops' }))
    await expect(args.onClose).not.toHaveBeenCalled()

    // The <dialog> element itself is the backdrop; its panel fills only part of it.
    await userEvent.click(dialog)
    await expect(args.onClose).toHaveBeenCalledWith('backdrop')
    await waitFor(() => expect(dialog.open).toBe(false))
  },
}

export const BackdropClickDisabled: Story = {
  ...interactive,
  args: { ...interactive.args, closeOnBackdropClick: false, onClick: fn() },
  play: async ({ args, canvasElement }) => {
    const dialog = await openDrawer(canvasElement)
    await userEvent.click(dialog)
    await expect(args.onClick).toHaveBeenCalled()
    await expect(args.onClose).not.toHaveBeenCalled()
    await expect(dialog.open).toBe(true)
  },
}

/** Esc fires the dialog's `cancel` event; the drawer reports it and waits for the parent. */
export const ClosesOnEscape: Story = {
  ...interactive,
  args: { ...interactive.args, onCancel: fn() },
  play: async ({ args, canvasElement }) => {
    const dialog = await openDrawer(canvasElement)
    // Synthetic key presses do not trigger the browser's own Esc handling, so send its event.
    const cancel = new Event('cancel', { cancelable: true })
    dialog.dispatchEvent(cancel)
    await expect(cancel.defaultPrevented).toBe(true)
    await expect(args.onCancel).toHaveBeenCalled()
    await expect(args.onClose).toHaveBeenCalledWith('escape')
    await waitFor(() => expect(dialog.open).toBe(false))
  },
}

/** The close button dismisses; the footer buttons call their own handlers. */
export const CloseButtonAndActions: Story = {
  ...interactive,
  play: async ({ args, canvasElement }) => {
    const dialog = await openDrawer(canvasElement)
    await userEvent.click(within(dialog).getByRole('button', { name: 'Show 12 stops' }))
    await expect(args.onConfirm).toHaveBeenCalledTimes(1)
    await userEvent.click(within(dialog).getByRole('button', { name: 'Clear all' }))
    await expect(args.onSecondary).toHaveBeenCalledTimes(1)
    await expect(args.onClose).not.toHaveBeenCalled()

    await userEvent.click(within(dialog).getByRole('button', { name: 'Close' }))
    await expect(args.onClose).toHaveBeenCalledWith('close-button')
    await waitFor(() => expect(dialog.open).toBe(false))
  },
}

/** Dragging the sheet's handle down past 80 px closes it; a shorter drag snaps back. */
export const DragToClose: Story = {
  ...interactive,
  args: { ...interactive.args, layout: 'sheet' },
  play: async ({ args, canvasElement }) => {
    const dialog = await openDrawer(canvasElement)
    const handle = dialog.querySelector<HTMLElement>('.drawer__handle-area')!
    const panel = dialog.querySelector<HTMLElement>('.drawer__panel')!
    // One user-event instance, so a press in one call is still held in the next.
    const user = userEvent.setup()

    // A short drag: the panel follows the pointer, then snaps back.
    await user.pointer([
      { keys: '[MouseLeft>]', target: handle, coords: { clientX: 10, clientY: 100 } },
      { target: handle, coords: { clientX: 10, clientY: 140 } },
    ])
    await expect(panel.style.transform).toBe('translateY(40px)')
    await expect(dialog).toHaveClass('drawer--dragging')
    await user.pointer({ keys: '[/MouseLeft]', target: handle, coords: { clientX: 10, clientY: 140 } })
    await expect(dialog).not.toHaveClass('drawer--dragging')
    await expect(args.onClose).not.toHaveBeenCalled()

    // The right button does not drag.
    await user.pointer([
      { keys: '[MouseRight>]', target: handle, coords: { clientX: 10, clientY: 100 } },
      { target: handle, coords: { clientX: 10, clientY: 300 } },
      { keys: '[/MouseRight]', target: handle, coords: { clientX: 10, clientY: 300 } },
    ])
    await expect(args.onClose).not.toHaveBeenCalled()

    // A cancelled drag snaps back even past the threshold.
    await user.pointer([
      { keys: '[MouseLeft>]', target: handle, coords: { clientX: 10, clientY: 100 } },
      { target: handle, coords: { clientX: 10, clientY: 300 } },
    ])
    handle.dispatchEvent(new PointerEvent('pointercancel', { bubbles: true, pointerId: 1, clientY: 300 }))
    await waitFor(() => expect(dialog).not.toHaveClass('drawer--dragging'))
    await user.pointer({ keys: '[/MouseLeft]', target: handle, coords: { clientX: 10, clientY: 300 } })
    await expect(args.onClose).not.toHaveBeenCalled()

    // A long drag closes it.
    await user.pointer([
      { keys: '[MouseLeft>]', target: handle, coords: { clientX: 10, clientY: 100 } },
      { target: handle, coords: { clientX: 10, clientY: 200 } },
      { keys: '[/MouseLeft]', target: handle, coords: { clientX: 10, clientY: 200 } },
    ])
    await expect(args.onClose).toHaveBeenCalledWith('drag')
    await waitFor(() => expect(dialog.open).toBe(false))
  },
}
