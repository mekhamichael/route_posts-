import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import toast from "react-hot-toast";
import { FiImage, FiX } from "react-icons/fi";
import { createPost, updatePost } from "../api/endpoints";
import { getErrorMessage } from "../api/client";
import { idOf } from "../api/helpers";
import { useAuth } from "../context/AuthContext";
import Avatar from "./Avatar";

const schema = z.object({ body: z.string().trim().min(1, "Write something first") });

export default function PostForm({ post, onDone }) {
  const { user } = useAuth();
  const qc = useQueryClient();
  const editing = Boolean(post);
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState(post?.image || null);
  const { register, handleSubmit, reset, formState: { errors } } = useForm({
    resolver: zodResolver(schema),
    defaultValues: { body: post?.body || "" },
  });

  useEffect(() => () => { if (file && preview) URL.revokeObjectURL(preview); }, [file, preview]);

  const mutation = useMutation({
    mutationFn: (values) =>
      editing ? updatePost(idOf(post), { body: values.body, image: file }) : createPost({ body: values.body, image: file }),
    onSuccess: () => {
      toast.success(editing ? "Post updated" : "Post published");
      qc.invalidateQueries({ queryKey: ["posts"] });
      if (!editing) { reset(); setFile(null); setPreview(null); }
      onDone?.();
    },
    onError: (e) => toast.error(getErrorMessage(e)),
  });

  const pick = (e) => {
    const f = e.target.files?.[0];
    if (!f) return;
    setFile(f);
    setPreview(URL.createObjectURL(f));
  };

  return (
    <form onSubmit={handleSubmit((v) => mutation.mutate(v))} className={editing ? "" : "card p-4"}>
      <div className="flex gap-3">
        {!editing && <Avatar user={user} />}
        <div className="flex-1">
          <textarea {...register("body")} rows={3} placeholder="What's on your mind?" className="input resize-none" />
          {errors.body && <p className="field-error">{errors.body.message}</p>}
          {preview && (
            <div className="relative mt-3">
              <img src={preview} alt="Selected" className="max-h-64 w-full rounded-lg object-cover" />
              <button type="button" aria-label="Remove image" onClick={() => { setFile(null); setPreview(null); }}
                className="absolute right-2 top-2 rounded-full bg-ink/70 p-1.5 text-white"><FiX /></button>
            </div>
          )}
          <div className="mt-3 flex items-center justify-between">
            <label className="btn-ghost cursor-pointer">
              <FiImage /> Photo
              <input type="file" accept="image/*" hidden onChange={pick} />
            </label>
            <div className="flex gap-2">
              {editing && <button type="button" className="btn-ghost" onClick={onDone}>Cancel</button>}
              <button className="btn" disabled={mutation.isPending}>
                {mutation.isPending ? "Saving…" : editing ? "Save changes" : "Publish"}
              </button>
            </div>
          </div>
        </div>
      </div>
    </form>
  );
}
