import { AppDataSource } from './data-source';
import { Table } from './tables/table.entity';

(async () => {
  await AppDataSource.initialize();
  const repo = AppDataSource.getRepository(Table);
  const exists = await repo.count();
  if (!exists) {
    await repo.save([
      { number: 1, capacity: 2, location: 'Ventana' },
      { number: 2, capacity: 4, location: 'Centro' },
      { number: 3, capacity: 6, location: 'Terraza' },
    ]);
    console.log('Seed OK');
  } else {
    console.log('Seed skip');
  }
  process.exit(0);
})();

