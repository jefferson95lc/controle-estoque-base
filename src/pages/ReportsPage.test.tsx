import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import ReportsPage from './ReportsPage';

const exported = vi.hoisted(() => ({ sheets: [] as Array<Array<Record<string, unknown>>> }));

vi.mock('xlsx', () => ({
  utils: {
    json_to_sheet: (data: Array<Record<string, unknown>>) => { exported.sheets.push(data); return {}; },
    book_new: () => ({}),
    book_append_sheet: () => {},
  },
  writeFile: () => {},
}));

const app = vi.hoisted(() => ({
  movements: [{ id: 'm1', productId: 'p1', type: 'saida', quantity: 5, reason: 'Uso', date: '2026-11-20T12:00:00Z', costCenterId: 'f1' }],
  products: [{ id: 'p1', name: 'Luva PP', sku: 'SKU1', category: 'EPI', unit: 'cx', minStock: 10 }],
  costCenters: [{ id: 'f1', name: 'Bezerra', type: 'filial' }],
  matrizId: 'm',
  isMaster: false,
  clearAllMovements: vi.fn(),
  deleteMovements: vi.fn(),
}));
vi.mock('@/store/AppContext', () => ({ useApp: () => app }));
vi.mock('@/integrations/supabase/client', () => ({
  supabase: { from: () => ({ select: () => Promise.resolve({ data: [] }) }) },
}));

describe('exportação do relatório de movimentações', () => {
  it('traz a coluna Categoria com a categoria do produto', () => {
    render(<ReportsPage />);
    fireEvent.click(screen.getByRole('button', { name: 'Exportar Excel' }));
    expect(exported.sheets).toHaveLength(1);
    expect(exported.sheets[0][0]).toHaveProperty('Categoria', 'EPI');
    expect(exported.sheets[0][0]).toHaveProperty('Produto', 'Luva PP');
  });
});
