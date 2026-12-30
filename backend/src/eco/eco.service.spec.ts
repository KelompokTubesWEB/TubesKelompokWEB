import { EcoService } from './eco.service';
describe('EcoService', () => {
 it('returns waste types from Prisma provider', async () => {
   const prisma: any = { wasteType: { findMany: jest.fn().mockResolvedValue([{ id: '1', name: 'Plastik' }]) } };
   const service = new EcoService(prisma);
   await expect(service.getWasteTypes()).resolves.toEqual([{ id: '1', name: 'Plastik' }]);
   expect(prisma.wasteType.findMany).toHaveBeenCalledWith({ orderBy: { name: 'asc' } });
 });
});
