import { useState, type FormEvent } from 'react'
import type { Meta, StoryObj } from '@storybook/react-vite'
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
