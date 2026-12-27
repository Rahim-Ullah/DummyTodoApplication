import { AuthLayout } from "../components/layouts/AuthLayout"
import { LoginForm } from "../components/Forms/login-form"

export default function LoginPage() {
  return (
    <AuthLayout>
      <LoginForm />
    </AuthLayout>
  )
}
