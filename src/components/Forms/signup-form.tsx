import { Link, useNavigate } from "react-router-dom";
import { useState } from "react";
import { cn } from "../../lib/utils";
import { Button } from "../ui/button";
import { useForm} from "react-hook-form";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "../ui/card";
import { Field, FieldGroup, FieldLabel } from "../ui/field";
import { Input } from "../ui/input";
import type { RegisterPayLoad } from "../../types/auth.types";
import { useAuth } from "../../hooks/useAuth";
import { getAuthErrorMessage } from "../../apis/auth-error"


export function SignupForm({ className, ...props }: React.ComponentProps<"div">) {
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<RegisterPayLoad>({
  });
  const { register: signUp, loading } = useAuth()
  const navigate = useNavigate()
  const [serverError, setServerError] = useState("")

  const onSubmit = async (data: RegisterPayLoad) => {
    setServerError("")
    try {
      const response = await signUp({
        username: data.username.toLowerCase().replace(/\s+/g, ""),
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
    <div className={cn("flex flex-col gap-6", className)} {...props}>
      <Card>
        <CardHeader className="text-center">
          <CardTitle className="text-xl">Create your account</CardTitle>
          <CardDescription>Enter your details below to create your account</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            {serverError && <p role="alert" className="text-sm text-destructive">{serverError}</p>}
            <FieldGroup className="flex flex-col gap-4">
              <Field>
                <FieldLabel htmlFor="username">User Name</FieldLabel>
                <Input
                  id="username"
                  type="text"
                  autoComplete="username"
                  placeholder="John Doe"
                  {...register("username", {
                    required: "User Name is required",
                    minLength: { value: 3, message: "Username must be at least 3 characters" },
                  })}
                />
                {errors.username && <span className="text-xs text-destructive">{errors.username.message}</span>}
              </Field>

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
                {errors.email && <span className="text-xs text-destructive">{errors.email.message}</span>}
              </Field>

              <Field>
                <FieldLabel htmlFor="password">Password</FieldLabel>
                <Input
                  id="password"
                  type="password"
                  autoComplete="new-password"
                  {...register("password", {
                    required: "Password is required",
                    minLength: { value: 8, message: "Minimum 8 characters" },
                  })}
                />
                {errors.password && <span className="text-xs text-destructive">{errors.password.message}</span>}
              </Field>

              <Button type="submit" className="w-full" disabled={loading || isSubmitting}>
                {loading ? "Creating account..." : "Sign Up"}
              </Button>
            </FieldGroup>
          </form>
          <div className="mt-4 text-center text-sm">
            Already have an account?{" "}
            <Link to="/login" className="underline underline-offset-4">
              Log in
            </Link>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
