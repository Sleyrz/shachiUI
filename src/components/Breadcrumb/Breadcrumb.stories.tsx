import type { Meta, StoryObj } from '@storybook/react-vite'
import { expect, fn, userEvent, within } from 'storybook/test'
import { Breadcrumb, type BreadcrumbItem } from './Breadcrumb'

// Links go nowhere in Storybook.
const stay = (e: { preventDefault: () => void }) => e.preventDefault()

const path: BreadcrumbItem[] = [
  { label: 'Home', href: '#', icon: 'home-2', onClick: stay },
  { label: 'Saved routes', href: '#', onClick: stay },
  { label: 'Beaches', href: '#', onClick: stay },
  { label: 'Brzeźno loop' },
]

const longPath: BreadcrumbItem[] = [
  path[0],
  { label: 'Explore', href: '#', onClick: stay },
  path[1],
  { label: 'Gdańsk', href: '#', onClick: stay },
  path[2],
  path[3],
]

const meta = {
  title: 'Components/Breadcrumb',
  component: Breadcrumb,
  parameters: {
    layout: 'padded',
    design: {
      type: 'figma',
      url: 'https://www.figma.com/design/jfdFFhtEQ8Ol23O2I1pR3x/Shachi-UI?node-id=178-8688',
    },
  },
  args: {
    items: path,
    layout: 'auto',
    maxItems: 4,
    itemsAfterCollapse: 2,
  },
  argTypes: {
    layout: { control: 'inline-radio', options: ['auto', 'full', 'collapsed', 'mobile'] },
  },
} satisfies Meta<typeof Breadcrumb>

export default meta
type Story = StoryObj<typeof meta>

export const Full: Story = {}

export const Collapsed: Story = {
  name: 'Collapsed (long path)',
  args: { items: longPath },
}

export const Mobile: Story = {
  args: { layout: 'mobile' },
}

export const Responsive: Story = {
  name: 'Auto (resize below 480 px)',
  args: { items: longPath },
}

/** Hover and focus are pinned with inline overrides, so every state shows at once. */
const previewCss =
  '.crumb-preview--hover{--crumb-bg:var(--color-brand-sea-bg);--crumb-fg:var(--color-brand-sea-dark)}' +
  '.crumb-preview--hover .crumb__label{text-decoration:underline;text-underline-position:from-font}' +
  '.crumb-preview--focus{box-shadow:inset 0 0 0 2px var(--color-brand-sea-accent)}'

export const CrumbStates: Story = {
  parameters: {
    design: {
      type: 'figma',
      url: 'https://www.figma.com/design/jfdFFhtEQ8Ol23O2I1pR3x/Shachi-UI?node-id=171-8299',
    },
  },
  render: () => (
    <div style={{ display: 'flex', gap: 24, alignItems: 'start', fontFamily: 'Inter, system-ui, sans-serif', fontSize: 14 }}>
      <style>{previewCss}</style>
      {[
        { name: 'Default', className: 'crumb' },
        { name: 'Hover', className: 'crumb crumb-preview--hover' },
        { name: 'Focus', className: 'crumb crumb-preview--focus' },
        { name: 'Current', className: 'crumb crumb--current' },
      ].map((s) => (
        <div key={s.name} style={{ display: 'grid', gap: 8, justifyItems: 'center' }}>
          <span className={s.className}>
            <span className="crumb__label">Beaches</span>
          </span>
          <span style={{ fontSize: 12, color: 'var(--color-text-secondary)' }}>{s.name}</span>
        </div>
      ))}
    </div>
  ),
}

export const AllLayouts: Story = {
  render: () => (
    <div style={{ display: 'grid', gap: 24, fontFamily: 'Inter, system-ui, sans-serif' }}>
      {[
        { name: 'Full', props: { items: path, layout: 'full' as const } },
        { name: 'Collapsed', props: { items: longPath, layout: 'collapsed' as const } },
        { name: 'Mobile', props: { items: path, layout: 'mobile' as const } },
      ].map((l) => (
        <div key={l.name} style={{ display: 'grid', gap: 4 }}>
          <span style={{ fontSize: 12, color: 'var(--color-text-secondary)' }}>{l.name}</span>
          <Breadcrumb {...l.props} label={`Breadcrumb, ${l.name.toLowerCase()}`} />
        </div>
      ))}
    </div>
  ),
}

/* ---------- Interaction tests ---------- */

const openHome = fn((e: { preventDefault: () => void }) => e.preventDefault())

/** "…" reveals the hidden levels. Links call their own onClick. */
export const ExpandsCollapsedPath: Story = {
  args: {
    layout: 'collapsed',
    items: [{ ...longPath[0], onClick: openHome }, ...longPath.slice(1)],
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    await expect(canvas.queryByRole('link', { name: 'Explore' })).not.toBeInTheDocument()

    await userEvent.click(canvas.getByRole('button', { name: 'Show 3 more levels' }))
    await expect(canvas.queryByRole('button', { name: /more level/ })).not.toBeInTheDocument()
    for (const name of ['Explore', 'Saved routes', 'Gdańsk', 'Beaches']) {
      await expect(canvas.getByRole('link', { name })).toBeInTheDocument()
    }
    await expect(canvas.getByText('Brzeźno loop').closest('[aria-current]')).toHaveAttribute('aria-current', 'page')

    await userEvent.click(canvas.getAllByRole('link', { name: 'Home' })[0])
    await expect(openHome).toHaveBeenCalledTimes(1)
  },
}

/** One hidden level uses the singular label. */
export const SingleHiddenLevel: Story = {
  args: { layout: 'collapsed', items: path, itemsAfterCollapse: 2 },
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).getByRole('button', { name: 'Show 1 more level' })).toBeInTheDocument()
  },
}
