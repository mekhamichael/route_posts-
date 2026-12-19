import api from "./client";

const unwrap = (res) => res.data;

export const signUp = (body) => api.post("/users/signup", body).then(unwrap);
export const signIn = (body) => api.post("/users/signin", body).then(unwrap);
export const changePassword = (body) => api.patch("/users/change-password", body).then(unwrap);
export const getProfile = () => api.get("/users/profile-data").then(unwrap);
export const uploadPhoto = (file) => {
  const form = new FormData();
  form.append("photo", file);
  return api.put("/users/upload-photo", form).then(unwrap);
};

export const getFeed = ({ only = "all", page = 1, limit = 10 } = {}) =>
  api.get("/posts/feed", { params: { only, page, limit } }).then(unwrap);

export const getPost = (postId) => api.get(`/posts/${postId}`).then(unwrap);

export const createPost = ({ body, image }) => {
  const form = new FormData();
  form.append("body", body);
  if (image) form.append("image", image);
  return api.post("/posts", form).then(unwrap);
};

export const updatePost = (postId, { body, image }) => {
  const form = new FormData();
  form.append("body", body);
  if (image) form.append("image", image);
  return api.put(`/posts/${postId}`, form).then(unwrap);
};

export const deletePost = (postId) => api.delete(`/posts/${postId}`).then(unwrap);
export const toggleLike = (postId) => api.put(`/posts/${postId}/like`).then(unwrap);

export const getComments = (postId, { page = 1, limit = 10 } = {}) =>
  api.get(`/posts/${postId}/comments`, { params: { page, limit } }).then(unwrap);

export const createComment = (postId, content) => {
  const form = new FormData();
  form.append("content", content);
  return api.post(`/posts/${postId}/comments`, form).then(unwrap);
};

export const updateComment = (postId, commentId, content) => {
  const form = new FormData();
  form.append("content", content);
  return api.put(`/posts/${postId}/comments/${commentId}`, form).then(unwrap);
};

export const deleteComment = (postId, commentId) =>
  api.delete(`/posts/${postId}/comments/${commentId}`).then(unwrap);
