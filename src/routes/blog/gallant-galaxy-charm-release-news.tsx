import { createFileRoute } from '@tanstack/react-router'
import { BLOG_POSTS } from '~/data/blog-posts'
import { getBlogPostStatus } from '~/server/blog-status'
import { SwshOverviewPost, swshHead } from '~/components/blog/swsh/SwshPosts'
import { CS5A } from '~/data/swsh-blog/cs5a'

const post = BLOG_POSTS.find((p) => p.slug === 'gallant-galaxy-charm-release-news')!

export const Route = createFileRoute('/blog/gallant-galaxy-charm-release-news')({
  loader: () => getBlogPostStatus({ data: post.slug }),
  head: ({ loaderData }) => swshHead(post, loaderData),
  component: Page,
})

function Page() {
  const status = Route.useLoaderData()
  return <SwshOverviewPost set={CS5A} post={post} status={status} />
}
