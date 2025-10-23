"use client";

import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Field,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Spinner } from "@/components/ui/spinner";
import { Controller, useForm } from "react-hook-form";
import * as z from "zod/v4";
import { authSchema } from "@/app/auth/_lib/schema";
import { zodResolver } from "@hookform/resolvers/zod";
import Link from "next/link";
import { signInAction } from "@/lib/auth/actions";

export function UserAuthForm({
  className,
  ...props
}: React.ComponentProps<"div">) {
  const form = useForm<z.infer<typeof authSchema>>({
    resolver: zodResolver(authSchema),
    defaultValues: {
      email: "",
      password: "",
      rememberMe: true,
    },
  });

  async function onSubmit(data: z.infer<typeof authSchema>) {
    const formData = new FormData();
    formData.append("email", data.email);
    formData.append("password", data.password);
    formData.append("rememberMe", data.rememberMe?.toString() ?? "false");
   
    await signInAction(formData);
  }

  return (
    <div className={cn("w-full", className)} {...props}>
      <form id="auth-form" onSubmit={form.handleSubmit(onSubmit)}>
        <FieldGroup className="gap-4">
          <Controller
            name="email"
            control={form.control}
            render={({ field, fieldState }) => (
              <Field data-invalid={fieldState.invalid}>
                <FieldLabel htmlFor="auth-form-email">
                  Correo electrónico
                </FieldLabel>
                <Input
                  {...field}
                  id="auth-form-email"
                  name="email"
                  placeholder="nombre@ejemplo.com"
                  type="email"
                  aria-invalid={fieldState.invalid}
                  disabled={form.formState.isSubmitting}
                />
                {fieldState.invalid && (
                  <FieldError errors={[fieldState.error]} />
                )}
              </Field>
            )}
          />
          <Controller
            name="password"
            control={form.control}
            render={({ field, fieldState }) => (
              <Field data-invalid={fieldState.invalid}>
                <FieldLabel htmlFor="auth-form-password">Contraseña</FieldLabel>
                <Input
                  {...field}
                  id="auth-form-password"
                  name="password"
                  placeholder="Ingresa tu contraseña"
                  type="password"
                  aria-invalid={fieldState.invalid}
                  disabled={form.formState.isSubmitting}
                />
                {fieldState.invalid && (
                  <FieldError errors={[fieldState.error]} />
                )}
              </Field>
            )}
          />
          <Controller
            name="rememberMe"
            control={form.control}
            render={({ field }) => (
              <div className="flex items-center gap-2">
                <Checkbox
                  id="auth-form-remember"
                  checked={field.value}
                  onCheckedChange={field.onChange}
                  disabled={form.formState.isSubmitting}
                />
                <Label
                  htmlFor="auth-form-remember"
                  className="text-sm font-normal cursor-pointer text-muted-foreground"
                >
                  Recordarme
                </Label>
              </div>
            )}
          />
          <Field>
            <Button
              type="submit"
              form="auth-form"
              disabled={form.formState.isSubmitting}
            >
              {form.formState.isSubmitting && <Spinner />}
              Iniciar sesión
            </Button>
          </Field>
        </FieldGroup>
      </form>
      <div className="mt-4 text-center">
        <p className="text-sm text-muted-foreground">
          ¿No tienes una cuenta?{" "}
          <Link
            href="/auth/signup"
            className="text-primary hover:underline font-medium"
          >
            Regístrate
          </Link>
        </p>
      </div>
    </div>
  );
}
