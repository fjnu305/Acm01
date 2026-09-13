import { apiData } from '../../api/client'
import type { PageResult } from '../../api/types'

export interface Post {
  id: number
  userId: number
  authorNickname: string
  authorAvatar?: string
  content: string
  topicId?: number
  topicName?: string
  likeCount: number
  commentCount: number
  likedByMe: boolean
  createdTime: string
}

export interface Comment {
  id: number
  postId: number
  userId: number
  authorNickname: string
  authorAvatar?: string
  content: string
  parentId?: number
  createdTime: string
}

export async function fetchHotFeed(): Promise<Post[]> {
  return apiData<Post[]>('/api/posts/feed/hot', { method: 'GET' })
}

export async function fetchPosts(pageNum = 1, pageSize = 20): Promise<PageResult<Post>> {
  return apiData<PageResult<Post>>(
    `/api/posts?pageNum=${pageNum}&pageSize=${pageSize}`,
    { method: 'GET' },
  )
}

export async function createPost(content: string, topicId?: number): Promise<Post> {
  return apiData<Post>('/api/posts', {
    method: 'POST',
    body: JSON.stringify({ content, topicId }),
  })
}

export async function likePost(postId: number): Promise<Post> {
  return apiData<Post>(`/api/posts/${postId}/like`, { method: 'POST' })
}

export async function unlikePost(postId: number): Promise<Post> {
  return apiData<Post>(`/api/posts/${postId}/like`, { method: 'DELETE' })
}

export async function fetchComments(postId: number): Promise<Comment[]> {
  return apiData<Comment[]>(`/api/posts/${postId}/comments`, { method: 'GET' })
}

export async function createComment(
  postId: number,
  content: string,
  parentId?: number,
): Promise<Comment> {
  return apiData<Comment>(`/api/posts/${postId}/comments`, {
    method: 'POST',
    body: JSON.stringify({ content, parentId }),
  })
}

export async function followUser(userId: number): Promise<void> {
  await apiData<void>(`/api/follow/${userId}`, { method: 'POST' })
}

export async function unfollowUser(userId: number): Promise<void> {
  await apiData<void>(`/api/follow/${userId}`, { method: 'DELETE' })
}
