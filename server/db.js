/* global process */
import sql from 'mssql/msnodesqlv8.js';

const connectionString =
  process.env.SQLSERVER_CONNECTION_STRING ||
  'Driver={ODBC Driver 17 for SQL Server};Server=(localdb)\\MSSQLLocalDB;Database=PickleballBooking;Trusted_Connection=Yes;TrustServerCertificate=Yes;';

let poolPromise;

export function getPool() {
  if (!poolPromise) {
    poolPromise = sql.connect({ connectionString });
  }

  return poolPromise;
}

export { sql };
