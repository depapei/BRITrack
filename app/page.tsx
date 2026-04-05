"use client";

import { useRouter } from "next/navigation";
import { useMutation } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";

// schema
const loginSchema = z.object({
  email: z.string().email("Email tidak valid"),
  password: z.string().min(6, "Minimal 6 karakter"),
});

type LoginForm = z.infer<typeof loginSchema>;

export default function LoginPage() {
  const r = useRouter();

  const {
    register,
    handleSubmit,
    formState: { errors },
    setError,
  } = useForm<LoginForm>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: "admin@britrack.com",
      password: "123123",
    },
  });

  const mutation = useMutation({
    mutationFn: async (data: LoginForm) => {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        body: JSON.stringify(data),
      });

      if (!res.ok) {
        const json = await res.json();
        throw new Error(json.error || "Login gagal");
      }

      return res.json();
    },
    onSuccess: () => {
      r.push("/dashboard");
    },
    onError: (err: any) => {
      // setError("root", {
      //   message: err.message,
      // });
      if (err.message === "Invalid credentials") {
        setError("password", { message: "Password salah!" });
      } else if (err.message === "User not found") {
        setError("email", { message: "User tidak ditemukan!" });
      }
    },
  });

  const onSubmit = (data: LoginForm) => {
    mutation.mutate(data);
  };

  return (
    <div className="flex items-center justify-center min-h-screen bg-white">
      <div className="w-full max-w-md bg-white border border-gray-200 p-5 rounded-2xl shadow-xl">
        {/* Logo */}
        <div className="flex justify-center mb-6">
          <div className="w-16 h-16 flex items-center justify-center rounded-full bg-[#00529C] shadow-md overflow-hidden">
            <img
              src="https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRUA2kqUQIf_RTz3evvjkgAjnKC_piTxR0RUg&s"
              alt="Profile"
              className="w-full h-full object-cover"
            />
          </div>
        </div>

        {/* Title */}
        <h1 className="text-3xl font-extrabold text-center text-gray-800">
          BRI EOM <br />
          Dashboard Track
        </h1>

        {/* Form */}
        <form onSubmit={handleSubmit(onSubmit)} className="mt-8 space-y-5">
          Email
          <div>
            <input
              {...register("email")}
              className="w-full border px-4 py-3 rounded-lg bg-gray-50 text-gray-800 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-[#00529C]"
              placeholder="Email"
            />
            {errors.email && (
              <p className="text-red-500 text-sm mt-1 animate-pulse">
                {errors.email.message}
              </p>
            )}
          </div>
          Password
          <div>
            <input
              {...register("password")}
              type="password"
              className="w-full border px-4 py-3 rounded-lg bg-gray-50 text-gray-800 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-[#00529C]"
              placeholder="Password"
            />
            {errors.password && (
              <p className="text-red-500 text-sm mt-1 animate-pulse">
                {errors.password.message}
              </p>
            )}
          </div>
          {/* Error API */}
          {errors.root && (
            <p className="text-red-500 text-sm animate-pulse">
              {errors.root.message}
            </p>
          )}
          <button
            type="submit"
            disabled={mutation.isPending}
            className={`w-full px-4 py-3 rounded-lg text-white font-semibold transition-all duration-300
              ${
                mutation.isPending
                  ? "bg-[#00529C] animate-pulse cursor-not-allowed"
                  : "bg-[#00529C] hover:bg-[#004480] hover:shadow-md"
              }`}
          >
            {mutation.isPending ? "Loading..." : "Login"}
          </button>
        </form>
      </div>
    </div>
  );
}
