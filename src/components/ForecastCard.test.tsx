import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import ForecastCard from './ForecastCard';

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
  products: [{ id: 'p1', name: 'Luva PP', sku: 'SKU1', category: 'EPI', unit: 'cx', minStock: 10 }],
  movements: [{ id: 'm1', productId: 'p1', type: 'saida', quantity: 70, reason: 'Uso', date: new Date().toISOString(), costCenterId: 'f1' }],
  getStock: () => 5,
  activeCenterId: 'm',
  matrizId: 'm',
  filiais: [{ id: 'f1', name: 'Bezerra', type: 'filial' }],
  costCenters: [{ id: 'm', name: 'Matriz', type: 'matriz' }, { id: 'f1', name: 'Bezerra', type: 'filial' }],
}));
vi.mock('@/store/AppContext', () => ({ useApp: () => app }));

describe('exportação da previsão de consumo', () => {
  it('traz a coluna Categoria com a categoria do produto', () => {
    render(<ForecastCard />);
    fireEvent.click(screen.getByRole('button', { name: 'Exportar Excel' }));
    expect(exported.sheets).toHaveLength(1);
    expect(exported.sheets[0][0]).toHaveProperty('Categoria', 'EPI');
    expect(exported.sheets[0][0]).toHaveProperty('SKU', 'SKU1');
  });
});
