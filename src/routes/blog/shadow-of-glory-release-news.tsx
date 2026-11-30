import { createFileRoute } from '@tanstack/react-router'
import { BLOG_POSTS } from '~/data/blog-posts'
import { getBlogPostStatus } from '~/server/blog-status'
import { SwshOverviewPost, swshHead } from '~/components/blog/swsh/SwshPosts'
import { CS5_5 } from '~/data/swsh-blog/cs5-5'

const post = BLOG_POSTS.find((p) => p.slug === 'shadow-of-glory-release-news')!

export const Route = createFileRoute('/blog/shadow-of-glory-release-news')({
  loader: () => getBlogPostStatus({ data: post.slug }),
  head: ({ loaderData }) => swshHead(post, loaderData),
  component: Page,
})

function Page() {
  const status = Route.useLoaderData()
  return <SwshOverviewPost set={CS5_5} post={post} status={status} />
}
