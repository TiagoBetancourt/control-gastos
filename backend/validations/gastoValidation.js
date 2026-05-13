import Joi from 'joi'

export const gastoSchema = Joi.object({
  descripcion: Joi.string()
    .min(3)
    .max(100)
    .required(),

  monto: Joi.number()
    .positive()
    .required(),

  categoria: Joi.string()
    .required()
})