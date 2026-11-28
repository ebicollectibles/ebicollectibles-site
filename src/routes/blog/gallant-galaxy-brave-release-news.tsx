import { createFileRoute } from '@tanstack/react-router'
import { BLOG_POSTS } from '~/data/blog-posts'
import { getBlogPostStatus } from '~/server/blog-status'
import { SwshOverviewPost, swshHead } from '~/components/blog/swsh/SwshPosts'
import { CS5B } from '~/data/swsh-blog/cs5b'

const post = BLOG_POSTS.find((p) => p.slug === 'gallant-galaxy-brave-release-news')!

export const Route = createFileRoute('/blog/gallant-galaxy-brave-release-news')({
  loader: () => getBlogPostStatus({ data: post.slug }),
  head: ({ loaderData }) => swshHead(post, loaderData),
  component: Page,
})

function Page() {
  const status = Route.useLoaderData()
  return <SwshOverviewPost set={CS5B} post={post} status={status} />
}
