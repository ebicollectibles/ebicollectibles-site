import { createFileRoute } from '@tanstack/react-router'
import { BLOG_POSTS } from '~/data/blog-posts'
import { getBlogPostStatus } from '~/server/blog-status'
import { SwshOriginsPost, swshHead } from '~/components/blog/swsh/SwshPosts'
import { CS6A } from '~/data/swsh-blog/cs6a'

const post = BLOG_POSTS.find((p) => p.slug === 'shadow-of-the-blue-sea-roar-card-origins')!

export const Route = createFileRoute('/blog/shadow-of-the-blue-sea-roar-card-origins')({
  loader: () => getBlogPostStatus({ data: post.slug }),
  head: ({ loaderData }) => swshHead(post, loaderData),
  component: Page,
})

function Page() {
  const status = Route.useLoaderData()
  return <SwshOriginsPost set={CS6A} post={post} status={status} />
}
