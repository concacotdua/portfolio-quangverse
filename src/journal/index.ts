import type { Lang } from '../data/profile';
export const posts = [
  {
    slug: 'giong-fast-gzip',
    topic: 'Rust / HTTP',
    date: '2026-12-22',
    vi: {
      title: 'Vì sao tôi dừng ở 16 KiB khi tối ưu gzip cho Gióng?',
      summary:
        'Cách tôi chọn ngưỡng nén phản hồi nhỏ, kiểm tra khi tác vụ bị hủy và đọc hai kết quả benchmark ở hai phạm vi khác nhau.',
    },
    en: {
      title: 'Why I stopped at 16 KiB for fast gzip in Gióng',
      summary:
        'Choosing a compression threshold for small responses, testing cancellation and interpreting two benchmarks that measure different things.',
    },
  },
  {
    slug: 'reversible-scroll',
    topic: 'Three.js / Lenis',
    date: '2026-12-22',
    vi: {
      title: 'Cuộn ngược có trả vật phẩm về đúng tay?',
      summary:
        'Từ vị trí cuộn đến tư thế trong Three.js, cách tôi kiểm tra 510 cặp khung hình cho hành trình của Mini Quang.',
    },
    en: {
      title: 'Does scrolling back put the object in the right hand?',
      summary:
        'How I map scroll position to a Three.js pose and compare 510 pairs of scene states in the Mini Quang portfolio.',
    },
  },
  {
    slug: 'public-github-feed',
    topic: 'GitHub / API',
    date: '2026-12-22',
    vi: {
      title: 'Một bảng hoạt động GitHub không cần token',
      summary:
        'Cách tôi lọc repo công khai, kiểm tra lại quyền hiển thị của pull request và thử tình huống dữ liệu tìm kiếm đã cũ.',
    },
    en: {
      title: 'Building a GitHub activity feed without a token',
      summary:
        'How I filter public repositories, recheck pull request visibility and test stale search results before sending data to the browser.',
    },
  },
] as const;
export type Post = (typeof posts)[number];
export const journalPath = (lang: Lang, slug = '') =>
  (lang === 'vi' ? '/journal/' : '/en/journal/') + (slug ? slug + '/' : '');
export const intro = {
  vi: 'Những quyết định kỹ thuật tôi đã thử, cách tôi đo kết quả và những giới hạn còn lại trong các dự án mã nguồn mở.',
  en: 'Engineering decisions from my open-source work, the tests behind them and the limits of what the results can tell us.',
};
