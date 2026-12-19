import { Link, useLocation, useNavigate } from "react-router-dom";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useMutation } from "@tanstack/react-query";
import toast from "react-hot-toast";
import { signIn } from "../api/endpoints";
import { getErrorMessage } from "../api/client";
import { useAuth } from "../context/AuthContext";
import AuthShell from "../components/AuthShell";

const schema = z.object({
  email: z.string().trim().min(1, "Email is required").email("Enter a valid email"),
  password: z.string().min(1, "Password is required"),
});

export default function Login() {
  const { saveToken } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const { register, handleSubmit, formState: { errors } } = useForm({ resolver: zodResolver(schema) });

  const mutation = useMutation({
    mutationFn: signIn,
    onSuccess: (res) => {
      const token = res?.data?.token;
      if (!token) return toast.error("No token returned from the server");
      saveToken(token);
      toast.success("Welcome back!");
      navigate(location.state?.from?.pathname || "/", { replace: true });
    },
    onError: (e) => toast.error(getErrorMessage(e)),
  });

  return (
    <AuthShell title="Sign in" subtitle="Pick up where you left off.">
      <form onSubmit={handleSubmit((v) => mutation.mutate(v))} className="space-y-4" noValidate>
        <div>
          <label className="mb-1 block text-sm font-medium" htmlFor="email">Email</label>
          <input id="email" type="email" autoComplete="email" className="input" {...register("email")} />
          {errors.email && <p className="field-error">{errors.email.message}</p>}
        </div>
        <div>
          <label className="mb-1 block text-sm font-medium" htmlFor="password">Password</label>
          <input id="password" type="password" autoComplete="current-password" className="input" {...register("password")} />
          {errors.password && <p className="field-error">{errors.password.message}</p>}
        </div>
        <button className="btn w-full" disabled={mutation.isPending}>{mutation.isPending ? "Signing in…" : "Sign in"}</button>
      </form>
      <p className="mt-4 text-center text-sm text-muted">
        New here? <Link to="/register" className="font-semibold text-brand">Create an account</Link>
      </p>
    </AuthShell>
  );
}
