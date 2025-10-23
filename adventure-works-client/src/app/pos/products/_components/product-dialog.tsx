/* eslint-disable react-hooks/purity */
"use client";

import { useState } from "react";
import * as React from "react";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useDropzone } from "react-dropzone";
import { addProductSchema, type AddProductFormData } from "../_lib/schema";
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
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { Spinner } from "@/components/ui/spinner";
import {
  Image as ImageIcon,
  Package,
  Receipt,
  DollarSign,
  X,
} from "lucide-react";
import Image from "next/image";
import { cn } from "@/lib/utils";
import { Product } from "../_lib/types";

interface ProductDialogProps {
  children: React.ReactNode;
  product?: Product;
}

export function ProductDialog({ children, product }: ProductDialogProps) {
  const [open, setOpen] = useState(false);
  const [imagePreview, setImagePreview] = useState<string | null>(null);

  const mode = product ? "edit" : "create";

  const form = useForm<AddProductFormData>({
    resolver: zodResolver(addProductSchema),
    defaultValues: {
      name: "",
      sku: "",
      active: true,
      category: "",
      supplier: "",
      stock: 0,
      sellingPrice: 0,
      unitCost: 0,
      image: undefined,
    },
    values: {
      name: product?.name || "",
      sku: product?.sku || "",
      active: product?.status === "Activo",
      category: product?.category || "",
      supplier: product?.supplier || "",
      stock: product?.quantity || 0,
      sellingPrice: product?.price || 0,
      unitCost: product?.unitCost || 0,
    },
  });

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    accept: {
      "image/*": [".png", ".jpg", ".jpeg", ".webp"],
    },
    maxFiles: 1,
    maxSize: 4 * 1024 * 1024,
    onDrop: (acceptedFiles) => {
      const file = acceptedFiles[0];
      if (file) {
        const reader = new FileReader();
        reader.onloadend = () => {
          setImagePreview(reader.result as string);
        };
        reader.readAsDataURL(file);
        form.setValue("image", file);
      }
    },
  });

  function handleRemoveImage() {
    setImagePreview(null);
    form.setValue("image", undefined);
  }

  async function onSubmit(data: AddProductFormData) {
    // Simulate API call
    await new Promise((resolve) => setTimeout(resolve, 1000));

    // Create or update product object
    const productData: Product = {
      id:
        product?.id ||
        `product-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      name: data.name,
      sku: data.sku,
      brand: data.supplier,
      image:
        imagePreview ||
        product?.image ||
        "https://images.unsplash.com/photo-1576435728678-68d0fbf94e91?w=400&h=400&fit=crop",
      price: data.sellingPrice,
      currency: "$",
      quantity: data.stock,
      status: data.active ? "Activo" : "Inactivo",
      category: data.category,
      supplier: data.supplier,
      unitCost: data.unitCost,
    };

    // Reset form and close dialog
    form.reset();
    setImagePreview(null);
    setOpen(false);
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
                          placeholder="Mountain-100 Silver 38"
                          className="pl-9"
                          aria-invalid={fieldState.invalid}
                          disabled={form.formState.isSubmitting}
                        />
                      </div>
                      {fieldState.invalid && (
                        <FieldError errors={[fieldState.error]} />
                      )}
                    </Field>
                  )}
                />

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
                          placeholder="KKK-LLL--XXX"
                          className="pl-9"
                          aria-invalid={fieldState.invalid}
                          disabled={form.formState.isSubmitting}
                        />
                      </div>
                      {fieldState.invalid && (
                        <FieldError errors={[fieldState.error]} />
                      )}
                    </Field>
                  )}
                />

                {/* Active Checkbox */}
                <Controller
                  name="active"
                  control={form.control}
                  render={({ field }) => (
                    <div className="flex items-center gap-2">
                      <Checkbox
                        id="product-active"
                        checked={field.value}
                        onCheckedChange={field.onChange}
                        disabled={form.formState.isSubmitting}
                      />
                      <Label
                        htmlFor="product-active"
                        className="cursor-pointer text-sm font-normal"
                      >
                        Producto activo
                      </Label>
                    </div>
                  )}
                />

                <p className="text-xs text-muted-foreground -mt-2">
                  Habilitar producto en catálogo
                </p>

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
                          placeholder="Mountain Bikes"
                          className="pl-9"
                          aria-invalid={fieldState.invalid}
                          disabled={form.formState.isSubmitting}
                        />
                      </div>
                      {fieldState.invalid && (
                        <FieldError errors={[fieldState.error]} />
                      )}
                    </Field>
                  )}
                />

                {/* Supplier */}
                <Controller
                  name="supplier"
                  control={form.control}
                  render={({ field, fieldState }) => (
                    <Field data-invalid={fieldState.invalid}>
                      <FieldLabel htmlFor="product-supplier">
                        Proveedor
                      </FieldLabel>
                      <div className="relative">
                        <Package className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
                        <Input
                          {...field}
                          id="product-supplier"
                          placeholder="Contoso Ltd."
                          className="pl-9"
                          aria-invalid={fieldState.invalid}
                          disabled={form.formState.isSubmitting}
                        />
                      </div>
                      {fieldState.invalid && (
                        <FieldError errors={[fieldState.error]} />
                      )}
                    </Field>
                  )}
                />

                {/* Stock */}
                <Controller
                  name="stock"
                  control={form.control}
                  render={({ field, fieldState }) => (
                    <Field data-invalid={fieldState.invalid}>
                      <FieldLabel htmlFor="product-stock">Stock</FieldLabel>
                      <div className="relative">
                        <Package className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
                        <Input
                          {...field}
                          id="product-stock"
                          type="number"
                          placeholder="0"
                          className="pl-9"
                          aria-invalid={fieldState.invalid}
                          disabled={form.formState.isSubmitting}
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

            {/* Right Column - Complementary Information */}
            <div className="space-y-4">
              {/* Section Header */}
              <div className="flex items-center gap-2 text-sm font-medium">
                <ImageIcon className="size-4" />
                <span className="tracking-wider uppercase text-xs">
                  INFORMACIÓN COMPLEMENTARIA
                </span>
              </div>

              {/* Image Upload */}
              <div className="space-y-2">
                <Label className="text-sm font-medium">
                  Imagen del producto
                </Label>
                <div
                  {...getRootProps()}
                  className={cn(
                    "relative flex flex-col items-center justify-center rounded-lg border-2 border-dashed p-12 transition-colors cursor-pointer",
                    isDragActive && "border-primary bg-primary/5",
                    !isDragActive && "border-border hover:border-primary/50"
                  )}
                >
                  <input
                    {...getInputProps()}
                    disabled={form.formState.isSubmitting}
                  />
                  {imagePreview ? (
                    <div className="relative">
                      <div className="relative size-32 overflow-hidden rounded-xl">
                        <Image
                          src={imagePreview}
                          alt="Product preview"
                          fill
                          className="object-cover"
                        />
                      </div>
                      <Button
                        type="button"
                        variant="destructive"
                        size="icon"
                        className="absolute -right-2 -top-2 size-8 rounded-full"
                        onClick={handleRemoveImage}
                        disabled={form.formState.isSubmitting}
                      >
                        <X className="size-4" />
                      </Button>
                    </div>
                  ) : (
                    <div className="flex flex-col items-center gap-4">
                      <div className="flex size-20 items-center justify-center rounded-full bg-muted">
                        <ImageIcon className="size-8 text-muted-foreground" />
                      </div>
                      <div className="text-center">
                        <p className="text-sm text-muted-foreground">
                          {isDragActive
                            ? "Suelta la imagen aquí..."
                            : "Arrastra una imagen o haz click para seleccionar."}
                        </p>
                        <p className="mt-1 text-xs text-muted-foreground">
                          PNG, JPEG o WEBP (max. 4MB)
                        </p>
                      </div>
                    </div>
                  )}
                </div>
                {form.formState.errors.image && (
                  <FieldError errors={[form.formState.errors.image]} />
                )}
              </div>
            </div>
          </div>

          {/* Price Information Section */}
          <div className="mt-6 space-y-4">
            <div className="flex items-center gap-2 text-sm font-medium">
              <DollarSign className="size-4" />
              <span className="tracking-wider uppercase text-xs">
                INFORMACIÓN DE PRECIOS
              </span>
            </div>

            <div className="grid gap-4 md:grid-cols-2">
              {/* Selling Price */}
              <Controller
                name="sellingPrice"
                control={form.control}
                render={({ field, fieldState }) => (
                  <Field data-invalid={fieldState.invalid}>
                    <FieldLabel htmlFor="selling-price">
                      Precio de venta
                    </FieldLabel>
                    <div className="relative">
                      <span className="absolute left-3 top-1/2 -translate-y-1/2 text-sm text-muted-foreground">
                        $
                      </span>
                      <Input
                        {...field}
                        id="selling-price"
                        type="number"
                        step="0.01"
                        placeholder="0.00"
                        className="pl-7"
                        aria-invalid={fieldState.invalid}
                        disabled={form.formState.isSubmitting}
                      />
                    </div>
                    {fieldState.invalid && (
                      <FieldError errors={[fieldState.error]} />
                    )}
                  </Field>
                )}
              />

              {/* Unit Cost */}
              <Controller
                name="unitCost"
                control={form.control}
                render={({ field, fieldState }) => (
                  <Field data-invalid={fieldState.invalid}>
                    <FieldLabel htmlFor="unit-cost">Costo unitario</FieldLabel>
                    <div className="relative">
                      <span className="absolute left-3 top-1/2 -translate-y-1/2 text-sm text-muted-foreground">
                        $
                      </span>
                      <Input
                        {...field}
                        id="unit-cost"
                        type="number"
                        step="0.01"
                        placeholder="0.00"
                        className="pl-7"
                        aria-invalid={fieldState.invalid}
                        disabled={form.formState.isSubmitting}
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
            disabled={form.formState.isSubmitting}
          >
            Cancelar
          </Button>
          <Button
            type="submit"
            form="add-product-form"
            disabled={form.formState.isSubmitting}
          >
            {form.formState.isSubmitting && <Spinner />}
            {mode === "edit" ? "Actualizar producto" : "Guardar producto"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
