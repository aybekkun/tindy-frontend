import { zodResolver } from "@hookform/resolvers/zod"
import { Link } from "@tanstack/react-router"
import { Loader2Icon } from "lucide-react"
import { useForm } from "react-hook-form"

import { FormInput, FormPhoneField } from "@/components"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { FieldGroup } from "@/components/ui/field"
import {
  loginInputSchema,
  useLogin,
  type LoginInput,
} from "@/features/auth/api"

type LoginFormProps = {
  onSuccess: () => void
  redirect?: string
}

export function LoginForm({ onSuccess, redirect }: LoginFormProps) {
  const login = useLogin({ onSuccess })

  const form = useForm<LoginInput>({
    resolver: zodResolver(loginInputSchema),
    defaultValues: {
      phone: "+998",
      password: "",
    },
  })

  const onSubmit = (values: LoginInput) => {
    login.mutate({ body: values })
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Вход в систему</CardTitle>
        <CardDescription>
          Введите номер телефона и пароль для доступа к задачам
        </CardDescription>
      </CardHeader>

      <CardContent>
        <form
          id="login-form"
          onSubmit={form.handleSubmit(onSubmit)}
          className="space-y-4"
          noValidate
        >
          <FieldGroup>
            <FormPhoneField
              control={form.control}
              name="phone"
              label="Номер телефона"
              disabled={login.isPending}
            />

            <FormInput
              control={form.control}
              name="password"
              label="Пароль"
              type="password"
              autoComplete="current-password"
              placeholder="••••••••"
              disabled={login.isPending}
            />
          </FieldGroup>

          {login.isError ? (
            <div
              role="alert"
              className="rounded-md border border-destructive/30 bg-destructive/10 px-3 py-2 text-sm text-destructive"
            >
              {login.error.message}
            </div>
          ) : null}

          <Button type="submit" className="w-full" disabled={login.isPending}>
            {login.isPending ? (
              <>
                <Loader2Icon className="animate-spin" />
                Выполняется вход...
              </>
            ) : (
              "Войти"
            )}
          </Button>
        </form>
      </CardContent>

      <CardFooter className="justify-center text-sm text-muted-foreground">
        <span>
          Нет аккаунта?{" "}
          <Link
            to="/register"
            search={redirect ? { redirect } : undefined}
            className="font-medium text-primary underline-offset-4 hover:underline"
          >
            Зарегистрироваться
          </Link>
        </span>
      </CardFooter>
    </Card>
  )
}
