import { Link, useNavigate, useParams } from "react-router-dom";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { FiArrowLeft } from "react-icons/fi";
import { getPost } from "../api/endpoints";
import { getErrorMessage } from "../api/client";
import { idOf, listFrom } from "../api/helpers";
import PostCard from "../components/PostCard";
import CommentSection from "../components/CommentSection";
import Spinner from "../components/Spinner";

export default function PostDetails() {
  const { postId } = useParams();
  const navigate = useNavigate();
  const qc = useQueryClient();

  const q = useQuery({
    queryKey: ["posts", "detail", postId],
    queryFn: async () => {
      try {
        const res = await getPost(postId);
        return res?.data?.post ?? res?.data;
      } catch (err) {
        for (const [, data] of qc.getQueriesData({ queryKey: ["posts", "feed"] })) {
          const found = data?.pages?.flatMap((p) => listFrom(p, "posts")).find((p) => idOf(p) === postId);
          if (found) return found;
        }
        throw err;
      }
    },
  });

  return (
    <div>
      <Link to="/" className="btn-ghost mb-3 -ml-3"><FiArrowLeft /> Back to feed</Link>
      {q.isLoading ? <Spinner /> : q.isError ? (
        <p className="card p-6 text-center text-heart">{getErrorMessage(q.error)}</p>
      ) : (
        <>
          <PostCard post={q.data} detailed onDeleted={() => navigate("/")} />
          <CommentSection postId={postId} />
        </>
      )}
    </div>
  );
}
