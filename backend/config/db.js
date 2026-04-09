import pkg from 'pg'
const { Pool } = pkg

export const pool = new Pool({
  user: 'postgres',
  host: 'localhost',
  database: 'control_gastos',
  password: 'Maletines08',
  port: 5432
})