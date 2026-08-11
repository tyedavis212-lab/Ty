import { render } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { Icon } from '../components/Icons';

const NAMES = ['xp', 'streak', 'back', 'check', 'x', 'lock'] as const;

describe('Icon', () => {
  it.each(NAMES)('renders an svg for the "%s" icon', (name) => {
    const { container } = render(<Icon name={name} />);
    const svg = container.querySelector('svg');

    expect(svg).not.toBeNull();
    expect(svg!.getAttribute('viewBox')).toBe('0 0 24 24');
  });

  it('applies the provided className to the svg', () => {
    const { container } = render(<Icon name="check" className="w-8 h-8 text-emerald-500" />);

    expect(container.querySelector('svg')).toHaveClass('w-8', 'h-8', 'text-emerald-500');
  });

  it('renders nothing for an unknown icon name', () => {
    const { container } = render(<Icon name="does-not-exist" />);

    expect(container).toBeEmptyDOMElement();
  });
});
