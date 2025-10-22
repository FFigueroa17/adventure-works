import { Metadata } from "next";
import Image from "next/image";
import { UserAuthForm } from "@/app/auth/_components/auth-form";

export const metadata: Metadata = {
  title: "Authentication",
  description: "Authentication forms built using the components.",
};

export default function AuthenticationPage() {
  return (
    <div className="relative container hidden flex-1 shrink-0 items-center justify-center md:grid lg:max-w-none lg:grid-cols-2 lg:px-0 min-h-screen">
      <div className="flex relative items-center justify-center lg:h-[1000px] lg:p-8">
        {/* Logo */}
        <Image
          src="/adventure-works-logo.svg"
          alt="Adventure Works Logo"
          width={120}
          height={120}
          className="absolute top-8 left-8"
        />

        {/* Form */}
        <div className="mx-auto flex w-full flex-col justify-center items-center gap-6 sm:w-[400px]">
          <div className="flex flex-col gap-2 text-start w-full">
            <h1 className="text-2xl font-semibold tracking-tight">
              Bienvenido de nuevo!
            </h1>
            <p className="text-muted-foreground text-sm">
              Ingresa tus credenciales para acceder a tu cuenta.
            </p>
          </div>
          <UserAuthForm />
        </div>
      </div>

      {/* Image */}
      <div className="relative hidden h-full lg:flex">
        <Image
          src="/auth-image.jpg"
          width={3973}
          height={4000}
          alt="Authentication Image"
          className="absolute inset-0 p-4 h-full w-full object-cover rounded-4xl"
        />
      </div>
    </div>
  );
}
