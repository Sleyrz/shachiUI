import type { Meta, StoryObj } from '@storybook/react-vite'
import { fn } from 'storybook/test'
import { Input, type InputProps, type InputStatus, type InputType } from './Input'

const statuses: InputStatus[] = ['default', 'error', 'warning', 'success']
const types: InputType[] = ['email', 'text', 'tel', 'url']

/** Sample content per design Type (E-mail, Short text, Phone, URL). */
const samples: Record<
  InputType,
  {
    label: string
    placeholder: string
    value: string
    readOnly: string
    error: string
    warning: string
    success: string
  }
> = {
  email: {
    label: 'E-mail',
    placeholder: 'name@example.com',
    value: 'jan.kowalski@brand.com',
    readOnly: 'Read only: This email is managed by your organization.',
    error: 'Error: This email is already in use.',
    warning: 'Warning: Double-check this email before continuing.',
    success: 'Success: Email address verified.',
  },
  text: {
    label: 'First name',
    placeholder: 'Enter your first name',
    value: 'Jan',
    readOnly: 'Read only: This name comes from your profile.',
    error: 'Error: Enter a valid first name.',
    warning: 'Warning: Double-check the spelling.',
    success: 'Success: Name accepted.',
  },
  tel: {
    label: 'Phone number',
    placeholder: '+48 ___ ___ ___',
    value: '+48 501 234 567',
    readOnly: 'Read only: This number comes from your profile.',
    error: 'Error: Enter a valid phone number.',
    warning: 'Warning: Double-check the country code.',
    success: 'Success: Phone number verified.',
  },
  url: {
    label: 'Website URL',
    placeholder: 'https://www.example.com',
    value: 'https://example.com',
    readOnly: 'Read only: This URL comes from your profile.',
    error: 'Error: Enter a valid URL.',
    warning: 'Warning: Double-check the website address.',
    success: 'Success: URL accepted.',
  },
}

const meta = {
  title: 'Components/Input',
  component: Input,
  parameters: {
    layout: 'centered',
    design: {
      type: 'figma',
      url: 'https://www.figma.com/design/jfdFFhtEQ8Ol23O2I1pR3x/Shachi-UI?node-id=237-11252',
    },
  },
  args: {
    label: samples.email.label,
    placeholder: samples.email.placeholder,
    type: 'email',
    status: 'default',
    required: false,
    readOnly: false,
    disabled: false,
    onChange: fn(),
  },
  argTypes: {
    status: { control: 'inline-radio', options: statuses },
    type: { control: 'inline-radio', options: types },
    helperText: { control: 'text' },
    label: { control: 'text' },
  },
} satisfies Meta<typeof Input>

export default meta
type Story = StoryObj<typeof meta>

export const Empty: Story = {}

export const Filled: Story = {
  args: { defaultValue: samples.email.value },
}

export const Required: Story = {
  args: { required: true },
}

export const WithHelperText: Story = {
  args: { helperText: 'Use your work email address.' },
}

export const ReadOnly: Story = {
  args: {
    readOnly: true,
    defaultValue: samples.email.value,
    helperText: samples.email.readOnly,
  },
}

export const Error: Story = {
  args: {
    status: 'error',
    defaultValue: samples.email.value,
    helperText: samples.email.error,
  },
}

export const Warning: Story = {
  args: {
    status: 'warning',
    defaultValue: samples.email.value,
    helperText: samples.email.warning,
  },
}

export const Success: Story = {
  args: {
    status: 'success',
    defaultValue: samples.email.value,
    helperText: samples.email.success,
  },
}

export const Disabled: Story = {
  args: { disabled: true, defaultValue: samples.email.value },
}

function stateProps(type: InputType): { name: string; props: Partial<InputProps> }[] {
  const s = samples[type]
  return [
    { name: 'Empty', props: { placeholder: s.placeholder } },
    { name: 'Default', props: { defaultValue: s.value } },
    { name: 'Read only', props: { defaultValue: s.value, readOnly: true, helperText: s.readOnly } },
    { name: 'Error', props: { defaultValue: s.value, status: 'error', helperText: s.error } },
    { name: 'Warning', props: { defaultValue: s.value, status: 'warning', helperText: s.warning } },
    { name: 'Success', props: { defaultValue: s.value, status: 'success', helperText: s.success } },
    { name: 'Disabled', props: { defaultValue: s.value, disabled: true } },
  ]
}

/** Every state × type from the design. Hover and focus are live: point at or click a field. */
export const AllStates: Story = {
  parameters: { layout: 'padded' },
  render: () => (
    <div
      style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(7, 332px)',
        gap: '32px',
        alignItems: 'start',
      }}
    >
      {types.map((type) =>
        stateProps(type).map(({ name, props }) => (
          <Input
            key={`${type}-${name}`}
            type={type}
            label={samples[type].label}
            placeholder={samples[type].placeholder}
            {...props}
          />
        )),
      )}
    </div>
  ),
}
