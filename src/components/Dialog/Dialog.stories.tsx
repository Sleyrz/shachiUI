import { useState, type FormEvent } from 'react'
import type { Meta, StoryObj } from '@storybook/react-vite'
import { expect, fn, userEvent, waitFor, within } from 'storybook/test'
import { Button } from '../Button/Button'
import { Checkbox } from '../Checkbox/Checkbox'
import { FormField } from '../FormField/FormField'
import { Dialog, type DialogLayout, type DialogProps } from './Dialog'

const figma = (nodeId: string) => ({
  design: { type: 'figma', url: `https://www.figma.com/design/jfdFFhtEQ8Ol23O2I1pR3x/Shachi-UI?node-id=${nodeId}` },
})

const content = {
  form: {
    title: 'Save route',
    description: 'Name it so you can find it later.',
    cancelLabel: 'Cancel',
    confirmLabel: 'Save route',
  },
  confirm: {
    title: 'Share your location?',
    description: 'The map uses it to show stops near you. You can turn it off in settings at any time.',
    cancelLabel: 'Not now',
    confirmLabel: 'Share location',
  },
  danger: {
    tone: 'danger' as const,
    title: 'Delete saved route?',
    description: '“Wrzeszcz → Sopot beach” will be removed from all your devices. You can’t undo this.',
    cancelLabel: 'Cancel',
    confirmLabel: 'Delete route',
  },
}

function RouteFields({ formId, onSubmit }: { formId?: string; onSubmit?: (e: FormEvent) => void }) {
  return (
    <form id={formId} onSubmit={onSubmit} style={{ display: 'contents' }}>
      <FormField label="Route name" name="name" defaultValue="Saturday at the beach" />
      <FormField control="select" label="Start stop" name="start" defaultValue="wrzeszcz">
        <option value="wrzeszcz">Gdańsk Wrzeszcz</option>
        <option value="oliwa">Gdańsk Oliwa</option>
        <option value="sopot">Sopot</option>
      </FormField>
      <Checkbox label="Notify me about delays" name="notify" defaultChecked />
    </form>
  )
}

/** Opens from a button, so the backdrop, focus trap and Esc can be tried. */
function Demo({ triggerLabel, withFields, ...args }: Partial<DialogProps> & { triggerLabel: string; withFields?: boolean }) {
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
      <Dialog
        title=""
        {...args}
        open={open}
        onClose={(reason) => close(`dismissed (${reason})`)}
        onConfirm={withFields ? undefined : () => close('confirmed')}
        confirmProps={withFields ? { type: 'submit', form: 'save-route' } : undefined}
      >
        {withFields && (
          <RouteFields
            formId="save-route"
            onSubmit={(e) => {
              e.preventDefault()
              const data = new FormData(e.target as HTMLFormElement)
              close(`saved “${data.get('name')}”`)
            }}
          />
        )}
      </Dialog>
    </div>
  )
}

const meta = {
  title: 'Components/Dialog',
  component: Dialog,
  parameters: { layout: 'padded', ...figma('142-4790') },
  args: { open: false, layout: 'auto', showClose: true, ...content.confirm },
  argTypes: {
    layout: { control: 'inline-radio', options: ['auto', 'desktop', 'mobile'] },
    tone: { control: 'inline-radio', options: ['default', 'danger'] },
    open: { table: { disable: true } },
    modal: { table: { disable: true } },
  },
} satisfies Meta<typeof Dialog>

export default meta
type Story = StoryObj<typeof meta>

export const Form: Story = {
  args: content.form,
  render: (args) => <Demo {...args} triggerLabel="Save route…" withFields />,
}

export const Confirm: Story = {
  args: content.confirm,
  render: (args) => <Demo {...args} triggerLabel="Share location…" />,
}

export const Danger: Story = {
  args: content.danger,
  render: (args) => <Demo {...args} triggerLabel="Delete route…" />,
}

/** Every Figma variant, rendered in place (`modal={false}`) so they can be compared. */
export const AllVariants: Story = {
  render: () => {
    const layouts: DialogLayout[] = ['desktop', 'mobile']
    return (
      <div style={{ display: 'grid', gap: 32, fontFamily: 'Inter, system-ui, sans-serif' }}>
        {layouts.map((layout) => (
          <div key={layout} style={{ display: 'grid', gap: 8 }}>
            <span style={{ fontSize: 12, color: 'var(--color-text-secondary)' }}>
              {layout === 'desktop' ? 'Desktop' : 'Mobile (below 480 px with layout="auto")'}
            </span>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 32, alignItems: 'start' }}>
              <Dialog modal={false} open layout={layout} {...content.form}>
                <RouteFields />
              </Dialog>
              <Dialog modal={false} open layout={layout} {...content.confirm} />
              <Dialog modal={false} open layout={layout} {...content.danger} />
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
  args: { onClose: fn(), onConfirm: fn() },
  render: function Render({ onClose, ...args }) {
    const [open, setOpen] = useState(false)
    return (
      <>
        <Button variant="primary" onClick={() => setOpen(true)}>
          Open dialog
        </Button>
        <Dialog
          {...args}
          open={open}
          onClose={(reason) => {
            onClose?.(reason)
            setOpen(false)
          }}
        />
      </>
    )
  },
}

const openDialog = async (root: HTMLElement) => {
  await userEvent.click(within(root).getByRole('button', { name: 'Open dialog' }))
  const dialog = root.querySelector('dialog')!
  await waitFor(() => expect(dialog.open).toBe(true))
  return dialog
}

/** A click on the backdrop closes it; a click on the content does not. */
export const ClosesOnBackdropClick: Story = {
  ...interactive,
  args: { ...interactive.args, onClick: fn() },
  play: async ({ args, canvasElement }) => {
    const dialog = await openDialog(canvasElement)
    await userEvent.click(within(dialog).getByRole('heading', { name: 'Share your location?' }))
    await expect(args.onClick).toHaveBeenCalledTimes(1)
    await expect(args.onClose).not.toHaveBeenCalled()

    // The <dialog> element itself is the backdrop; the panel sits inside it.
    await userEvent.click(dialog)
    await expect(args.onClose).toHaveBeenCalledWith('backdrop')
    await waitFor(() => expect(dialog.open).toBe(false))
  },
}

/** Esc fires the dialog's `cancel` event; the dialog reports it and waits for the parent. */
export const ClosesOnEscape: Story = {
  ...interactive,
  args: { ...interactive.args, onCancel: fn() },
  play: async ({ args, canvasElement }) => {
    const dialog = await openDialog(canvasElement)
    // Synthetic key presses do not trigger the browser's own Esc handling, so send its event.
    const cancel = new Event('cancel', { cancelable: true })
    dialog.dispatchEvent(cancel)
    await expect(cancel.defaultPrevented).toBe(true)
    await expect(args.onCancel).toHaveBeenCalled()
    await expect(args.onClose).toHaveBeenCalledWith('escape')
    await waitFor(() => expect(dialog.open).toBe(false))
  },
}

/** Cancel and Close report their own reasons; the main action calls onConfirm. */
export const FooterButtons: Story = {
  ...interactive,
  play: async ({ args, canvasElement }) => {
    let dialog = await openDialog(canvasElement)
    await userEvent.click(within(dialog).getByRole('button', { name: 'Share location' }))
    await expect(args.onConfirm).toHaveBeenCalledTimes(1)

    await userEvent.click(within(dialog).getByRole('button', { name: 'Not now' }))
    await expect(args.onClose).toHaveBeenCalledWith('cancel-button')
    await waitFor(() => expect(dialog.open).toBe(false))

    dialog = await openDialog(canvasElement)
    await userEvent.click(within(dialog).getByRole('button', { name: 'Close' }))
    await expect(args.onClose).toHaveBeenLastCalledWith('close-button')
    await waitFor(() => expect(dialog.open).toBe(false))
  },
}

/** Danger: an alert dialog that focuses Cancel and ignores backdrop clicks by default. */
export const DangerAutofocus: Story = {
  ...interactive,
  args: { ...interactive.args, ...content.danger },
  play: async ({ args, canvasElement }) => {
    const dialog = await openDialog(canvasElement)
    await expect(dialog).toHaveAttribute('role', 'alertdialog')
    await expect(within(dialog).getByRole('button', { name: 'Cancel' })).toHaveFocus()

    await userEvent.click(dialog)
    await expect(args.onClose).not.toHaveBeenCalled()
    await expect(dialog.open).toBe(true)
  },
}
