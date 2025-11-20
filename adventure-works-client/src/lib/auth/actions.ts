"use server";

import { redirect } from "next/navigation";
import {
  deleteAuthTokenCookie,
  getAuthTokenFromCookie,
  setAuthTokenCookie,
} from "@/lib/auth/cookies";
import { serverFetch } from "@/lib/dal/http";

interface SignResponse {
  success: boolean;
  message: string;
  data: {
    user: {
      id: string;
      email: string;
      name: string;
      roleId: string;
      role?: { id: string; name: string };
    };
    token: string;
  };
}

export async function signIn(input: { email: string; password: string }) {
  const res = await serverFetch<SignResponse>("/auth/login", {
    method: "POST",
    json: input,
    auth: false,
  });

  const token = res?.data?.token;
  if (!token) throw new Error("Token missing from response");
  await setAuthTokenCookie(token);
  redirect("/pos");
}

export async function signUp(input: {
  name: string;
  lastName: string;
  email: string;
  password: string;
}) {
  const payload = {
    name: input.name,
    lastName: input.lastName,
    email: input.email,
    password: input.password,
  };
  const res = await serverFetch<SignResponse>("/auth/signup", {
    method: "POST",
    json: payload,
    auth: false,
  });

  const token = res?.data?.token;
  if (!token) throw new Error("Token missing from response");
  await setAuthTokenCookie(token);
  redirect("/pos");
}

export async function signOut() {
  await deleteAuthTokenCookie();
  redirect("/auth");
}

// FormData-compatible server actions for use with <form action={...}>
export async function signInAction(formData: FormData) {
  const email = String(formData.get("email") ?? "").trim();
  const password = String(formData.get("password") ?? "");

  await signIn({ email, password });
}

export async function signUpAction(formData: FormData) {
  const name = String(formData.get("name") ?? "").trim();
  const lastName = String(formData.get("lastName") ?? "").trim();
  const email = String(formData.get("email") ?? "").trim();
  const password = String(formData.get("password") ?? "");

  await signUp({ name, lastName, email, password });
}

export async function getAuthToken(): Promise<string | null> {
  return await getAuthTokenFromCookie();
}
