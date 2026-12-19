export const idOf = (o) => o?._id ?? o?.id;

export const listFrom = (res, ...keys) => {
  const d = res?.data;
  for (const k of keys) if (Array.isArray(d?.[k])) return d[k];
  return Array.isArray(d) ? d : [];
};

export const nextPageOf = (res, page, limit, listLength) => {
  const m = res?.meta?.pagination ?? res?.meta ?? {};
  if (m.nextPage) return m.nextPage;
  if (m.numberOfPages) return page < m.numberOfPages ? page + 1 : undefined;
  if (m.totalPages) return page < m.totalPages ? page + 1 : undefined;
  return listLength >= limit ? page + 1 : undefined;
};

export const authorOf = (item) => item?.user ?? item?.commentCreator ?? item?.author ?? {};
export const likesCountOf = (p) => p?.likesCount ?? p?.likes?.length ?? 0;
export const commentsCountOf = (p) => p?.commentsCount ?? p?.comments?.length ?? 0;
export const isLikedBy = (p, meId) =>
  Boolean(p?.isLiked ?? p?.liked ?? (Array.isArray(p?.likes) && p.likes.some((l) => (l?._id ?? l) === meId)));
