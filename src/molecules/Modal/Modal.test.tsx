import { describe, it, expect, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { axe } from 'vitest-axe'
import * as matchers from 'vitest-axe/matchers'
import { Modal, ModalHeader, ModalTitle, ModalDescription, ModalBody, ModalFooter, ModalCloseButton } from './Modal'

expect.extend(matchers)

function renderModal(props: Partial<React.ComponentProps<typeof Modal>> = {}) {
  const onClose = props.onClose ?? vi.fn()
  return render(
    <Modal isOpen={true} onClose={onClose} {...props}>
      <ModalHeader>
        <ModalTitle>Test Modal</ModalTitle>
        <ModalCloseButton onClick={onClose} />
      </ModalHeader>
      <ModalBody>Modal body content</ModalBody>
      <ModalFooter>
        <button>Cancel</button>
        <button>Confirm</button>
      </ModalFooter>
    </Modal>
  )
}

describe('Modal', () => {
  it('renders dialog with role="dialog"', () => {
    renderModal()
    expect(screen.getByRole('dialog', { name: 'Test Modal' })).toBeInTheDocument()
  })

  it('has aria-modal="true"', () => {
    renderModal()
    expect(screen.getByRole('dialog')).toHaveAttribute('aria-modal', 'true')
  })

  it('moves focus into the portal and returns it to the opener on close', () => {
    const opener = document.createElement('button')
    document.body.append(opener)
    opener.focus()
    const { rerender } = renderModal()
    expect(screen.getByRole('button', { name: 'Close' })).toHaveFocus()
    rerender(<Modal isOpen={false} onClose={vi.fn()}>Closed</Modal>)
    expect(opener).toHaveFocus()
    expect(screen.queryByRole('dialog')).toBeNull()
    opener.remove()
  })

  it('respects autofocus inside the portal without losing the opener', () => {
    const opener = document.createElement('button')
    document.body.append(opener)
    opener.focus()
    const { rerender } = render(
      <Modal isOpen onClose={vi.fn()} ariaLabel="Search">
        <ModalCloseButton />
        <input autoFocus aria-label="Search terms" />
      </Modal>
    )
    expect(screen.getByRole('textbox')).toHaveFocus()
    rerender(<Modal isOpen={false} onClose={vi.fn()}>Closed</Modal>)
    expect(opener).toHaveFocus()
    opener.remove()
  })

  it('renders children', () => {
    renderModal()
    expect(screen.getByText('Test Modal')).toBeInTheDocument()
    expect(screen.getByText('Modal body content')).toBeInTheDocument()
  })

  it('does not render when isOpen is false', () => {
    render(
      <Modal isOpen={false} onClose={vi.fn()}>
        <div>Hidden</div>
      </Modal>
    )
    expect(screen.queryByRole('dialog', { hidden: true })).toBeNull()
  })

  it('calls onClose on Escape key', async () => {
    const user = userEvent.setup()
    const onClose = vi.fn()
    renderModal({ onClose })
    await user.keyboard('{Escape}')
    expect(onClose).toHaveBeenCalledOnce()
  })

  it('does not call onClose on Escape when closeOnEscape is false', async () => {
    const user = userEvent.setup()
    const onClose = vi.fn()
    renderModal({ onClose, closeOnEscape: false })
    await user.keyboard('{Escape}')
    expect(onClose).not.toHaveBeenCalled()
  })

  it('applies ariaLabel when provided', () => {
    render(
      <Modal isOpen={true} onClose={vi.fn()} ariaLabel="Custom label">
        Content
      </Modal>
    )
    expect(screen.getByRole('dialog', { name: 'Custom label' })).toBeInTheDocument()
  })

  it('has displayName', () => {
    expect(Modal.displayName).toBe('Modal')
  })

  it('has no accessibility violations', async () => {
    render(
      <Modal isOpen onClose={vi.fn()}>
        <ModalHeader>
          <div>
            <ModalTitle id="sample-title">Test Modal</ModalTitle>
            <ModalDescription>A test description</ModalDescription>
          </div>
          <ModalCloseButton />
        </ModalHeader>
        <ModalBody>Modal body content</ModalBody>
        <ModalFooter>
          <button>Cancel</button>
          <button>Confirm</button>
        </ModalFooter>
      </Modal>
    )
    const dialog = screen.getByRole('dialog', { name: 'Test Modal' })
    expect(dialog).toHaveAccessibleDescription('A test description')
    expect(dialog).toHaveAttribute('aria-labelledby', 'sample-title')
    const results = await axe(dialog)
    expect(results).toHaveNoViolations()
  })
})

describe('ModalCloseButton', () => {
  it('keeps a 44px hit target with the original 16px icon', () => {
    render(<ModalCloseButton />)
    const button = screen.getByRole('button', { name: 'Close' })
    expect(button).toHaveClass('size-11', 'shrink-0')
    expect(button.querySelector('svg')).toHaveAttribute('width', '16')
  })

  it('renders with default aria-label "Close"', () => {
    render(<ModalCloseButton />)
    expect(screen.getByLabelText('Close')).toBeInTheDocument()
  })

  it('renders with custom aria-label', () => {
    render(<ModalCloseButton ariaLabel="Dismiss" />)
    expect(screen.getByLabelText('Dismiss')).toBeInTheDocument()
  })

  it('calls onClick when clicked', async () => {
    const user = userEvent.setup()
    const onClick = vi.fn()
    render(<ModalCloseButton onClick={onClick} />)
    await user.click(screen.getByLabelText('Close'))
    expect(onClick).toHaveBeenCalledOnce()
  })

  it('has displayName', () => {
    expect(ModalCloseButton.displayName).toBe('ModalCloseButton')
  })
})

describe('Modal sub-components displayNames', () => {
  it('ModalHeader', () => {
    expect(ModalHeader.displayName).toBe('ModalHeader')
  })

  it('ModalTitle', () => {
    expect(ModalTitle.displayName).toBe('ModalTitle')
  })

  it('ModalDescription', () => {
    expect(ModalDescription.displayName).toBe('ModalDescription')
  })

  it('ModalBody', () => {
    expect(ModalBody.displayName).toBe('ModalBody')
  })

  it('ModalFooter', () => {
    expect(ModalFooter.displayName).toBe('ModalFooter')
  })
})
