export default defineEventHandler(async (event) => {
  const body = await readBody(event)
  const message = body?.message

  if (typeof message !== 'string' || message.trim() === '') {
    throw createError({
      statusCode: 400,
      statusMessage: 'Invalid message',
    })
  }

  return { message: message.trim() }
})