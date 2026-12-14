import type { Meta, StoryObj } from '@storybook/react-vite'
import { expect, fn, userEvent, within } from 'storybook/test'
import { Button } from '../Button/Button'
import { Card, type CardProps } from './Card'

const footer = (
  <>
    <Button variant="ghost" size="small">
      Edit
    </Button>
    <Button variant="primary" size="small">
      Open map
    </Button>
  </>
)

const base: CardProps = {
  title: 'Saved routes',
  subtitle: '3 routes · today',
  icon: 'list-details',
  label: 'New',
  defaultFavorite: false,
  children: 'Your car-free routes to the beach, ready to open on the map.',
  footer,
}

const meta = {
  title: 'Components/Card',
  component: Card,
  parameters: {
    layout: 'padded',
    design: {
      type: 'figma',
      url: 'https://www.figma.com/design/jfdFFhtEQ8Ol23O2I1pR3x/Shachi-UI?node-id=129-3505',
    },
  },
  args: { ...base, style: { width: 320 } },
  argTypes: {
    icon: { control: 'select', options: [undefined, 'list-details', 'map-2', 'bike-route', 'beach'] },
    footer: { table: { disable: true } },
  },
} satisfies Meta<typeof Card>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const Collapsible: Story = {
  args: { collapsible: true },
}

export const CollapsibleExpanded: Story = {
  args: { collapsible: true, defaultExpanded: true },
}

export const Minimal: Story = {
  args: { subtitle: undefined, label: undefined, icon: undefined, showFavorite: false, defaultFavorite: undefined, footer: undefined },
}

/** Hover and focus are pinned with inline overrides, so every state shows at once. */
const previewCss =
  '.card-preview--hover .card__header{background:var(--color-brand-sea-bg)}' +
  '.card-preview--hover .card__icon{background:var(--color-bg-card)}' +
  '.card-preview--hover .card__subtitle{color:var(--color-brand-neutral-800)}' +
  '.card-preview--focus .card__header{box-shadow:inset 0 0 0 2px var(--color-brand-sea-light)}'

export const AllStates: Story = {
  render: () => (
    <div style={{ display: 'grid', gap: 24, fontFamily: 'Inter, system-ui, sans-serif' }}>
      <style>{previewCss}</style>
      <div style={{ display: 'grid', gap: 8 }}>
        <span style={{ fontSize: 12, color: 'var(--color-text-secondary)' }}>Not collapsible</span>
        <Card {...base} style={{ width: 320 }} />
      </div>
      {[false, true].map((expanded) => (
        <div key={String(expanded)} style={{ display: 'grid', gap: 8 }}>
          <span style={{ fontSize: 12, color: 'var(--color-text-secondary)' }}>
            Collapsible, {expanded ? 'expanded' : 'collapsed'}: rest, hover, focus
          </span>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 24, alignItems: 'start' }}>
            {['', 'card-preview--hover', 'card-preview--focus'].map((state) => (
              <Card key={state} {...base} collapsible expanded={expanded} className={state || undefined} style={{ width: 320 }} />
            ))}
          </div>
        </div>
      ))}
    </div>
  ),
}

/* ---------- Interaction tests ---------- */

/** The header toggles the body and reports the new state. */
export const TogglesExpanded: Story = {
  args: { collapsible: true, onExpandedChange: fn() },
  play: async ({ args, canvasElement }) => {
    const toggle = within(canvasElement).getByRole('button', { name: /Saved routes/ })
    const content = canvasElement.querySelector('.card__content')!
    await expect(toggle).toHaveAttribute('aria-expanded', 'false')
    await expect(toggle).toHaveAttribute('aria-controls', content.id)
    await expect(content).toHaveAttribute('inert')

    await userEvent.click(toggle)
    await expect(args.onExpandedChange).toHaveBeenCalledWith(true)
    await expect(toggle).toHaveAttribute('aria-expanded', 'true')
    await expect(content).not.toHaveAttribute('inert')

    await userEvent.click(toggle)
    await expect(args.onExpandedChange).toHaveBeenLastCalledWith(false)
    await expect(toggle).toHaveAttribute('aria-expanded', 'false')
  },
}

/** Controlled: the click is reported, but `expanded` decides. */
export const ControlledExpanded: Story = {
  args: { collapsible: true, expanded: false, onExpandedChange: fn(), children: undefined, footer: undefined },
  play: async ({ args, canvasElement }) => {
    const toggle = within(canvasElement).getByRole('button', { name: /Saved routes/ })
    await expect(toggle).not.toHaveAttribute('aria-controls')
    await userEvent.click(toggle)
    await expect(args.onExpandedChange).toHaveBeenCalledWith(true)
    await expect(toggle).toHaveAttribute('aria-expanded', 'false')
  },
}

/** The heart reports favourite changes. A custom icon node is shown as given. */
export const FavoriteToggle: Story = {
  args: {
    defaultFavorite: undefined,
    onFavoriteChange: fn(),
    favoriteLabel: 'Save to favorites',
    icon: <span data-testid="card-icon">★</span>,
  },
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement)
    await expect(canvas.getByTestId('card-icon')).toBeInTheDocument()
    await userEvent.click(canvas.getByRole('button', { name: 'Save to favorites' }))
    await expect(args.onFavoriteChange).toHaveBeenCalledWith(true)
  },
}
