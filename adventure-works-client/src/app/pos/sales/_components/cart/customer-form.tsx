"use client";

import { Button } from "@/components/ui/button";
import {
  Field,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  FileText,
  User,
  Mail,
  MapPin,
  Hash,
  Phone,
  ArrowRight,
  ArrowLeft,
} from "lucide-react";
import { useSalesStore } from "../../_lib/store";
import { customerFormSchema, CustomerFormData } from "../../_lib/schema";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";

export function CustomerForm() {
  const setCurrentStep = useSalesStore((state) => state.setCurrentStep);
  const setCustomerData = useSalesStore((state) => state.setCustomerData);
  const customerData = useSalesStore((state) => state.customerData);

  const form = useForm<CustomerFormData>({
    resolver: zodResolver(customerFormSchema),
    defaultValues: {
      documentType: customerData?.documentType || "credito-fiscal",
      fullName: customerData?.fullName || "",
      email: customerData?.email || "",
      address: customerData?.address || "",
      dui: customerData?.dui || "",
      phone: customerData?.phone || "",
      nit: customerData?.nit || "",
    },
  });

  const onSubmit = (data: CustomerFormData) => {
    setCustomerData({
      documentType: data.documentType || "",
      fullName: data.fullName || "",
      email: data.email || "",
      address: data.address || "",
      dui: data.dui || "",
      phone: data.phone || "",
      nit: data.nit || "",
    });
    setCurrentStep("review");
  };

  const handleBack = () => {
    setCurrentStep("cart");
  };

  return (
    <form
      id="customer-form"
      onSubmit={form.handleSubmit(onSubmit)}
      className="flex flex-col gap-6 h-full"
    >
      <FieldGroup className="flex-1 gap-4">
        {/* Document Type */}
        <Controller
          name="documentType"
          control={form.control}
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid}>
              <FieldLabel htmlFor="customer-form-documentType">
                Tipo de documentos
              </FieldLabel>
              <div className="relative">
                <div className="absolute inset-y-0 start-0 flex items-center justify-center ps-3 text-muted-foreground pointer-events-none z-10">
                  <FileText className="size-3.5" />
                </div>
                <Select
                  value={field.value}
                  onValueChange={field.onChange}
                  disabled={form.formState.isSubmitting}
                >
                  <SelectTrigger
                    id="customer-form-documentType"
                    className="ps-9 w-full"
                    aria-invalid={fieldState.invalid}
                  >
                    <SelectValue placeholder="Selecciona un tipo" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="credito-fiscal">
                      Crédito fiscal
                    </SelectItem>
                    <SelectItem value="consumidor-final">
                      Consumidor final
                    </SelectItem>
                    <SelectItem value="factura">Factura</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
            </Field>
          )}
        />

        {/* Full Name */}
        <Controller
          name="fullName"
          control={form.control}
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid}>
              <FieldLabel htmlFor="customer-form-fullName">
                Nombre completo
              </FieldLabel>
              <div className="relative">
                <div className="absolute inset-y-0 start-0 flex items-center justify-center ps-3 text-muted-foreground pointer-events-none">
                  <User className="size-4" />
                </div>
                <Input
                  {...field}
                  id="customer-form-fullName"
                  placeholder="Marta Mendoza López"
                  className="ps-9"
                  aria-invalid={fieldState.invalid}
                  disabled={form.formState.isSubmitting}
                />
              </div>
              {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
            </Field>
          )}
        />

        {/* Email */}
        <Controller
          name="email"
          control={form.control}
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid}>
              <FieldLabel htmlFor="customer-form-email">
                Correo electrónico
              </FieldLabel>
              <div className="relative">
                <div className="absolute inset-y-0 start-0 flex items-center justify-center ps-3 text-muted-foreground pointer-events-none">
                  <Mail className="size-4" />
                </div>
                <Input
                  {...field}
                  id="customer-form-email"
                  type="email"
                  placeholder="laura.mendoza@example.com"
                  className="ps-9"
                  aria-invalid={fieldState.invalid}
                  disabled={form.formState.isSubmitting}
                />
              </div>
              {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
            </Field>
          )}
        />

        {/* Address */}
        <Controller
          name="address"
          control={form.control}
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid}>
              <FieldLabel htmlFor="customer-form-address">Dirección</FieldLabel>
              <div className="relative">
                <div className="absolute inset-y-0 start-0 flex items-center justify-center ps-3 text-muted-foreground pointer-events-none">
                  <MapPin className="size-4" />
                </div>
                <Input
                  {...field}
                  id="customer-form-address"
                  placeholder="Calle El Mirador, Colonia Escalón, San Salvador"
                  className="ps-9"
                  aria-invalid={fieldState.invalid}
                  disabled={form.formState.isSubmitting}
                />
              </div>
              {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
            </Field>
          )}
        />

        {/* DUI */}
        <Controller
          name="dui"
          control={form.control}
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid}>
              <FieldLabel htmlFor="customer-form-dui">DUI</FieldLabel>
              <div className="relative">
                <div className="absolute inset-y-0 start-0 flex items-center justify-center ps-3 text-muted-foreground pointer-events-none">
                  <Hash className="size-4" />
                </div>
                <Input
                  {...field}
                  id="customer-form-dui"
                  placeholder="01234567-8"
                  className="ps-9"
                  aria-invalid={fieldState.invalid}
                  disabled={form.formState.isSubmitting}
                />
              </div>
              {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
            </Field>
          )}
        />

        {/* Phone */}
        <Controller
          name="phone"
          control={form.control}
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid}>
              <FieldLabel htmlFor="customer-form-phone">
                Número de teléfono
              </FieldLabel>
              <div className="relative">
                <div className="absolute inset-y-0 start-0 flex items-center justify-center ps-3 text-muted-foreground pointer-events-none">
                  <Phone className="size-4" />
                </div>
                <Input
                  {...field}
                  id="customer-form-phone"
                  placeholder="+503 7123 4567"
                  className="ps-9"
                  aria-invalid={fieldState.invalid}
                  disabled={form.formState.isSubmitting}
                />
              </div>
              {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
            </Field>
          )}
        />

        {/* NIT */}
        <Controller
          name="nit"
          control={form.control}
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid}>
              <FieldLabel htmlFor="customer-form-nit">NIT</FieldLabel>
              <div className="relative">
                <div className="absolute inset-y-0 start-0 flex items-center justify-center ps-3 text-muted-foreground pointer-events-none">
                  <Hash className="size-4" />
                </div>
                <Input
                  {...field}
                  id="customer-form-nit"
                  placeholder="Opcional"
                  className="ps-9"
                  aria-invalid={fieldState.invalid}
                  disabled={form.formState.isSubmitting}
                />
              </div>
              {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
            </Field>
          )}
        />
      </FieldGroup>

      {/* Action Buttons */}
      <div className="grid grid-cols-2 gap-3 border-t border-border pt-4">
        <Button type="button" variant="outline" onClick={handleBack}>
          <ArrowLeft className="size-3.5" />
          Volver
        </Button>
        <Button
          type="submit"
          form="customer-form"
          disabled={form.formState.isSubmitting}
          className="bg-emerald-600 hover:bg-emerald-700"
        >
          Continuar
          <ArrowRight className="size-3.5" />
        </Button>
      </div>
    </form>
  );
}
