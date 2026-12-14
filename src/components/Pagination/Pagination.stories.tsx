import { useState } from 'react'
import type { Meta, StoryObj } from '@storybook/react-vite'
import { expect, fn, userEvent, within } from 'storybook/test'
import { Pagination, type PaginationProps } from './Pagination'

const TOTAL = 117
const PAGE_SIZE = 10

const summaryFor = (page: number) =>
  `${(page - 1) * PAGE_SIZE + 1}–${Math.min(page * PAGE_SIZE, TOTAL)} of ${TOTAL} routes`

/** Keeps the page in local state so the controls work in Storybook. */
function Controlled({ page: initial, showSummary, ...args }: PaginationProps & { showSummary?: boolean }) {
  const [page, setPage] = useState(initial)
  return (
    <Pagination
      {...args}
      page={page}
      summary={showSummary ? summaryFor(page) : undefined}
      onPageChange={(p) => {
        setPage(p)
        args.onPageChange?.(p)
      }}
    />
  )
}

const meta = {
  title: 'Components/Pagination',
  component: Pagination,
  parameters: {
    layout: 'padded',
    design: {
      type: 'figma',
      url: 'https://www.figma.com/design/jfdFFhtEQ8Ol23O2I1pR3x/Shachi-UI?node-id=173-8571',
    },
  },
  args: {
    page: 5,
    pageCount: 12,
    layout: 'auto',
    siblingCount: 1,
    boundaryCount: 1,
  },
  argTypes: {
    layout: { control: 'inline-radio', options: ['auto', 'full', 'mobile'] },
    page: { control: { type: 'number', min: 1 } },
    pageCount: { control: { type: 'number', min: 1 } },
  },
  render: (args) => <Controlled key={`${args.page}-${args.pageCount}`} {...args} showSummary />,
} satisfies Meta<typeof Pagination>

export default meta
type Story = StoryObj<typeof meta>

export const Full: Story = {}

export const FirstPage: Story = {
  args: { page: 1 },
  render: (args) => <Controlled key={args.page} {...args} />,
}

export const Mobile: Story = {
  args: { layout: 'mobile' },
}

export const Responsive: Story = {
  name: 'Auto (resize below 480 px)',
}

export const FewPages: Story = {
  args: { page: 2, pageCount: 4 },
  render: (args) => <Controlled key={args.page} {...args} />,
}

/** Hover and focus are pinned with inline overrides, so every state shows at once. */
const previewCss =
  '.page-preview--hover{--page-item-bg:var(--color-brand-sea-bg)}' +
  '.page-item.page-preview--focus{box-shadow:inset 0 0 0 2px var(--color-brand-sea-accent)}' +
  '.page-arrow.page-preview--hover{--page-arrow-bg:var(--color-brand-sea-bg)}' +
  '.page-arrow.page-preview--focus{--page-arrow-border:var(--color-brand-sea-accent);box-shadow:inset 0 0 0 1px var(--color-brand-sea-accent)}'

const caption = { fontSize: 12, color: 'var(--color-text-secondary)' }
const row = { display: 'flex', gap: 24, alignItems: 'start', fontFamily: 'Inter, system-ui, sans-serif', fontSize: 14 }
const cell = { display: 'grid', gap: 8, justifyItems: 'center' } as const

export const PageItemStates: Story = {
  parameters: {
    design: { type: 'figma', url: 'https://www.figma.com/design/jfdFFhtEQ8Ol23O2I1pR3x/Shachi-UI?node-id=173-8492' },
  },
  render: () => (
    <div style={row}>
      <style>{previewCss}</style>
      {[
        { name: 'Default', className: 'page-item', text: '5' },
        { name: 'Hover', className: 'page-item page-preview--hover', text: '5' },
        { name: 'Focus', className: 'page-item page-preview--focus', text: '5' },
        { name: 'Current', className: 'page-item page-item--current', text: '5' },
        { name: 'Gap', className: 'page-item page-item--gap', text: '…' },
      ].map((s) => (
        <div key={s.name} style={cell}>
          <span className={s.className}>{s.text}</span>
          <span style={caption}>{s.name}</span>
        </div>
      ))}
    </div>
  ),
}

export const PageArrowStates: Story = {
  parameters: {
    design: { type: 'figma', url: 'https://www.figma.com/design/jfdFFhtEQ8Ol23O2I1pR3x/Shachi-UI?node-id=173-8517' },
  },
  render: () => (
    <div style={row}>
      <style>{previewCss}</style>
      {(['previous', 'next'] as const).flatMap((dir) =>
        [
          { name: 'Default', className: 'page-arrow' },
          { name: 'Hover', className: 'page-arrow page-preview--hover' },
          { name: 'Focus', className: 'page-arrow page-preview--focus' },
          { name: 'Disabled', className: 'page-arrow', disabled: true },
        ].map((s) => (
          <div key={`${dir}-${s.name}`} style={cell}>
            <button
              type="button"
              className={s.className}
              disabled={s.disabled}
              aria-label={`${dir === 'previous' ? 'Previous' : 'Next'} page, ${s.name.toLowerCase()}`}
            >
              <svg width={12} height={12} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d={dir === 'previous' ? 'M15 6l-6 6 6 6' : 'M9 6l6 6-6 6'} />
              </svg>
            </button>
            <span style={caption}>{s.name}</span>
          </div>
        )),
      )}
    </div>
  ),
}

export const AllLayouts: Story = {
  render: () => (
    <div style={{ display: 'grid', gap: 24, justifyItems: 'start', fontFamily: 'Inter, system-ui, sans-serif' }}>
      {[
        { name: 'Full', props: { page: 5, layout: 'full' as const, summary: summaryFor(5) } },
        { name: 'First page', props: { page: 1, layout: 'full' as const } },
        { name: 'Mobile', props: { page: 5, layout: 'mobile' as const } },
      ].map((l) => (
        <div key={l.name} style={{ display: 'grid', gap: 4, width: '100%', justifyItems: 'start' }}>
          <span style={caption}>{l.name}</span>
          <Pagination pageCount={12} {...l.props} label={`Pagination, ${l.name.toLowerCase()}`} />
        </div>
      ))}
    </div>
  ),
}

/* ---------- Interaction tests ---------- */

const page = (root: HTMLElement, n: number) => within(root).getByRole('button', { name: `Page ${n}` })

/** Previous, Next and page numbers report the page to go to. The current page does nothing. */
export const NavigatesPages: Story = {
  args: { layout: 'full', onPageChange: fn() },
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement)
    await expect(page(canvasElement, 5)).toHaveAttribute('aria-current', 'page')

    await userEvent.click(canvas.getByRole('button', { name: 'Next page' }))
    await expect(args.onPageChange).toHaveBeenCalledWith(6)
    await expect(page(canvasElement, 6)).toHaveAttribute('aria-current', 'page')
    await expect(canvas.getByText('51–60 of 117 routes')).toBeVisible()

    await userEvent.click(canvas.getByRole('button', { name: 'Previous page' }))
    await expect(args.onPageChange).toHaveBeenLastCalledWith(5)

    await userEvent.click(page(canvasElement, 4))
    await expect(args.onPageChange).toHaveBeenLastCalledWith(4)

    await userEvent.click(page(canvasElement, 4))
    await expect(args.onPageChange).toHaveBeenCalledTimes(3)
  },
}

/** At the first and last page the matching arrow is disabled and does nothing. */
export const StopsAtBoundaries: Story = {
  args: { layout: 'full', page: 1, onPageChange: fn() },
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement)
    const previous = canvas.getByRole('button', { name: 'Previous page' })
    await expect(previous).toBeDisabled()
    await userEvent.click(previous, { pointerEventsCheck: 0 })
    await expect(args.onPageChange).not.toHaveBeenCalled()

    await userEvent.click(page(canvasElement, 12))
    await expect(args.onPageChange).toHaveBeenCalledWith(12)
    const next = canvas.getByRole('button', { name: 'Next page' })
    await expect(next).toBeDisabled()
    await userEvent.click(next, { pointerEventsCheck: 0 })
    await expect(args.onPageChange).toHaveBeenCalledTimes(1)
  },
}

/** The mobile layout has arrows and a status line. */
export const MobileArrows: Story = {
  args: { layout: 'mobile', onPageChange: fn() },
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement)
    await userEvent.click(canvas.getByRole('button', { name: 'Next page' }))
    await expect(args.onPageChange).toHaveBeenCalledWith(6)
    await expect(canvas.getByText('Page 6 of 12')).toBeVisible()
    await userEvent.click(canvas.getByRole('button', { name: 'Previous page' }))
    await expect(args.onPageChange).toHaveBeenLastCalledWith(5)
  },
}

/** A page past the end is clamped to the last page. */
export const ClampsPage: Story = {
  args: { layout: 'full', page: 20, pageCount: 3 },
  play: async ({ canvasElement }) => {
    await expect(page(canvasElement, 3)).toHaveAttribute('aria-current', 'page')
  },
}
