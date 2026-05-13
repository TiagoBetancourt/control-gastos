import Joi from 'joi'

export const registerSchema = Joi.object({

  name: Joi.string()
  .min(3)
  .max(50)
  .required()
  .messages({
    'string.empty': 'El nombre es obligatorio',
    'string.min': 'El nombre debe tener mínimo 3 caracteres',
    'string.max': 'El nombre no puede superar 50 caracteres'
  }),

  email: Joi.string()
  .email()
  .required()
  .messages({
    'string.email': 'Correo inválido',
    'string.empty': 'El correo es obligatorio'
  }),

  password: Joi.string()
  .min(6)
  .required()
  .messages({
    'string.min': 'La contraseña debe tener mínimo 6 caracteres',
    'string.empty': 'La contraseña es obligatoria'
  }),

})

export const loginSchema = Joi.object({

  email: Joi.string()
    .email()
    .required(),

  password: Joi.string()
    .required()

})