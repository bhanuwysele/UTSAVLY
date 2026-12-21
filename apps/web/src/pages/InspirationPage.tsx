import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Bookmark,
  Compass,
  ExternalLink,
  Flag,
  Heart,
  MessageCircle,
  Send,
  Share2,
  Sparkles,
  UserCheck,
  UserPlus,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { CommunityPost, InspirationCategory } from '../types';
import { AtmosphericCanvas } from '../components/ui/AtmosphericCanvas';
import { SafeImage } from '../components/ui/SafeImage';
import { Modal } from '../components/ui/Modal';
import { PageTransition } from '../components/ui/PageTransition';

const INSPIRATION_CATEGORIES: ('All' | InspirationCategory)[] = [
  'All',
  'Decoration',
  'Photography',
  'Makeup',
  'Mehndi',
  'Catering',
  'Wedding Concepts',
  'Entertainment',
  'Event Content Creation',
];

const COLLECTIONS = [
  'All Collections',
  'Wedding Decorations',
  'Photography Ideas',
  'Birthday & Haldi Themes',
  'Bridal Looks',
  'Sangeet & Reception',
];

export const InspirationPage: React.FC = () => {
  const {
    vendors,
    communityPosts,
    likedPostIds,
    savedPostIds,
    followedVendorIds,
    toggleLikePost,
    toggleSavePost,
    toggleFollowVendor,
    addCommentToPost,
    reportPost,
    showToast,
  } = useApp();

  const [selectedCat, setSelectedCat] = useState<'All' | InspirationCategory>('All');
  const [selectedCollection, setSelectedCollection] = useState<string>('All Collections');
  const [activePost, setActivePost] = useState<CommunityPost | null>(null);
  const [commentText, setCommentText] = useState('');
  const [reportTarget, setReportTarget] = useState<CommunityPost | null>(null);
  const [reportReason, setReportReason] = useState('Misleading pricing or attribution');

  const filteredPosts = useMemo(() => {
    return communityPosts.filter((p) => {
      if (selectedCat !== 'All' && p.category !== selectedCat) return false;
      if (selectedCollection !== 'All Collections' && p.collection !== selectedCollection) {
        return false;
      }
      return true;
    });
  }, [communityPosts, selectedCat, selectedCollection]);

  const syncedActivePost = activePost
    ? communityPosts.find((p) => p.id === activePost.id) || activePost
    : null;

  const handleShare = (post: CommunityPost) => {
    navigator.clipboard?.writeText(window.location.href).catch(() => {});
    showToast('Inspiration Link Copied', post.title, 'info');
  };

  return (
    <PageTransition>
      <div className="relative overflow-hidden border-b border-[#D48789]/45 bg-gradient-to-br from-[#7C3AED] via-[#B91C6A] to-[#D61F69]">
        <AtmosphericCanvas variant="dark" className="opacity-70" />
        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-9 flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-[0.16em] text-[#C6A36A]">
              <Sparkles className="w-3.5 h-3.5" />
              Community Showcase
            </span>
            <h1 className="font-serif-editorial text-3xl sm:text-4xl font-semibold text-white mt-1">
              Inspire & Create
            </h1>
            <p className="text-sm text-white/90 mt-1 max-w-2xl">
              Explore real portfolios shared by Hyderabad’s verified decorators, photographers, makeup artists, and performers. Click any photograph to visit the vendor or find similar styles.
            </p>
          </div>

          <select
            value={selectedCollection}
            onChange={(e) => setSelectedCollection(e.target.value)}
            className="px-4 py-2.5 rounded-xl bg-[#29282B] border border-[#D48789]/45 text-xs sm:text-sm font-medium text-[#F7F2EA] focus:outline-none focus:border-[#D48789]/45"
          >
            {COLLECTIONS.map((col) => (
              <option key={col} value={col} className="bg-[#351321]">
                {col}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-7 space-y-7">

        {/* Category Filter Pills */}
        <div className="flex items-center gap-2 overflow-x-auto pb-1">
          {INSPIRATION_CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setSelectedCat(cat)}
              className={`px-3.5 py-2 rounded-full text-xs font-semibold whitespace-nowrap border transition-colors cursor-pointer ${
                selectedCat === cat
                  ? 'luxury-gradient-btn text-white border-transparent'
                  : 'bg-[#351321] text-[#D9C9CF] border-white/12 hover:border-[#D48789]/45'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* Masonry-style Editorial Grid */}
        <div className="columns-1 sm:columns-2 lg:columns-3 gap-6 space-y-6">
          {filteredPosts.map((post, idx) => {
            const liked = likedPostIds.includes(post.id);
            const saved = savedPostIds.includes(post.id);
            const following = followedVendorIds.includes(post.vendorId);

            return (
              <article
                key={post.id}
                className="break-inside-avoid glass-card rounded-2xl overflow-hidden hover:border-[#D48789]/45 transition-all"
              >
                <button
                  type="button"
                  onClick={() => setActivePost(post)}
                  className={`block w-full overflow-hidden bg-[#351321] relative group text-left ${
                    idx % 3 === 0 ? 'aspect-[4/5]' : 'aspect-[4/3]'
                  }`}
                >
                  <SafeImage
                    src={post.image}
                    alt={post.title}
                    className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-300"
                  />
                  <span className="absolute top-3 left-3 bg-[#351321]/88 backdrop-blur-md border border-[#D48789]/45 text-[#F7F2EA] text-[11px] font-medium px-2.5 py-1 rounded-full">
                    {post.category}
                  </span>
                </button>

                <div className="p-4 space-y-3">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <button
                        type="button"
                        onClick={() => setActivePost(post)}
                        className="font-serif-editorial text-lg font-semibold text-[#F7F2EA] hover:text-[#D48789] text-left"
                      >
                        {post.title}
                      </button>
                      <Link
                        to={`/vendor/${post.vendorId}`}
                        className="text-xs font-medium text-[#D48789] hover:underline flex items-center gap-1 mt-0.5"
                      >
                        {post.vendorName} · {post.vendorLocality.split(',')[0]}
                      </Link>
                    </div>

                    <button
                      type="button"
                      onClick={() => toggleFollowVendor(post.vendorId)}
                      className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold inline-flex items-center gap-1 shrink-0 transition-colors ${
                        following
                          ? 'bg-[#713447] border border-[#D48789]/45 text-white'
                          : 'bg-[#29282B] border border-white/12 text-[#D9C9CF] hover:border-[#D48789]/45'
                      }`}
                    >
                      {following ? (
                        <>
                          <UserCheck className="w-3 h-3 text-[#D48789]" /> Following
                        </>
                      ) : (
                        <>
                          <UserPlus className="w-3 h-3" /> Follow
                        </>
                      )}
                    </button>
                  </div>

                  <p className="text-xs text-[#D9C9CF] leading-relaxed">{post.caption}</p>

                  <Link
                    to={`/explore?category=${
                      post.relatedServiceSlug ||
                      vendors.find((v) => v.id === post.vendorId)?.category ||
                      'decorations'
                    }`}
                    className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-[#D48789] bg-[#713447]/45 border border-white/12 hover:bg-[#713447]/45 px-3 py-1 rounded-full transition-colors"
                  >
                    <Compass className="w-3 h-3" />
                    Find Similar Vendors
                  </Link>

                  {/* Action Row */}
                  <div className="pt-2.5 border-t border-white/12 flex items-center justify-between text-xs text-[#D9C9CF]">
                    <div className="flex items-center gap-3">
                      <button
                        type="button"
                        onClick={() => toggleLikePost(post.id)}
                        className={`inline-flex items-center gap-1 transition-colors cursor-pointer ${
                          liked ? 'text-[#D48789] font-semibold' : 'hover:text-[#D48789]'
                        }`}
                      >
                        <Heart className={`w-4 h-4 ${liked ? 'fill-current' : ''}`} />
                        {post.likes}
                      </button>

                      <button
                        type="button"
                        onClick={() => setActivePost(post)}
                        className="inline-flex items-center gap-1 hover:text-[#D48789] cursor-pointer"
                      >
                        <MessageCircle className="w-4 h-4" />
                        {post.comments.length}
                      </button>

                      <button
                        type="button"
                        onClick={() => toggleSavePost(post.id)}
                        className={`inline-flex items-center gap-1 transition-colors cursor-pointer ${
                          saved ? 'text-[#D48789] font-semibold' : 'hover:text-[#D48789]'
                        }`}
                      >
                        <Bookmark className={`w-4 h-4 ${saved ? 'fill-current' : ''}`} />
                        {saved ? 'Saved' : 'Save'}
                      </button>
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => handleShare(post)}
                        aria-label="Share post"
                        className="p-1 hover:text-[#D48789]"
                      >
                        <Share2 className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setReportTarget(post)}
                        aria-label="Report post"
                        className="p-1 hover:text-[#E11D48]"
                      >
                        <Flag className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </div>

      {/* Post Lightbox + Comments + Direct Vendor Profile Navigation */}
      <Modal
        open={Boolean(syncedActivePost)}
        onClose={() => setActivePost(null)}
        title={syncedActivePost?.title}
        subtitle={`${syncedActivePost?.vendorName} · ${syncedActivePost?.collection}`}
        size="xl"
      >
        {syncedActivePost && (
          <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
            <div className="md:col-span-7 rounded-2xl overflow-hidden bg-[#351321] aspect-[4/3]">
              <SafeImage
                src={syncedActivePost.image}
                alt={syncedActivePost.title}
                className="w-full h-full object-cover"
              />
            </div>

            <div className="md:col-span-5 flex flex-col justify-between gap-4">
              <div className="space-y-4">
                <div className="p-3.5 rounded-2xl bg-[#29282B] border border-white/12 flex items-center justify-between gap-2">
                  <div>
                    <p className="text-sm font-semibold text-[#F7F2EA]">
                      {syncedActivePost.vendorName}
                    </p>
                    <p className="text-xs text-[#D9C9CF]">{syncedActivePost.vendorLocality}</p>
                  </div>
                  <Link
                    to={`/vendor/${syncedActivePost.vendorId}`}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl luxury-gradient-btn text-white text-xs font-semibold"
                  >
                    View Profile
                    <ExternalLink className="w-3.5 h-3.5" />
                  </Link>
                </div>

                <Link
                  to={`/explore?category=${
                    syncedActivePost.relatedServiceSlug ||
                    vendors.find((v) => v.id === syncedActivePost.vendorId)?.category ||
                    'decorations'
                  }`}
                  className="w-full inline-flex items-center justify-center gap-1.5 py-2 rounded-xl bg-[#713447]/45 border border-white/12 text-[#D48789] text-xs font-semibold hover:bg-[#713447]/45"
                >
                  <Compass className="w-3.5 h-3.5 text-[#D48789]" />
                  Find Similar Vendors in Marketplace
                </Link>

                <p className="text-sm text-[#D9C9CF] leading-relaxed">
                  {syncedActivePost.caption}
                </p>

                <div className="flex flex-wrap gap-1.5">
                  {syncedActivePost.tags.map((t) => (
                    <span
                      key={t}
                      className="text-[11px] bg-[#29282B] border border-white/12 text-[#D48789] px-2.5 py-1 rounded-full"
                    >
                      #{t}
                    </span>
                  ))}
                </div>

                {/* Comments */}
                <div className="pt-3 border-t border-white/12 space-y-2.5 max-h-48 overflow-y-auto">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-[#D9C9CF]">
                    Comments ({syncedActivePost.comments.length})
                  </h4>
                  {syncedActivePost.comments.length === 0 ? (
                    <p className="text-xs text-[#D9C9CF]">Be the first to leave a note.</p>
                  ) : (
                    syncedActivePost.comments.map((c) => (
                      <div key={c.id} className="bg-[#29282B] border border-white/12 rounded-xl p-2.5">
                        <div className="flex justify-between text-[11px]">
                          <span className="font-semibold text-[#F7F2EA]">{c.author}</span>
                          <span className="text-[#D9C9CF]">{c.createdAt}</span>
                        </div>
                        <p className="text-xs text-[#D9C9CF] mt-0.5">{c.text}</p>
                      </div>
                    ))
                  )}
                </div>
              </div>

              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  addCommentToPost(syncedActivePost.id, commentText);
                  setCommentText('');
                }}
                className="flex gap-2 pt-2 border-t border-white/12"
              >
                <input
                  type="text"
                  value={commentText}
                  onChange={(e) => setCommentText(e.target.value)}
                  placeholder="Write a comment or ask about pricing..."
                  className="flex-1 px-3 py-2 text-xs bg-[#29282B] border border-white/12 text-[#F7F2EA] placeholder:text-[#D9C9CF]/75 rounded-xl focus:outline-none focus:border-[#D48789]/45"
                />
                <button
                  type="submit"
                  className="px-3.5 py-2 rounded-xl luxury-gradient-btn text-white text-xs font-semibold inline-flex items-center gap-1"
                >
                  <Send className="w-3.5 h-3.5" />
                </button>
              </form>
            </div>
          </div>
        )}
      </Modal>

      {/* Report Modal */}
      <Modal
        open={Boolean(reportTarget)}
        onClose={() => setReportTarget(null)}
        title="Report Community Post"
        subtitle="Flagged posts go directly to the Admin Moderation Queue"
        size="sm"
      >
        <div className="space-y-4">
          <select
            value={reportReason}
            onChange={(e) => setReportReason(e.target.value)}
            className="w-full px-3.5 py-2.5 text-sm bg-[#29282B] border border-white/12 text-[#F7F2EA] rounded-xl"
          >
            <option value="Misleading pricing or attribution" className="bg-[#351321]">Misleading pricing or attribution</option>
            <option value="Duplicate or spam portfolio post" className="bg-[#351321]">Duplicate or spam portfolio post</option>
            <option value="Unverified stock imagery" className="bg-[#351321]">Unverified stock imagery</option>
          </select>
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setReportTarget(null)}
              className="px-4 py-2 text-xs font-semibold text-[#D9C9CF] hover:text-[#F7F2EA]"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={() => {
                if (reportTarget) reportPost(reportTarget.id, reportReason);
                setReportTarget(null);
              }}
              className="px-4 py-2 rounded-xl bg-[#713447] text-white text-xs font-semibold"
            >
              Submit Report
            </button>
          </div>
        </div>
      </Modal>
    </PageTransition>
  );
};
