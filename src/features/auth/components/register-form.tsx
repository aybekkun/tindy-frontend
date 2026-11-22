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
  registerInputSchema,
  useRegister,
  type RegisterInput,
} from "@/features/auth/api"

type RegisterFormProps = {
  onSuccess: () => void
  redirect?: string
}

export function RegisterForm({ onSuccess, redirect }: RegisterFormProps) {
  const registerMutation = useRegister({ onSuccess })

  const form = useForm<RegisterInput>({
    resolver: zodResolver(registerInputSchema),
    defaultValues: {
      phone: "+998",
      password: "",
      confirmPassword: "",
    },
  })

  const onSubmit = (values: RegisterInput) => {
    registerMutation.mutate({
      body: {
        phone: values.phone,
        password: values.password,
      },
    })
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Регистрация</CardTitle>
        <CardDescription>
          Создайте учётную запись для работы с задачами
        </CardDescription>
      </CardHeader>

      <CardContent>
        <form
          id="register-form"
          onSubmit={form.handleSubmit(onSubmit)}
          className="space-y-4"
          noValidate
        >
          <FieldGroup>
            <FormPhoneField
              control={form.control}
              name="phone"
              label="Номер телефона"
              description="Формат номера: +998 XX XXX-XX-XX"
              disabled={registerMutation.isPending}
            />

            <FormInput
              control={form.control}
              name="password"
              label="Пароль"
              type="password"
              autoComplete="new-password"
              placeholder="Минимум 8 символов"
              disabled={registerMutation.isPending}
            />

            <FormInput
              control={form.control}
              name="confirmPassword"
              label="Подтверждение пароля"
              type="password"
              autoComplete="new-password"
              placeholder="Повторите пароль"
              disabled={registerMutation.isPending}
            />
          </FieldGroup>

          {registerMutation.isError ? (
            <div
              role="alert"
              className="rounded-md border border-destructive/30 bg-destructive/10 px-3 py-2 text-sm text-destructive"
            >
              {registerMutation.error.message}
            </div>
          ) : null}

          <Button
            type="submit"
            className="w-full"
            disabled={registerMutation.isPending}
          >
            {registerMutation.isPending ? (
              <>
                <Loader2Icon className="animate-spin" />
                Создание аккаунта...
              </>
            ) : (
              "Зарегистрироваться"
            )}
          </Button>
        </form>
      </CardContent>

      <CardFooter className="justify-center text-sm text-muted-foreground">
        <span>
          Уже есть аккаунт?{" "}
          <Link
            to="/login"
            search={redirect ? { redirect } : undefined}
            className="font-medium text-primary underline-offset-4 hover:underline"
          >
            Войти
          </Link>
        </span>
      </CardFooter>
    </Card>
  )
}
