import { useInfiniteQuery } from "@tanstack/react-query";
import { getFeed } from "../api/endpoints";
import { getErrorMessage } from "../api/client";
import { idOf, listFrom, nextPageOf } from "../api/helpers";
import PostForm from "../components/PostForm";
import PostCard from "../components/PostCard";
import Spinner from "../components/Spinner";

const LIMIT = 10;

export default function Home() {
  const q = useInfiniteQuery({
    queryKey: ["posts", "feed", "all"],
    initialPageParam: 1,
    queryFn: ({ pageParam }) => getFeed({ only: "all", page: pageParam, limit: LIMIT }),
    getNextPageParam: (last, all) => nextPageOf(last, all.length, LIMIT, listFrom(last, "posts").length),
  });
  const posts = q.data?.pages.flatMap((p) => listFrom(p, "posts")) ?? [];

  return (
    <div className="space-y-4">
      <PostForm />
      {q.isLoading ? <Spinner /> : q.isError ? (
        <p className="card p-6 text-center text-heart">{getErrorMessage(q.error)}</p>
      ) : posts.length === 0 ? (
        <p className="card p-8 text-center text-muted">No posts yet. Publish the first one above.</p>
      ) : (
        posts.map((p) => <PostCard key={idOf(p)} post={p} />)
      )}
      {q.hasNextPage && (
        <div className="text-center">
          <button className="btn" onClick={() => q.fetchNextPage()} disabled={q.isFetchingNextPage}>
            {q.isFetchingNextPage ? "Loading…" : "Load more posts"}
          </button>
        </div>
      )}
    </div>
  );
}
