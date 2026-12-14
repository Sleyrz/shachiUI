import { useState, type CSSProperties } from 'react'
import type { Meta, StoryObj } from '@storybook/react-vite'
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
