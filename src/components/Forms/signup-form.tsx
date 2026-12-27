import { useState } from "react"
import { Eye, EyeOff, LoaderCircle } from "lucide-react"
import { Link, useNavigate } from "react-router-dom"
import { useForm } from "react-hook-form"
import { getAuthErrorMessage } from "../../apis/auth-error"
import { useAuth } from "../../hooks/useAuth"
import { cn } from "../../lib/utils"
import type { RegisterPayLoad } from "../../types/auth.types"
import { Button } from "../ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "../ui/card"
import { Field, FieldDescription, FieldGroup, FieldLabel } from "../ui/field"
import { Input } from "../ui/input"

export function SignupForm({ className, ...props }: React.ComponentProps<"div">) {
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<RegisterPayLoad>()
  const { register: signUp, loading } = useAuth()
  const navigate = useNavigate()
  const [serverError, setServerError] = useState("")
  const [showPassword, setShowPassword] = useState(false)

  const onSubmit = async (data: RegisterPayLoad) => {
    setServerError("")
    try {
      const response = await signUp({
        username: data.username.trim().toLowerCase().replace(/\s+/g, ""),
        email: data.email,
        password: data.password,
      })
      navigate("/login", {
        replace: true,
        state: { notice: response.message || "Account created. Please sign in." },
      })
    } catch (error) {
      setServerError(getAuthErrorMessage(error, "Could not create your account. Please try again."))
    }
  }

  return (
    <div className={cn("flex flex-col", className)} {...props}>
      <Card className="border-border/80 shadow-sm">
        <CardHeader className="pb-4 text-left">
          <CardTitle className="text-2xl tracking-tight">Create your account</CardTitle>
          <CardDescription>Save your tasks and pick them up on any device.</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-5">
            {serverError && (
              <p role="alert" className="rounded-lg border border-destructive/30 bg-destructive/5 px-3 py-2.5 text-sm text-destructive">
                {serverError}
              </p>
            )}
            <FieldGroup className="gap-4">
              <Field>
                <FieldLabel htmlFor="signup-username">Username</FieldLabel>
                <Input
                  id="signup-username"
                  type="text"
                  autoComplete="username"
                  autoCapitalize="none"
                  spellCheck={false}
                  placeholder="Your name"
                  className="h-10"
                  aria-invalid={Boolean(errors.username)}
                  aria-describedby={errors.username ? "signup-username-error" : "signup-username-help"}
                  {...register("username", {
                    required: "Enter a username.",
                    validate: (value) =>
                      value.replace(/\s+/g, "").length >= 3 ||
                      "Use at least 3 characters, not counting spaces.",
                  })}
                />
                {errors.username ? (
                  <p id="signup-username-error" role="alert" className="text-sm text-destructive">
                    {errors.username.message}
                  </p>
                ) : (
                  <p id="signup-username-help" className="text-xs text-muted-foreground">
                    At least 3 characters. Spaces are removed.
                  </p>
                )}
              </Field>
              <Field>
                <FieldLabel htmlFor="signup-email">Email</FieldLabel>
                <Input
                  id="signup-email"
                  type="email"
                  autoComplete="email"
                  autoCapitalize="none"
                  spellCheck={false}
                  inputMode="email"
                  placeholder="you@example.com"
                  className="h-10"
                  aria-invalid={Boolean(errors.email)}
                  aria-describedby={errors.email ? "signup-email-error" : undefined}
                  {...register("email", {
                    required: "Enter your email address.",
                    pattern: {
                      value: /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i,
                      message: "Enter a valid email address.",
                    },
                  })}
                />
                {errors.email && (
                  <p id="signup-email-error" role="alert" className="text-sm text-destructive">
                    {errors.email.message}
                  </p>
                )}
              </Field>
              <Field>
                <FieldLabel htmlFor="signup-password">Password</FieldLabel>
                <div className="relative">
                  <Input
                    id="signup-password"
                    type={showPassword ? "text" : "password"}
                    autoComplete="new-password"
                    className="h-10 pr-11"
                    aria-invalid={Boolean(errors.password)}
                    aria-describedby={errors.password ? "signup-password-error" : "signup-password-help"}
                    {...register("password", {
                      required: "Choose a password.",
                      minLength: { value: 8, message: "Use at least 8 characters." },
                    })}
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
                {errors.password ? (
                  <p id="signup-password-error" role="alert" className="text-sm text-destructive">
                    {errors.password.message}
                  </p>
                ) : (
                  <p id="signup-password-help" className="text-xs text-muted-foreground">
                    Use at least 8 characters.
                  </p>
                )}
              </Field>
              <Field>
                <Button type="submit" size="lg" className="w-full" disabled={loading || isSubmitting}>
                  {(loading || isSubmitting) && <LoaderCircle aria-hidden="true" className="animate-spin" />}
                  {loading || isSubmitting ? "Creating account..." : "Create account"}
                </Button>
                <FieldDescription className="text-center">
                  Already have an account?{" "}
                  <Link to="/login" className="font-medium text-foreground underline underline-offset-4">
                    Sign in
                  </Link>
                </FieldDescription>
              </Field>
            </FieldGroup>
            <p className="text-xs leading-5 text-muted-foreground">
              If email confirmation is enabled, check your inbox before signing in.
            </p>
          </form>
        </CardContent>
      </Card>
    </div>
  )
}
