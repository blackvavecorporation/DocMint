import { expect, it, vi } from 'vitest';
import { NextRequest } from 'next/server';
import { DELETE } from './route';

const { tx, transaction } = vi.hoisted(() => {
  const tx = {
    document: { updateMany: vi.fn() },
    folder: { updateMany: vi.fn(), delete: vi.fn() },
  };
  return { tx, transaction: vi.fn((run: (client: typeof tx) => Promise<void>) => run(tx)) };
});

vi.mock('@/lib/prisma', () => ({
  prisma: { folder: { findFirst: async () => ({ id: 'parent' }) }, $transaction: transaction },
}));
vi.mock('@/lib/security/authorization', () => ({
  requireUserScope: async () => ({ ok: true, organizationId: 'org', userId: 'owner' }),
}));
vi.mock('@/lib/security/request', () => ({
  assertSameOrigin: () => null,
  ValidationError: class extends Error {},
}));

it('rejects the transaction containing both moves if the final delete fails', async () => {
  tx.folder.delete.mockRejectedValueOnce(new Error('delete failed'));
  const response = await DELETE(new NextRequest('http://localhost/api/folders/parent', {
    method: 'DELETE',
  }), { params: Promise.resolve({ id: 'parent' }) });
  expect(response.status).toBe(500);
  expect(transaction).toHaveBeenCalledTimes(1);
  expect(tx.document.updateMany).toHaveBeenCalledOnce();
  expect(tx.folder.updateMany).toHaveBeenCalledOnce();
  await expect(transaction.mock.results[0].value).rejects.toThrow('delete failed');
});
