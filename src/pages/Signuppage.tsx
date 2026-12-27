import { AuthLayout } from "../components/layouts/AuthLayout"
import { SignupForm } from "../components/Forms/signup-form"

export default function SignupPage() {
  return (
    <AuthLayout>
      <SignupForm />
    </AuthLayout>
  )
}
