export type RegisterPayLoad = {
  username: string
  email: string
  password: string
}

export type LoginPayLoad = {
  email: string
  password: string
}

export type AuthResult = {
  message: string
}
