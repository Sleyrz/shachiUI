import { useState, type CSSProperties, type ReactNode } from 'react'
import type { Meta, StoryObj } from '@storybook/react-vite'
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
