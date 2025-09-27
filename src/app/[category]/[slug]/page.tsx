import { notFound } from "next/navigation";
import { MDXRemote } from 'next-mdx-remote/rsc';
import categories from "../../../../cms/categories.json";
import { getContentBySlug, getAllPostsInCategory } from "../../../lib/markdown";
import MDXContentProvider from "../../../components/MDXProvider";

interface Params {
  params: {
    category: string;
    slug: string;
  };
}

export default async function PostPage({ params }: Params) {
  const { category, slug } = params;

  // The slug parameter already gives us the folder we need.
  const post = await getContentBySlug(category, slug);
  if (!post) return notFound();

  const fm = post.frontMatter || {};
  return (
    <main className="max-w-4xl mx-auto px-6 py-12">
      <article className="prose prose-lg max-w-none">
        <header className="mb-8">
          {fm.title && (
            <h1 className="text-4xl font-bold mb-4 text-gray-900">
              {fm.title}
            </h1>
          )}
          {fm.description && (
            <p className="text-xl text-gray-600 mb-6 leading-relaxed">
              {fm.description}
            </p>
          )}
          <div className="flex flex-wrap gap-4 text-sm text-gray-500 mb-6">
            {fm.author && (
              <span>By {fm.author}</span>
            )}
            {fm.date && (
              <span>{new Date(fm.date).toLocaleDateString()}</span>
            )}
            {(fm.duration || fm.reading_time) && (
              <span>{fm.duration || fm.reading_time} read</span>
            )}
          </div>
          {Array.isArray(fm.tags) && fm.tags.length > 0 && (
            <div className="flex flex-wrap gap-2 mb-6">
              {fm.tags.map((tag: string) => (
                <span
                  key={tag}
                  className="px-3 py-1 bg-blue-100 text-blue-800 text-xs rounded-full"
                >
                  {tag}
                </span>
              ))}
            </div>
          )}
        </header>
        {/* Cover Image */}
        {(fm.cover_image || fm.featured_image) && (
          <img
            src={fm.cover_image || fm.featured_image}
            alt={fm.title || "Post image"}
            className="w-full h-64 object-cover rounded-lg mb-8"
          />
        )}
        {/* MDX Content */}
        <MDXContentProvider>
          <div className="mdx-content">
            <MDXRemote source={post.content} />
          </div>
        </MDXContentProvider>
        {/* Attachment Link */}
        {fm.attachment && (
          <div className="mt-8 p-4 bg-gray-50 rounded-lg">
            <a
              href={fm.attachment}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 transition-colors"
            >
              📎 Download Attachment
            </a>
          </div>
        )}
        {/* Application Link for Scholarships */}
        {fm.application_link && (
          <div className="mt-8 p-4 bg-green-50 rounded-lg">
            <a
              href={fm.application_link}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center px-4 py-2 bg-green-600 text-white rounded hover:bg-green-700 transition-colors"
            >
              🎓 Apply Now
            </a>
          </div>
        )}
      </article>
    </main>
  );
}

export async function generateStaticParams() {
  const categoriesSlugs = categories.map((cat) => cat.slug);
  let params: { category: string; slug: string }[] = [];

  for (const categorySlug of categoriesSlugs) {
    const posts = await getAllPostsInCategory(categorySlug);
    const categoryParams = posts.map((post) => ({
      category: categorySlug,
      slug: post.slug,
    }));
    params = params.concat(categoryParams);
  }

  return params;
}

export async function generateMetadata({ params }: Params) {
  const { category, slug } = params;
  const post = await getContentBySlug(category, slug);

  if (!post) {
    return {
      title: "Content Not Found",
    };
  }

  const fm = post.frontMatter || {};
  // Get canonical URL from categories.json, fall back to default if not found
  const matchedCategory = categories.find(cat => cat.slug === category);
  const canonicalUrl = matchedCategory?.canonicalUrl || `/${category}/${slug}`;

  return {
    title: fm.title ? `${fm.title} - QSpace` : "QSpace",
    description: fm.description || "A resource from QSpace",
    openGraph: {
      title: fm.title || "QSpace",
      description: fm.description || "A resource from QSpace",
      type: "article",
      url: `https://your-website.com${canonicalUrl}`,
      images: [
        {
          url: fm.featured_image || fm.cover_image,
          alt: fm.title || "Post image",
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: fm.title || "QSpace",
      description: fm.description || "A resource from QSpace",
      image: fm.featured_image || fm.cover_image,
    },
    alternates: {
      canonical: canonicalUrl,
    }
  };
}
