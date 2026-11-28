import { createFileRoute } from '@tanstack/react-router'
import { BLOG_POSTS } from '~/data/blog-posts'
import { getBlogPostStatus } from '~/server/blog-status'
import { SwshOverviewPost, swshHead } from '~/components/blog/swsh/SwshPosts'
import { CS6A } from '~/data/swsh-blog/cs6a'

const post = BLOG_POSTS.find((p) => p.slug === 'marine-shadow-roar-release-news')!

export const Route = createFileRoute('/blog/marine-shadow-roar-release-news')({
  loader: () => getBlogPostStatus({ data: post.slug }),
  head: ({ loaderData }) => swshHead(post, loaderData),
  component: Page,
})

function Page() {
  const status = Route.useLoaderData()
  return <SwshOverviewPost set={CS6A} post={post} status={status} />
}
