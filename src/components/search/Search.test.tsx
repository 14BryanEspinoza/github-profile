import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import Search from '@/components/search/Search';

describe('Search', () => {
  it('renders a labelled search field', () => {
    render(<Search searchText="" onChange={vi.fn()} />);

    const input = screen.getByRole('searchbox', {
      name: /github username/i,
    });

    expect(input).toHaveAttribute('type', 'search');
    expect(input).toHaveAttribute('placeholder', 'Search a GitHub username…');
  });

  it('reports every keystroke to the parent', () => {
    const onChange = vi.fn();

    render(<Search searchText="" onChange={onChange} />);

    fireEvent.change(screen.getByRole('searchbox'), {
      target: { value: 'octocat' },
    });

    expect(onChange).toHaveBeenCalledWith('octocat');
  });

  it('prevents the default submit so the page does not reload', () => {
    render(<Search searchText="octocat" onChange={vi.fn()} />);

    const form = screen.getByRole('search');
    const event = new Event('submit', { bubbles: true, cancelable: true });

    fireEvent(form, event);

    expect(event.defaultPrevented).toBe(true);
  });
});
