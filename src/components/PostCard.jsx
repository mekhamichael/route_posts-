import { useState } from "react";
import { Link } from "react-router-dom";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { formatDistanceToNow } from "date-fns";
import Swal from "sweetalert2";
import toast from "react-hot-toast";
import { FaHeart, FaRegHeart } from "react-icons/fa";
import { FiEdit2, FiMessageCircle, FiTrash2 } from "react-icons/fi";
import { deletePost, toggleLike } from "../api/endpoints";
import { getErrorMessage } from "../api/client";
import { authorOf, commentsCountOf, idOf, isLikedBy, likesCountOf } from "../api/helpers";
import { useAuth } from "../context/AuthContext";
import Avatar from "./Avatar";
import PostForm from "./PostForm";

export const confirmDelete = (what) =>
  Swal.fire({
    title: `Delete this ${what}?`,
    text: "This can't be undone.",
    icon: "warning",
    showCancelButton: true,
    confirmButtonColor: "#905c60",
    confirmButtonText: "Delete",
  }).then((r) => r.isConfirmed);

export default function PostCard({ post, detailed = false, onDeleted }) {
  const { user } = useAuth();
  const qc = useQueryClient();
  const [editing, setEditing] = useState(false);
  const id = idOf(post);
  const author = authorOf(post);
  const isOwner = idOf(author) && idOf(author) === idOf(user);
  const liked = isLikedBy(post, idOf(user));

  const refresh = () => qc.invalidateQueries({ queryKey: ["posts"] });
  const likeMut = useMutation({ mutationFn: () => toggleLike(id), onSuccess: refresh, onError: (e) => toast.error(getErrorMessage(e)) });
  const delMut = useMutation({
    mutationFn: () => deletePost(id),
    onSuccess: () => { toast.success("Post deleted"); refresh(); onDeleted?.(); },
    onError: (e) => toast.error(getErrorMessage(e)),
  });

  const handleDelete = async () => { if (await confirmDelete("post")) delMut.mutate(); };
  const when = post.createdAt ? formatDistanceToNow(new Date(post.createdAt), { addSuffix: true }) : "";

  return (
    <article className="card p-4">
      <header className="flex items-start gap-3">
        <Avatar user={author} />
        <div className="min-w-0 flex-1">
          <p className="truncate font-semibold">{author.name || "Unknown user"}</p>
          <p className="text-xs text-muted">{when}</p>
        </div>
        {isOwner && !editing && (
          <div className="flex">
            <button className="btn-ghost" onClick={() => setEditing(true)} aria-label="Edit post"><FiEdit2 /></button>
            <button className="btn-ghost hover:!text-heart" onClick={handleDelete} aria-label="Delete post"><FiTrash2 /></button>
          </div>
        )}
      </header>

      {editing ? (
        <div className="mt-3"><PostForm post={post} onDone={() => setEditing(false)} /></div>
      ) : (
        <>
          {post.body && <p className="mt-3 whitespace-pre-wrap break-words">{post.body}</p>}
          {post.image && <img src={post.image} alt="" className="mt-3 max-h-[28rem] w-full rounded-lg object-cover" />}
        </>
      )}

      <footer className="mt-3 flex items-center gap-1 border-t border-line pt-2">
        <button className={`btn-ghost ${liked ? "!text-heart" : ""}`} onClick={() => likeMut.mutate()} disabled={likeMut.isPending}>
          {liked ? <FaHeart /> : <FaRegHeart />} {likesCountOf(post)}
        </button>
        {detailed ? (
          <span className="btn-ghost"><FiMessageCircle /> {commentsCountOf(post)}</span>
        ) : (
          <Link to={`/posts/${id}`} className="btn-ghost"><FiMessageCircle /> {commentsCountOf(post)} Comments</Link>
        )}
      </footer>
    </article>
  );
}
