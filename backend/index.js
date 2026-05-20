import http from 'http'
import { pool } from './config/db.js'
import bcrypt from 'bcrypt'
import jwt from 'jsonwebtoken'
import { gastoSchema } from './validations/gastoValidation.js'
import { loginSchema, registerSchema } from './validations/authValidation.js'


const allowedOrigin = 'http://localhost:5173'

//  VALIDAR TOKEN
function verifyToken(req) {
  const authHeader = req.headers['authorization']

  if (!authHeader) return null

  const token = authHeader.split(' ')[1]

  try {
    const decoded = jwt.verify(token, 'secreto_super_seguro')
    return decoded
  } catch (error) {
    return null
  }
}

function verifyAdmin(req) {

  const user = verifyToken(req)

  if (!user) {
    return null
  }

  if (user.rol !== 'admin') {
    return false
  }

  return user
}

// prueba DB
pool.query('SELECT NOW()', (err, result) => {
  if (err) {
    console.error('Error DB', err)
  } else {
    console.log('DB conectada:', result.rows)
  }
})

const server = http.createServer(async (req, res) => {

  // CORS
  res.setHeader('Access-Control-Allow-Origin', allowedOrigin)
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS')
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization')

  if (req.method === 'OPTIONS') {
    res.writeHead(200)
    return res.end()
  }

  // REGISTER
  if (req.method === 'POST' && req.url === '/register') {

    let body = ''

    req.on('data', chunk => {
      body += chunk.toString()
    })

    req.on('end', async () => {
      try {
        const data = JSON.parse(body)

        const { error } = registerSchema.validate(data)

        if (error) {
        res.writeHead(400, { 'Content-Type': 'application/json' })

        return res.end(JSON.stringify({
        error: error.details[0].message
        }))
        }

        const { name, email, password } = data

        const hashedPassword = await bcrypt.hash(password, 10)

        await pool.query(
          'INSERT INTO users (name, email, password) VALUES ($1, $2, $3)',
          [name, email, hashedPassword]
        )

        res.writeHead(200, { 'Content-Type': 'application/json' })
        res.end(JSON.stringify({ message: 'Usuario registrado' }))

      } catch (error) {
        console.error('ERROR REGISTER:', error)
        res.writeHead(500, { 'Content-Type': 'application/json' })
        res.end(JSON.stringify({ error: 'Error en el registro' }))
      }
    })

    return
  }


  // LOGIN

  if (req.method === 'POST' && req.url === '/login') {

    let body = ''

    req.on('data', chunk => {
      body += chunk.toString()
    })

    req.on('end', async () => {
      try {
        const data = JSON.parse(body)

        const { error } = loginSchema.validate(data)

        if (error) {
        res.writeHead(400, { 'Content-Type': 'application/json' })

        return res.end(JSON.stringify({
        error: error.details[0].message
        }))
        }
        
        const { email, password } = data

        const result = await pool.query(
          'SELECT * FROM users WHERE email = $1',
          [email]
        )

        const user = result.rows[0]

        if (!user) {
          res.writeHead(401, { 'Content-Type': 'application/json' })
          return res.end(JSON.stringify({ error: 'Usuario no existe' }))
        }

        const validPassword = await bcrypt.compare(password, user.password)

        if (!validPassword) {
          res.writeHead(401, { 'Content-Type': 'application/json' })
          return res.end(JSON.stringify({ error: 'Contraseña incorrecta' }))
        }

        const token = jwt.sign(
       {
        id: user.id,
        email: user.email,
        rol: user.rol
       },
       'secreto_super_seguro',
       { expiresIn: '1h' })

        res.writeHead(200, { 'Content-Type': 'application/json' })
        res.end(JSON.stringify({

          token,

        user: {
        email: user.email,
        rol: user.rol
        }
}))

      } catch (error) {
        console.error('ERROR LOGIN:', error)
        res.writeHead(500, { 'Content-Type': 'application/json' })
        res.end(JSON.stringify({ error: 'Error en login' }))
      }
    })

    return
  }


  // DASHBOARD
  if (req.method === 'GET' && req.url === '/dashboard') {

    const user = verifyToken(req)

    if (!user) {
      res.writeHead(401, { 'Content-Type': 'application/json' })
      return res.end(JSON.stringify({ error: 'No autorizado' }))
    }

    res.writeHead(200, { 'Content-Type': 'application/json' })
    res.end(JSON.stringify({
      message: 'Bienvenido al dashboard',
      user
    }))

    return
  }


  // CREAR GASTO
  if (req.method === 'POST' && req.url === '/gastos') {

    const user = verifyToken(req)

    if (!user) {
      res.writeHead(401, { 'Content-Type': 'application/json' })
      return res.end(JSON.stringify({ error: 'No autorizado' }))
    }

    let body = ''

    req.on('data', chunk => {
      body += chunk.toString()
    })

    req.on('end', async () => {
      try {
        const data = JSON.parse(body)
        
        const { error } = gastoSchema.validate(data)

        if (error) {
        res.writeHead(400, { 'Content-Type': 'application/json' })

        return res.end(JSON.stringify({
        error: error.details[0].message
        }))
        }

        const { descripcion, monto, categoria, tipo } = data
        await pool.query(`INSERT INTO gastos (user_id, descripcion, monto, categoria, tipo) 
        VALUES ($1, $2, $3, $4, $5)`,
        [user.id, descripcion, monto, categoria, tipo]
        )

        res.writeHead(200, { 'Content-Type': 'application/json' })
        res.end(JSON.stringify({ message: 'Gasto creado' }))

      } catch (error) {
        console.error(error)
        res.writeHead(500, { 'Content-Type': 'application/json' })
        res.end(JSON.stringify({ error: 'Error al crear gasto' }))
      }
    })

    return
  }

  // OBTENER GASTOS
  if (req.method === 'GET' && req.url === '/gastos') {

    const user = verifyToken(req)

    if (!user) {
      res.writeHead(401, { 'Content-Type': 'application/json' })
      return res.end(JSON.stringify({ error: 'No autorizado' }))
    }

    pool.query(
      'SELECT * FROM gastos WHERE user_id = $1 ORDER BY fecha DESC',
      [user.id],
      (err, result) => {

        if (err) {
          console.error(err)
          res.writeHead(500, { 'Content-Type': 'application/json' })
          return res.end(JSON.stringify({ error: 'Error al obtener gastos' }))
        }

        res.writeHead(200, { 'Content-Type': 'application/json' })
        res.end(JSON.stringify(result.rows))
      }
    )

    return
  }

  // ADMIN - VER USUARIOS

if (req.method === 'GET' && req.url === '/admin/users') {

  const admin = verifyAdmin(req)

  if (!admin) {

    res.writeHead(403, {
      'Content-Type': 'application/json'
    })

    return res.end(JSON.stringify({
      error: 'No autorizado'
    }))
  }

  try {

    const result = await pool.query(`
      SELECT id, name, email, rol
      FROM users
      ORDER BY id DESC
    `)

    res.writeHead(200, {
      'Content-Type': 'application/json'
    })

    res.end(JSON.stringify(result.rows))

  } catch (error) {

    console.error(error)

    res.writeHead(500, {
      'Content-Type': 'application/json'
    })

    res.end(JSON.stringify({
      error: 'Error obteniendo usuarios'
    }))
  }

  return
}

// ADMIN - ELIMINAR USUARIO

if (
  req.method === 'DELETE' &&
  req.url.startsWith('/admin/users/')
) {

  const admin = verifyAdmin(req)

  if (!admin) {

    res.writeHead(403, {
      'Content-Type': 'application/json'
    })

    return res.end(JSON.stringify({
      error: 'No autorizado'
    }))
  }

  try {

    const id = req.url.split('/')[3]

    await pool.query(
      'DELETE FROM users WHERE id = $1',
      [id]
    )

    res.writeHead(200, {
      'Content-Type': 'application/json'
    })

    res.end(JSON.stringify({
      message: 'Usuario eliminado'
    }))

  } catch (error) {

    console.error(error)

    res.writeHead(500, {
      'Content-Type': 'application/json'
    })

    res.end(JSON.stringify({
      error: 'Error eliminando usuario'
    }))
  }

  return
}

// ADMIN - ESTADISTICAS

if (req.method === 'GET' && req.url === '/admin/stats') {

  const admin = verifyAdmin(req)

  if (!admin) {

    res.writeHead(403, {
      'Content-Type': 'application/json'
    })

    return res.end(JSON.stringify({
      error: 'No autorizado'
    }))
  }

  try {

    const usuarios = await pool.query(
      'SELECT COUNT(*) FROM users'
    )

    const gastos = await pool.query(
      'SELECT COUNT(*) FROM gastos'
    )

    const dinero = await pool.query(`
      SELECT COALESCE(SUM(monto), 0) AS total
      FROM gastos
    `)

    res.writeHead(200, {
      'Content-Type': 'application/json'
    })

    res.end(JSON.stringify({

      usuarios:
        usuarios.rows[0].count,

      gastos:
        gastos.rows[0].count,

      dinero:
        dinero.rows[0].total
    }))

  } catch (error) {

    console.error(error)

    res.writeHead(500, {
      'Content-Type': 'application/json'
    })

    res.end(JSON.stringify({
      error: 'Error estadísticas'
    }))
  }

  return
}



  // BASE
  res.writeHead(200, { 'Content-Type': 'text/plain' })
  res.end('Backend funcionando')
})

server.listen(3000, () => {
  console.log('Servidor en puerto 3000')
})