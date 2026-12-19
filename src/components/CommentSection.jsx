import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useInfiniteQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { formatDistanceToNow } from "date-fns";
import toast from "react-hot-toast";
import { FiEdit2, FiSend, FiTrash2 } from "react-icons/fi";
import { createComment, deleteComment, getComments, updateComment } from "../api/endpoints";
import { getErrorMessage } from "../api/client";
import { authorOf, idOf, listFrom, nextPageOf } from "../api/helpers";
import { useAuth } from "../context/AuthContext";
import Avatar from "./Avatar";
import Spinner from "./Spinner";
import { confirmDelete } from "./PostCard";

const schema = z.object({ content: z.string().trim().min(1, "Comment can't be empty") });
const LIMIT = 10;

function CommentForm({ defaultValue = "", submitLabel, onSubmit, pending, onCancel }) {
  const { register, handleSubmit, reset, formState: { errors } } = useForm({
    resolver: zodResolver(schema),
    defaultValues: { content: defaultValue },
  });
  return (
    <form onSubmit={handleSubmit((v) => onSubmit(v.content, reset))} className="flex-1">
      <div className="flex gap-2">
        <input {...register("content")} placeholder="Write a comment…" className="input" />
        <button className="btn" disabled={pending} aria-label={submitLabel}><FiSend /> <span className="hidden sm:inline">{submitLabel}</span></button>
        {onCancel && <button type="button" className="btn-ghost" onClick={onCancel}>Cancel</button>}
      </div>
      {errors.content && <p className="field-error">{errors.content.message}</p>}
    </form>
  );
}

function CommentItem({ postId, comment }) {
  const { user } = useAuth();
  const qc = useQueryClient();
  const [editing, setEditing] = useState(false);
  const id = idOf(comment);
  const author = authorOf(comment);
  const isOwner = idOf(author) && idOf(author) === idOf(user);
  const refresh = () => qc.invalidateQueries({ queryKey: ["posts"] });

  const updateMut = useMutation({
    mutationFn: (content) => updateComment(postId, id, content),
    onSuccess: () => { toast.success("Comment updated"); setEditing(false); refresh(); },
    onError: (e) => toast.error(getErrorMessage(e)),
  });
  const deleteMut = useMutation({
    mutationFn: () => deleteComment(postId, id),
    onSuccess: () => { toast.success("Comment deleted"); refresh(); },
    onError: (e) => toast.error(getErrorMessage(e)),
  });

  return (
    <li className="flex gap-3">
      <Avatar user={author} size={34} />
      <div className="min-w-0 flex-1">
        {editing ? (
          <CommentForm defaultValue={comment.content} submitLabel="Save" pending={updateMut.isPending}
            onSubmit={(c) => updateMut.mutate(c)} onCancel={() => setEditing(false)} />
        ) : (
          <div className="rounded-xl bg-taupe/15 px-3 py-2">
            <div className="flex items-center gap-2">
              <span className="text-sm font-semibold">{author.name || "Unknown user"}</span>
              <span className="text-xs text-muted">
                {comment.createdAt && formatDistanceToNow(new Date(comment.createdAt), { addSuffix: true })}
              </span>
              {isOwner && (
                <span className="ml-auto flex">
                  <button className="btn-ghost !p-1" onClick={() => setEditing(true)} aria-label="Edit comment"><FiEdit2 /></button>
                  <button className="btn-ghost !p-1 hover:!text-heart" aria-label="Delete comment"
                    onClick={async () => { if (await confirmDelete("comment")) deleteMut.mutate(); }}><FiTrash2 /></button>
                </span>
              )}
            </div>
            <p className="whitespace-pre-wrap break-words text-sm">{comment.content}</p>
          </div>
        )}
      </div>
    </li>
  );
}

export default function CommentSection({ postId }) {
  const { user } = useAuth();
  const qc = useQueryClient();

  const q = useInfiniteQuery({
    queryKey: ["posts", "comments", postId],
    initialPageParam: 1,
    queryFn: ({ pageParam }) => getComments(postId, { page: pageParam, limit: LIMIT }),
    getNextPageParam: (last, all) => nextPageOf(last, all.length, LIMIT, listFrom(last, "comments").length),
  });

  const addMut = useMutation({
    mutationFn: (content) => createComment(postId, content),
    onError: (e) => toast.error(getErrorMessage(e)),
  });

  const comments = q.data?.pages.flatMap((p) => listFrom(p, "comments")) ?? [];

  return (
    <section className="card mt-4 p-4">
      <h2 className="mb-3 font-semibold">Comments</h2>
      <div className="mb-4 flex gap-3">
        <Avatar user={user} size={34} />
        <CommentForm submitLabel="Comment" pending={addMut.isPending}
          onSubmit={(content, reset) =>
            addMut.mutate(content, {
              onSuccess: () => { reset(); toast.success("Comment added"); qc.invalidateQueries({ queryKey: ["posts"] }); },
            })} />
      </div>

      {q.isLoading ? <Spinner /> : q.isError ? (
        <p className="text-sm text-heart">{getErrorMessage(q.error)}</p>
      ) : comments.length === 0 ? (
        <p className="py-4 text-center text-sm text-muted">No comments yet. Start the conversation.</p>
      ) : (
        <ul className="space-y-3">{comments.map((c) => <CommentItem key={idOf(c)} postId={postId} comment={c} />)}</ul>
      )}

      {q.hasNextPage && (
        <button className="btn-ghost mt-3" onClick={() => q.fetchNextPage()} disabled={q.isFetchingNextPage}>
          {q.isFetchingNextPage ? "Loading…" : "Load more comments"}
        </button>
      )}
    </section>
  );
}
