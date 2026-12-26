import { Link, useLocation, useNavigate } from "react-router-dom"
import { useState } from "react"
import { cn } from "../../lib/utils"
import { Button } from "../ui/button"
import { useForm} from "react-hook-form";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "../ui/card"
import {
  Field,
  FieldDescription,
  FieldGroup,
  FieldLabel,
} from "../ui/field"
import { Input } from "../ui/input"
import type { LoginPayLoad } from "../../types/auth.types";
import { useAuth } from "../../hooks/useAuth";
import { getAuthErrorMessage } from "../../apis/auth-error"


export function LoginForm({
  className,
  ...props
}: React.ComponentProps<"div">) {

  const {
      register,
      handleSubmit,
      formState: { errors, isSubmitting },
    } = useForm<LoginPayLoad>({
    });

    const { login, loading } = useAuth()
    const navigate = useNavigate()
    const location = useLocation()
    const [serverError, setServerError] = useState("")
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
    <div className={cn("flex flex-col gap-6", className)} {...props}>
      <Card>
        <CardHeader className="text-center">
          <CardTitle className="text-xl">Welcome back</CardTitle>
          <CardDescription>
Enter your email below to Login your account
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit(onSubmit)}>
            {notice && <p role="status" className="mb-4 text-sm text-green-600">{notice}</p>}
            {serverError && <p role="alert" className="mb-4 text-sm text-destructive">{serverError}</p>}
            <FieldGroup>
              <Field>
                <FieldLabel htmlFor="email">Email</FieldLabel>
                <Input
                  id="email"
                  type="email"
                  autoComplete="email"
                  placeholder="m@example.com"
                  {...register("email", {
                    required: "Email is required",
                    pattern: {
                      value: /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i,
                      message: "Invalid email address",
                    },
                  })}
                />
                {errors.email && (
                  <span className="text-xs text-destructive">
                    {errors.email.message}  
                  </span>
                )}
              </Field>
              <Field>
                <div className="flex items-center">
                  <FieldLabel htmlFor="password">Password</FieldLabel>
                </div>
                <Input
                  id="password"
                  type="password"
                  autoComplete="current-password"
                  {...register("password", { required: "Password is required" })}
                />
                {errors.password && (
                  <span className="text-xs text-destructive">
                    {errors.password.message}
                  </span>
                )}
              </Field>
              <Field>
                <Button type="submit" disabled={loading || isSubmitting}>
                  {loading ? "Signing in..." : "Login"}
                </Button>
                <FieldDescription className="text-center">
                  Don&apos;t have an account? <Link to="/signup">Sign up</Link>
                </FieldDescription>
              </Field>
            </FieldGroup>
          </form>
        </CardContent>
      </Card>
    </div>
  )
}
