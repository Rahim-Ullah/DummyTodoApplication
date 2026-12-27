import { useState } from "react"
import { Eye, EyeOff, LoaderCircle } from "lucide-react"
import { Link, useLocation, useNavigate } from "react-router-dom"
import { useForm } from "react-hook-form"
import { getAuthErrorMessage } from "../../apis/auth-error"
import { useAuth } from "../../hooks/useAuth"
import { cn } from "../../lib/utils"
import type { LoginPayLoad } from "../../types/auth.types"
import { Button } from "../ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "../ui/card"
import { Field, FieldDescription, FieldGroup, FieldLabel } from "../ui/field"
import { Input } from "../ui/input"

export function LoginForm({ className, ...props }: React.ComponentProps<"div">) {
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginPayLoad>()
  const { login, loading } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const [serverError, setServerError] = useState("")
  const [showPassword, setShowPassword] = useState(false)
  const notice = (location.state as { notice?: string } | null)?.notice

  const onSubmit = async (data: LoginPayLoad) => {
    setServerError("")
    try {
      await login(data)
      navigate("/dashboard", { replace: true })
    } catch (error) {
      setServerError(getAuthErrorMessage(error, "Could not sign in. Please try again."))
    }
  }

  return (
    <div className={cn("flex flex-col", className)} {...props}>
      <Card className="border-border/80 shadow-sm">
        <CardHeader className="pb-4 text-left">
          <CardTitle className="text-2xl tracking-tight">Sign in</CardTitle>
          <CardDescription>Access the tasks saved to your account.</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-5">
            {notice && (
              <p role="status" className="rounded-lg border border-emerald-600/20 bg-emerald-600/5 px-3 py-2.5 text-sm text-foreground">
                {notice}
              </p>
            )}
            {serverError && (
              <p role="alert" className="rounded-lg border border-destructive/30 bg-destructive/5 px-3 py-2.5 text-sm text-destructive">
                {serverError}
              </p>
            )}
            <FieldGroup className="gap-4">
              <Field>
                <FieldLabel htmlFor="login-email">Email</FieldLabel>
                <Input
                  id="login-email"
                  type="email"
                  autoComplete="email"
                  autoCapitalize="none"
                  spellCheck={false}
                  inputMode="email"
                  placeholder="you@example.com"
                  className="h-10"
                  aria-invalid={Boolean(errors.email)}
                  aria-describedby={errors.email ? "login-email-error" : undefined}
                  {...register("email", {
                    required: "Enter your email address.",
                    pattern: {
                      value: /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i,
                      message: "Enter a valid email address.",
                    },
                  })}
                />
                {errors.email && (
                  <p id="login-email-error" role="alert" className="text-sm text-destructive">
                    {errors.email.message}
                  </p>
                )}
              </Field>
              <Field>
                <FieldLabel htmlFor="login-password">Password</FieldLabel>
                <div className="relative">
                  <Input
                    id="login-password"
                    type={showPassword ? "text" : "password"}
                    autoComplete="current-password"
                    className="h-10 pr-11"
                    aria-invalid={Boolean(errors.password)}
                    aria-describedby={errors.password ? "login-password-error" : undefined}
                    {...register("password", { required: "Enter your password." })}
                  />
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon-sm"
                    className="absolute right-1 top-1/2 -translate-y-1/2"
                    aria-label={showPassword ? "Hide password" : "Show password"}
                    aria-pressed={showPassword}
                    onClick={() => setShowPassword((visible) => !visible)}
                  >
                    {showPassword
                      ? <EyeOff aria-hidden="true" />
                      : <Eye aria-hidden="true" />}
                  </Button>
                </div>
                {errors.password && (
                  <p id="login-password-error" role="alert" className="text-sm text-destructive">
                    {errors.password.message}
                  </p>
                )}
              </Field>
              <Field>
                <Button type="submit" size="lg" className="w-full" disabled={loading || isSubmitting}>
                  {(loading || isSubmitting) && <LoaderCircle aria-hidden="true" className="animate-spin" />}
                  {loading || isSubmitting ? "Signing in..." : "Sign in"}
                </Button>
                <FieldDescription className="text-center">
                  New to TodoForge?{" "}
                  <Link to="/signup" className="font-medium text-foreground underline underline-offset-4">
                    Create an account
                  </Link>
                </FieldDescription>
              </Field>
            </FieldGroup>
          </form>
        </CardContent>
      </Card>
    </div>
  )
}
