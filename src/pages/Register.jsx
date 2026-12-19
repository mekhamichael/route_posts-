import { Link, useNavigate } from "react-router-dom";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useMutation } from "@tanstack/react-query";
import toast from "react-hot-toast";
import { signUp } from "../api/endpoints";
import { getErrorMessage } from "../api/client";
import AuthShell from "../components/AuthShell";

const passwordRule = z.string().min(8, "At least 8 characters")
  .regex(/[A-Z]/, "Add an uppercase letter").regex(/[a-z]/, "Add a lowercase letter")
  .regex(/\d/, "Add a number").regex(/[^A-Za-z0-9]/, "Add a special character");

const schema = z.object({
  name: z.string().trim().min(3, "At least 3 characters"),
  username: z.string().trim().min(3, "At least 3 characters").regex(/^[a-zA-Z0-9_.]+$/, "Letters, numbers, _ and . only"),
  email: z.string().trim().email("Enter a valid email"),
  dateOfBirth: z.string().min(1, "Date of birth is required"),
  gender: z.enum(["male", "female"], { errorMap: () => ({ message: "Choose a gender" }) }),
  password: passwordRule,
  rePassword: z.string().min(1, "Confirm your password"),
}).refine((d) => d.password === d.rePassword, { path: ["rePassword"], message: "Passwords don't match" });

function Field({ label, error, children }) {
  return (
    <div>
      <label className="mb-1 block text-sm font-medium">{label}</label>
      {children}
      {error && <p className="field-error">{error.message}</p>}
    </div>
  );
}

export default function Register() {
  const navigate = useNavigate();
  const { register, handleSubmit, formState: { errors } } = useForm({ resolver: zodResolver(schema) });

  const mutation = useMutation({
    mutationFn: signUp,
    onSuccess: () => { toast.success("Account created. Please sign in."); navigate("/login"); },
    onError: (e) => toast.error(getErrorMessage(e)),
  });

  return (
    <AuthShell title="Create your account" subtitle="It takes less than a minute.">
      <form onSubmit={handleSubmit((v) => mutation.mutate(v))} className="space-y-3" noValidate>
        <Field label="Full name" error={errors.name}><input className="input" autoComplete="name" {...register("name")} /></Field>
        <Field label="Username" error={errors.username}><input className="input" autoComplete="username" {...register("username")} /></Field>
        <Field label="Email" error={errors.email}><input type="email" className="input" autoComplete="email" {...register("email")} /></Field>
        <div className="grid grid-cols-2 gap-3">
          <Field label="Date of birth" error={errors.dateOfBirth}><input type="date" className="input" {...register("dateOfBirth")} /></Field>
          <Field label="Gender" error={errors.gender}>
            <select className="input" defaultValue="" {...register("gender")}>
              <option value="" disabled>Select…</option>
              <option value="male">Male</option>
              <option value="female">Female</option>
            </select>
          </Field>
        </div>
        <Field label="Password" error={errors.password}><input type="password" className="input" autoComplete="new-password" {...register("password")} /></Field>
        <Field label="Confirm password" error={errors.rePassword}><input type="password" className="input" autoComplete="new-password" {...register("rePassword")} /></Field>
        <button className="btn w-full" disabled={mutation.isPending}>{mutation.isPending ? "Creating…" : "Create account"}</button>
      </form>
      <p className="mt-4 text-center text-sm text-muted">
        Already registered? <Link to="/login" className="font-semibold text-brand">Sign in</Link>
      </p>
    </AuthShell>
  );
}
