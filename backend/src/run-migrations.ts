import { AppDataSource } from './data-source';

AppDataSource.initialize()
  .then(async () => {
    await AppDataSource.runMigrations();
    console.log('Migrations applied');
    process.exit(0);
  })
  .catch((err) => {
    console.error(err);
    process.exit(1);
  });

