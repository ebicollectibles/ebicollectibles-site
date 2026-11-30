import { createFileRoute } from '@tanstack/react-router'
import { BLOG_POSTS } from '~/data/blog-posts'
import { getBlogPostStatus } from '~/server/blog-status'
import { SwshOverviewPost, swshHead } from '~/components/blog/swsh/SwshPosts'
import { CS6B } from '~/data/swsh-blog/cs6b'

const post = BLOG_POSTS.find((p) => p.slug === 'shadow-of-the-blue-sea-banish-release-news')!

export const Route = createFileRoute('/blog/shadow-of-the-blue-sea-banish-release-news')({
  loader: () => getBlogPostStatus({ data: post.slug }),
  head: ({ loaderData }) => swshHead(post, loaderData),
  component: Page,
})

function Page() {
  const status = Route.useLoaderData()
  return <SwshOverviewPost set={CS6B} post={post} status={status} />
}
