import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Table } from './table';

const columns = [{ key: 'title', label: 'Title', sortable: true }];
const rows = [{ title: 'Charlie' }, { title: 'Alice' }, { title: 'Bob' }];

function firstDataCell() {
  const rowEls = screen.getAllByRole('row');
  // row 0 is the header row; row 1 is the first data row.
  return rowEls[1].querySelector('td')!;
}

describe('Table', () => {
  it('renders rows in the given order by default', () => {
    render(<Table columns={columns} rows={rows} />);
    expect(firstDataCell()).toHaveTextContent('Charlie');
  });

  it('sorts rows ascending/descending when the column header is clicked', async () => {
    const user = userEvent.setup();
    render(<Table columns={columns} rows={rows} />);
    const header = screen.getByRole('button', { name: 'Title' });

    await user.click(header);
    expect(firstDataCell()).toHaveTextContent('Alice');

    await user.click(header);
    expect(firstDataCell()).toHaveTextContent('Charlie');
  });

  it('sets aria-sort on the active column through unsorted, ascending and descending', async () => {
    const user = userEvent.setup();
    render(<Table columns={columns} rows={rows} />);
    const header = screen.getByRole('columnheader', { name: 'Title' });
    expect(header).not.toHaveAttribute('aria-sort');

    await user.click(screen.getByRole('button', { name: 'Title' }));
    expect(header).toHaveAttribute('aria-sort', 'ascending');

    await user.click(screen.getByRole('button', { name: 'Title' }));
    expect(header).toHaveAttribute('aria-sort', 'descending');
  });

  it('sorts text with locale rules, so accents and case do not break the order', async () => {
    const user = userEvent.setup();
    const words = [{ title: 'Zebra' }, { title: 'abacaxi' }, { title: 'água' }, { title: 'zebra' }];
    render(<Table columns={columns} rows={words} />);
    await user.click(screen.getByRole('button', { name: 'Title' }));

    const firstColumn = screen
      .getAllByRole('row')
      .slice(1)
      .map((row) => row.querySelector('td')!.textContent);
    expect(firstColumn).toEqual(['abacaxi', 'água', 'zebra', 'Zebra']);
  });

  it('sorts dates by their raw value and shows them with the column format', async () => {
    const user = userEvent.setup();
    const dateColumns = [
      {
        key: 'updatedAt',
        label: 'Updated',
        sortable: true,
        format: (value: unknown) => new Date(value as string).toLocaleDateString('en-US'),
      },
    ];
    const dates = [{ updatedAt: '2026-12-10T10:00:00Z' }, { updatedAt: '2026-12-09T10:00:00Z' }];
    render(<Table columns={dateColumns} rows={dates} />);
    await user.click(screen.getByRole('button', { name: 'Updated' }));

    expect(firstDataCell()).toHaveTextContent('12/9/2026');
    expect(screen.getAllByRole('row')[2].querySelector('td')).toHaveTextContent('12/10/2026');
  });

  it('moves to the last page when rows shrink below the current page', async () => {
    const user = userEvent.setup();
    const fiveRows = [
      { title: 'A' },
      { title: 'B' },
      { title: 'C' },
      { title: 'D' },
      { title: 'E' },
    ];
    const { rerender } = render(<Table columns={columns} rows={fiveRows} pageSize={2} />);
    await user.click(screen.getByRole('button', { name: 'Next' }));
    await user.click(screen.getByRole('button', { name: 'Next' }));
    expect(screen.getByText('Page 3 of 3')).toBeInTheDocument();

    rerender(<Table columns={columns} rows={fiveRows.slice(0, 4)} pageSize={2} />);
    expect(screen.getByText('Page 2 of 2')).toBeInTheDocument();
    expect(firstDataCell()).toHaveTextContent('C');

    await user.click(screen.getByRole('button', { name: 'Prev' }));
    expect(screen.getByText('Page 1 of 2')).toBeInTheDocument();
    expect(firstDataCell()).toHaveTextContent('A');
  });

  it('goes back to page 1 and hides the pager when the only row of page 2 is removed', async () => {
    const user = userEvent.setup();
    const { rerender } = render(<Table columns={columns} rows={rows} pageSize={2} />);
    await user.click(screen.getByRole('button', { name: 'Next' }));
    expect(screen.getByText('Page 2 of 2')).toBeInTheDocument();

    rerender(<Table columns={columns} rows={rows.slice(0, 2)} pageSize={2} />);
    expect(screen.getByRole('cell', { name: 'Charlie' })).toBeInTheDocument();
    expect(screen.getByRole('cell', { name: 'Alice' })).toBeInTheDocument();
    expect(screen.queryByText(/^Page /)).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Prev' })).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Next' })).not.toBeInTheDocument();
  });
});
