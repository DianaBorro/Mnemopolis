import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import ReactMarkdown from 'react-markdown';
import { supabase } from '../services/supabaseClient';
import '../styles/Pages/BlogPage.css';

interface LocalizedField {
    en: string;
    es?: string;
}

interface Post {
    id: number;
    created_at: string;
    title: LocalizedField;
    slug: LocalizedField;
    content: LocalizedField;
    category: LocalizedField;
}

export default function BlogPage() {
    const { t, i18n } = useTranslation('pages');
    const [posts, setPosts] = useState<Post[]>([]);
    const [selectedSlug, setSelectedSlug] = useState<string | null>(() => {
        return new URLSearchParams(window.location.search).get('post');
    });
    const [loading, setLoading] = useState(true);

    const lang = (i18n.language?.startsWith('es') ? 'es' : 'en') as keyof LocalizedField;

    useEffect(() => {
        async function fetchPosts() {
            const { data, error } = await supabase
                .from('posts')
                .select('*')
                .order('created_at', { ascending: false });

            if (!error && data) {
                setPosts(data);
            }
            setLoading(false);
        }

        fetchPosts();
    }, []);

    // Support browser Back/Forward buttons
    useEffect(() => {
        const handlePopState = () => {
            setSelectedSlug(new URLSearchParams(window.location.search).get('post'));
        };
        window.addEventListener('popstate', handlePopState);
        return () => window.removeEventListener('popstate', handlePopState);
    }, []);

    const openPost = (slug: string) => {
        const url = new URL(window.location.href);
        url.searchParams.set('post', slug);
        window.history.pushState({}, '', url);
        setSelectedSlug(slug);
        window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    const closePost = () => {
        const url = new URL(window.location.href);
        url.searchParams.delete('post');
        window.history.pushState({}, '', url);
        setSelectedSlug(null);
    };

    const activePost = posts.find(
        (p) => p.slug?.en === selectedSlug || p.slug?.es === selectedSlug
    );

    // Single-post view
    if (activePost) {
        return (
            <div className="academia-wrapper">
                <article className="blog-single-post">
                    <button onClick={closePost} className="back-button">
                        ← {lang === 'es' ? 'Volver al blog' : 'Back to Blog'}
                    </button>
                    <span className="post-category">
            {activePost.category?.[lang] || activePost.category?.en}
          </span>
                    <h1>{activePost.title?.[lang] || activePost.title?.en}</h1>
                    <div className="post-content">
                        <ReactMarkdown>
                            {activePost.content?.[lang] || activePost.content?.en}
                        </ReactMarkdown>
                    </div>
                </article>
            </div>
        );
    }

    // List view
    return (
        <div className="academia-wrapper">
            <section className="inner-page-hero">
                <h2>{t('blog.title')}</h2>
                <p>{t('blog.desc')}</p>
            </section>

            <section className="blog-list">
                {loading ? (
                    <p>{lang === 'es' ? 'Cargando...' : 'Loading...'}</p>
                ) : (
                    posts.map((post) => {
                        const title = post.title?.[lang] || post.title?.en || '';
                        const slug = post.slug?.[lang] || post.slug?.en || '';
                        const category = post.category?.[lang] || post.category?.en || '';
                        const rawContent = post.content?.[lang] || post.content?.en || '';
                        const excerpt = rawContent.split('\n\n')[0]; // Uses your opening paragraph as preview

                        return (
                            <div
                                key={post.id}
                                className="blog-list-item"
                                onClick={() => openPost(slug)}
                                role="button"
                                tabIndex={0}
                                onKeyDown={(e) => e.key === 'Enter' && openPost(slug)}
                            >
                                <span className="post-category">{category}</span>
                                <h3>{title}</h3>
                                <p className="post-excerpt">{excerpt}</p>
                                <span className="read-more">
                  {lang === 'es' ? 'Leer artículo →' : 'Read article →'}
                </span>
                            </div>
                        );
                    })
                )}
            </section>
        </div>
    );
}
