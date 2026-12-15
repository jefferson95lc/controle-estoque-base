import { describe, expect, it } from 'vitest';
import * as XLSX from 'xlsx';
import { createOrderPdf, createOrderWorkbook, FinalOrder } from './orderExport';

const order: FinalOrder = { scope: 'Bezerra', start: '01/11/2026', end: '14/11/2026', weeks: 4,
  items: [{ productId: 'p1', name: 'Máscara', sku: 'SKU1', category: 'Descartáveis', unit: 'un', quantity: 36 }] };

const readPedido = (o: FinalOrder) =>
  XLSX.read(XLSX.write(createOrderWorkbook(o), { bookType: 'biff8', type: 'array' }), { type: 'array' }).Sheets['Pedido'];

describe('exportação do pedido final', () => {
  it('XLS preserva produtos, categoria e quantidades do pedido final', () => {
    const sheet = readPedido(order);
    expect(sheet.C6.v).toBe('Categoria');
    expect(sheet.A7.v).toBe('Máscara');
    expect(sheet.C7.v).toBe('Descartáveis');
    expect(sheet.E7.v).toBe(36);
  });
  it('XLS de pedido histórico salvo sem categoria continua exportável', () => {
    const legacy: FinalOrder = { ...order, items: [{ productId: 'p1', name: 'Máscara', sku: 'SKU1', unit: 'un', quantity: 36 }] };
    const sheet = readPedido(legacy);
    expect(sheet.C7.v).toBe('—');
    expect(sheet.E7.v).toBe(36);
  });
  it('PDF é um documento não vazio', () => {
    const doc = createOrderPdf(order);
    expect(doc.getNumberOfPages()).toBe(1);
    expect(doc.output('arraybuffer').byteLength).toBeGreaterThan(1000);
  });
});
