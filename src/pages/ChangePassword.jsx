import { useNavigate } from "react-router-dom";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useMutation } from "@tanstack/react-query";
import toast from "react-hot-toast";
import { changePassword } from "../api/endpoints";
import { getErrorMessage } from "../api/client";
import { useAuth } from "../context/AuthContext";

const schema = z.object({
  password: z.string().min(1, "Enter your current password"),
  newPassword: z.string().min(8, "At least 8 characters")
    .regex(/[A-Z]/, "Add an uppercase letter").regex(/[a-z]/, "Add a lowercase letter")
    .regex(/\d/, "Add a number").regex(/[^A-Za-z0-9]/, "Add a special character"),
  confirm: z.string().min(1, "Confirm the new password"),
}).refine((d) => d.newPassword === d.confirm, { path: ["confirm"], message: "Passwords don't match" })
  .refine((d) => d.newPassword !== d.password, { path: ["newPassword"], message: "Must differ from the current password" });

export default function ChangePassword() {
  const { saveToken } = useAuth();
  const navigate = useNavigate();
  const { register, handleSubmit, reset, formState: { errors } } = useForm({ resolver: zodResolver(schema) });

  const mutation = useMutation({
    mutationFn: ({ password, newPassword }) => changePassword({ password, newPassword }),
    onSuccess: (res) => {
      if (res?.data?.token) saveToken(res.data.token);
      toast.success("Password changed");
      reset();
      navigate("/profile");
    },
    onError: (e) => toast.error(getErrorMessage(e)),
  });

  const fields = [
    ["password", "Current password", "current-password"],
    ["newPassword", "New password", "new-password"],
    ["confirm", "Confirm new password", "new-password"],
  ];

  return (
    <div className="card mx-auto max-w-md p-6">
      <h1 className="mb-1 text-xl font-bold">Change password</h1>
      <p className="mb-5 text-sm text-muted">You'll stay signed in on this device.</p>
      <form onSubmit={handleSubmit((v) => mutation.mutate(v))} className="space-y-4" noValidate>
        {fields.map(([name, label, ac]) => (
          <div key={name}>
            <label className="mb-1 block text-sm font-medium" htmlFor={name}>{label}</label>
            <input id={name} type="password" autoComplete={ac} className="input" {...register(name)} />
            {errors[name] && <p className="field-error">{errors[name].message}</p>}
          </div>
        ))}
        <button className="btn w-full" disabled={mutation.isPending}>{mutation.isPending ? "Saving…" : "Save new password"}</button>
      </form>
    </div>
  );
}
