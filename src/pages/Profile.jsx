import { Link } from "react-router-dom";
import { useInfiniteQuery, useMutation } from "@tanstack/react-query";
import toast from "react-hot-toast";
import { FiCamera, FiLock } from "react-icons/fi";
import { getFeed, uploadPhoto } from "../api/endpoints";
import { getErrorMessage } from "../api/client";
import { idOf, listFrom, nextPageOf } from "../api/helpers";
import { useAuth } from "../context/AuthContext";
import Avatar from "../components/Avatar";
import PostCard from "../components/PostCard";
import PostForm from "../components/PostForm";
import Spinner from "../components/Spinner";

const LIMIT = 10;

export default function Profile() {
  const { user, refreshUser } = useAuth();

  const photoMut = useMutation({
    mutationFn: uploadPhoto,
    onSuccess: async () => { await refreshUser(); toast.success("Profile photo updated"); },
    onError: (e) => toast.error(getErrorMessage(e)),
  });

  const q = useInfiniteQuery({
    queryKey: ["posts", "feed", "me"],
    initialPageParam: 1,
    queryFn: ({ pageParam }) => getFeed({ only: "me", page: pageParam, limit: LIMIT }),
    getNextPageParam: (last, all) => nextPageOf(last, all.length, LIMIT, listFrom(last, "posts").length),
  });
  const posts = q.data?.pages.flatMap((p) => listFrom(p, "posts")) ?? [];

  return (
    <div className="space-y-4">
      <section className="card flex flex-col items-center gap-4 p-6 sm:flex-row">
        <div className="relative">
          <Avatar user={user} size={96} />
          <label className="absolute -bottom-1 -right-1 cursor-pointer rounded-full bg-brand p-2 text-white" aria-label="Change photo">
            <FiCamera />
            <input type="file" accept="image/*" hidden disabled={photoMut.isPending}
              onChange={(e) => e.target.files?.[0] && photoMut.mutate(e.target.files[0])} />
          </label>
        </div>
        <div className="flex-1 text-center sm:text-left">
          <h1 className="text-xl font-bold">{user?.name}</h1>
          {user?.username && <p className="text-sm text-muted">@{user.username}</p>}
          {user?.email && <p className="text-sm text-muted">{user.email}</p>}
        </div>
        <Link to="/change-password" className="btn"><FiLock /> Change password</Link>
      </section>

      <PostForm />

      <h2 className="pt-2 font-semibold">My posts</h2>
      {q.isLoading ? <Spinner /> : q.isError ? (
        <p className="card p-6 text-center text-heart">{getErrorMessage(q.error)}</p>
      ) : posts.length === 0 ? (
        <p className="card p-8 text-center text-muted">You haven't posted anything yet.</p>
      ) : (
        posts.map((p) => <PostCard key={idOf(p)} post={p} />)
      )}
      {q.hasNextPage && (
        <div className="text-center">
          <button className="btn" onClick={() => q.fetchNextPage()} disabled={q.isFetchingNextPage}>Load more posts</button>
        </div>
      )}
    </div>
  );
}
