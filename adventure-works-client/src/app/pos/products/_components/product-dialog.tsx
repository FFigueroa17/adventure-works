"use client";

import { useState } from "react";
import * as React from "react";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import {
  addProductFormSchema,
  addProductSchema,
  type AddProductFormData,
} from "../_lib/schema";
import { createProduct } from "../_lib/mutations";
import { productsKeys } from "../_lib/queries";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Field,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field";
import { Spinner } from "@/components/ui/spinner";
import { Package, Receipt, DollarSign } from "lucide-react";
import { Product } from "../_lib/schema";

interface ProductDialogProps {
  children: React.ReactNode;
  product?: Product;
}

export function ProductDialog({ children, product }: ProductDialogProps) {
  const [open, setOpen] = useState(false);
  const queryClient = useQueryClient();

  const createMutation = useMutation({
    mutationFn: createProduct,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: productsKeys.withInventory() });
      setOpen(false);
      form.reset();
    },
  });

  const mode = product ? "edit" : "create";

  const form = useForm<AddProductFormData>({
    resolver: zodResolver(addProductFormSchema),
    defaultValues: {
      sku: "",
      name: "",
      description: "",
      price: "0",
      image: "",
      provider: "",
      category: "",
      quantity: "0",
      location: "",
    },
  });

  async function onSubmit(data: AddProductFormData) {
    // Transform form data to the expected format
    const transformedData = addProductSchema.parse(data);
    createMutation.mutate(transformedData);
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>{children}</DialogTrigger>
      <DialogContent className="min-w-[800px] rounded-xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>
            {mode === "edit" ? "Editar producto" : "Agregar un nuevo producto"}
          </DialogTitle>
          <DialogDescription className="sr-only" />
        </DialogHeader>

        <form
          id="add-product-form"
          onSubmit={form.handleSubmit(onSubmit)}
          className="mt-4"
        >
          <div className="grid gap-6 md:grid-cols-2">
            {/* Left Column - General Information */}
            <div className="space-y-4">
              {/* Section Header */}
              <div className="flex items-center gap-2 text-sm font-medium">
                <Package className="size-4" />
                <span className="tracking-wider uppercase text-xs">
                  INFORMACIÓN GENERAL
                </span>
              </div>

              <FieldGroup className="gap-4">
                {/* SKU */}
                <Controller
                  name="sku"
                  control={form.control}
                  render={({ field, fieldState }) => (
                    <Field data-invalid={fieldState.invalid}>
                      <FieldLabel htmlFor="product-sku">SKU</FieldLabel>
                      <div className="relative">
                        <Receipt className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
                        <Input
                          {...field}
                          id="product-sku"
                          placeholder="PROD-001"
                          className="pl-9"
                          aria-invalid={fieldState.invalid}
                          disabled={createMutation.isPending}
                        />
                      </div>
                      {fieldState.invalid && (
                        <FieldError errors={[fieldState.error]} />
                      )}
                    </Field>
                  )}
                />

                {/* Product Name */}
                <Controller
                  name="name"
                  control={form.control}
                  render={({ field, fieldState }) => (
                    <Field data-invalid={fieldState.invalid}>
                      <FieldLabel htmlFor="product-name">
                        Nombre del producto
                      </FieldLabel>
                      <div className="relative">
                        <Package className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
                        <Input
                          {...field}
                          id="product-name"
                          placeholder="Road-250 Red 48"
                          className="pl-9"
                          aria-invalid={fieldState.invalid}
                          disabled={createMutation.isPending}
                        />
                      </div>
                      {fieldState.invalid && (
                        <FieldError errors={[fieldState.error]} />
                      )}
                    </Field>
                  )}
                />

                {/* Description */}
                <Controller
                  name="description"
                  control={form.control}
                  render={({ field, fieldState }) => (
                    <Field data-invalid={fieldState.invalid}>
                      <FieldLabel htmlFor="product-description">
                        Descripción
                      </FieldLabel>
                      <div className="relative">
                        <Package className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
                        <Input
                          {...field}
                          id="product-description"
                          placeholder="Road-250 Red 48"
                          className="pl-9"
                          aria-invalid={fieldState.invalid}
                          disabled={createMutation.isPending}
                        />
                      </div>
                      {fieldState.invalid && (
                        <FieldError errors={[fieldState.error]} />
                      )}
                    </Field>
                  )}
                />

                {/* Category */}
                <Controller
                  name="category"
                  control={form.control}
                  render={({ field, fieldState }) => (
                    <Field data-invalid={fieldState.invalid}>
                      <FieldLabel htmlFor="product-category">
                        Categoría
                      </FieldLabel>
                      <div className="relative">
                        <Package className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
                        <Input
                          {...field}
                          id="product-category"
                          placeholder="Electrónica"
                          className="pl-9"
                          aria-invalid={fieldState.invalid}
                          disabled={createMutation.isPending}
                        />
                      </div>
                      {fieldState.invalid && (
                        <FieldError errors={[fieldState.error]} />
                      )}
                    </Field>
                  )}
                />

                {/* Provider */}
                <Controller
                  name="provider"
                  control={form.control}
                  render={({ field, fieldState }) => (
                    <Field data-invalid={fieldState.invalid}>
                      <FieldLabel htmlFor="product-provider">
                        Proveedor
                      </FieldLabel>
                      <div className="relative">
                        <Package className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
                        <Input
                          {...field}
                          id="product-provider"
                          placeholder="Proveedor HP"
                          className="pl-9"
                          aria-invalid={fieldState.invalid}
                          disabled={createMutation.isPending}
                        />
                      </div>
                      {fieldState.invalid && (
                        <FieldError errors={[fieldState.error]} />
                      )}
                    </Field>
                  )}
                />

                {/* Quantity */}
                <Controller
                  name="quantity"
                  control={form.control}
                  render={({ field, fieldState }) => (
                    <Field data-invalid={fieldState.invalid}>
                      <FieldLabel htmlFor="product-quantity">
                        Cantidad
                      </FieldLabel>
                      <div className="relative">
                        <Package className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
                        <Input
                          {...field}
                          id="product-quantity"
                          type="number"
                          placeholder="50"
                          className="pl-9"
                          aria-invalid={fieldState.invalid}
                          disabled={createMutation.isPending}
                        />
                      </div>
                      {fieldState.invalid && (
                        <FieldError errors={[fieldState.error]} />
                      )}
                    </Field>
                  )}
                />

                {/* Location */}
                <Controller
                  name="location"
                  control={form.control}
                  render={({ field, fieldState }) => (
                    <Field data-invalid={fieldState.invalid}>
                      <FieldLabel htmlFor="product-location">
                        Ubicación
                      </FieldLabel>
                      <div className="relative">
                        <Package className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
                        <Input
                          {...field}
                          id="product-location"
                          placeholder="Almacén Principal"
                          className="pl-9"
                          aria-invalid={fieldState.invalid}
                          disabled={createMutation.isPending}
                        />
                      </div>
                      {fieldState.invalid && (
                        <FieldError errors={[fieldState.error]} />
                      )}
                    </Field>
                  )}
                />
              </FieldGroup>
            </div>

            {/* Right Column - Image and Price */}
            <div className="space-y-4">
              {/* Section Header */}
              <div className="flex items-center gap-2 text-sm font-medium">
                <DollarSign className="size-4" />
                <span className="tracking-wider uppercase text-xs">
                  IMAGEN Y PRECIO
                </span>
              </div>

              {/* Image URL */}
              <Controller
                name="image"
                control={form.control}
                render={({ field, fieldState }) => (
                  <Field data-invalid={fieldState.invalid}>
                    <FieldLabel htmlFor="product-image">
                      URL de la imagen
                    </FieldLabel>
                    <div className="relative">
                      <Package className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
                      <Input
                        {...field}
                        id="product-image"
                        placeholder="https://example.com/laptop.jpg"
                        className="pl-9"
                        aria-invalid={fieldState.invalid}
                        disabled={createMutation.isPending}
                      />
                    </div>
                    {fieldState.invalid && (
                      <FieldError errors={[fieldState.error]} />
                    )}
                  </Field>
                )}
              />

              {/* Price */}
              <Controller
                name="price"
                control={form.control}
                render={({ field, fieldState }) => (
                  <Field data-invalid={fieldState.invalid}>
                    <FieldLabel htmlFor="product-price">Precio</FieldLabel>
                    <div className="relative">
                      <span className="absolute left-3 top-1/2 -translate-y-1/2 text-sm text-muted-foreground">
                        $
                      </span>
                      <Input
                        {...field}
                        id="product-price"
                        type="number"
                        step="0.01"
                        placeholder="799.99"
                        className="pl-7"
                        aria-invalid={fieldState.invalid}
                        disabled={createMutation.isPending}
                      />
                    </div>
                    {fieldState.invalid && (
                      <FieldError errors={[fieldState.error]} />
                    )}
                  </Field>
                )}
              />
            </div>
          </div>
        </form>

        <DialogFooter className="mt-6">
          <Button
            type="button"
            variant="outline"
            onClick={() => setOpen(false)}
            disabled={createMutation.isPending}
          >
            Cancelar
          </Button>
          <Button
            type="submit"
            form="add-product-form"
            disabled={createMutation.isPending}
          >
            {createMutation.isPending && <Spinner />}
            {mode === "edit" ? "Actualizar producto" : "Guardar producto"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
