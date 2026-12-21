export type Lang = 'vi' | 'en';

export interface LocalizedText {
  vi: string;
  en: string;
}

export interface StatItem {
  value: string;
  label: LocalizedText;
  sublabel?: LocalizedText;
}

export interface ExperienceBullet {
  businessFlow?: boolean;
  title: LocalizedText;
  items: LocalizedText[];
}

export interface ExperienceItem {
  id: string;
  company: string;
  role: LocalizedText;
  period: LocalizedText;
  progression?: LocalizedText;
  stack: string[];
  groups: ExperienceBullet[];
}

export interface ProjectItem {
  id: string;
  title: LocalizedText;
  badge: LocalizedText;
  period?: LocalizedText;
  repoUrl: string;
  repoLabel: string;
  stack: string[];
  summary: LocalizedText;
  highlights: LocalizedText[];
  featured?: boolean;
  hasBenchmark?: boolean;
}

export interface SkillGroup {
  id: 'frontend' | 'backend' | 'ops-ai';
  category: LocalizedText;
  rows: { vi: string; en: string; tools: string }[];
}

export const PROFILE = {
  name: 'Nguyễn Ngọc Quang',
  shortName: 'Quang Nguyen',
  role: {
    vi: 'Frontend Engineer · Product & AI Systems',
    en: 'Frontend Engineer · Product & AI Systems',
  },
  location: {
    vi: 'Biên Hòa, Đồng Nai, Việt Nam',
    en: 'Biên Hòa, Đồng Nai, Vietnam',
  },
  email: 'nnquang1406@gmail.com',
  phone: '+84 359 378 988',
  github: 'https://github.com/concacotdua',
  githubHandle: 'github.com/concacotdua',
  avatar: '/github-avatar.webp',
  availability: {
    vi: 'Sẵn sàng cho cơ hội Frontend / Product & AI Systems',
    en: 'Open to Frontend / Product & AI Systems roles',
  },
  bio: {
    vi: 'Frontend Engineer với 2+ năm kinh nghiệm xây dựng sản phẩm web hiệu năng cao — từ sàn thương mại điện tử, B2B ERP đến Mobile WebView Mini-App. Thế mạnh cốt lõi là kiến trúc giao diện hiện đại (React, Next.js, Vue/Nuxt), tối ưu hiệu năng & Technical SEO, đồng thời làm chủ tốt Backend, Rust và AI Agent workflow.',
    en: 'Frontend Engineer with 2+ years of experience crafting high-performance web products — from GIS web apps to e-commerce storefronts, B2B ERPs, and mobile WebView mini-apps. Core strength in modern UI architecture (React, Next.js, Vue/Nuxt), web performance, and Technical SEO, backed by hands-on Backend, Rust, and AI Agent engineering.',
  },
  nav: {
    experience: { vi: 'Kinh nghiệm', en: 'Experience' },
    projects: { vi: 'Dự án', en: 'Projects' },
    skills: { vi: 'Kỹ năng', en: 'Skills' },
    contact: { vi: 'Liên hệ', en: 'Contact' },
  },
  cta: {
    viewProjects: { vi: 'Xem dự án tiêu biểu', en: 'Explore Projects' },
    contactMe: { vi: 'Liên hệ trực tiếp', en: 'Get in Touch' },
  },
  stats: [
    {
      value: '2.4×',
      label: { vi: 'Tăng tốc Gzip lõi Rust', en: 'Rust Core Gzip Speedup' },
      sublabel: { vi: '17 µs → 7 µs · Gióng PR #500', en: '17 µs → 7 µs · Gióng PR #500' },
    },
    {
      value: '4,500+',
      label: { vi: 'Sản phẩm chuẩn hóa SEO', en: 'Products SEO-Standardized' },
      sublabel: { vi: '425 danh mục · VT Mall', en: '425 categories · VT Mall' },
    },
    {
      value: '36 / 168',
      label: { vi: 'Đối tác & Chi nhánh E2E', en: 'Partners & Branches E2E' },
      sublabel: { vi: '930 dịch vụ · Playwright QA', en: '930 services · Playwright QA' },
    },
    {
      value: '2+ yrs',
      label: { vi: 'Kinh nghiệm Production', en: 'Production Experience' },
      sublabel: { vi: 'GIS → E-Commerce → B2B & AI', en: 'GIS → E-Commerce → B2B & AI' },
    },
  ] as StatItem[],
  experiences: [
    {
      id: 'vuatho',
      company: 'Vua Thợ',
      role: {
        vi: 'Product / Full-stack Engineer',
        en: 'Product / Full-stack Engineer',
      },
      period: {
        vi: '09/2024 – Nay',
        en: 'Sep 2024 – Present',
      },
      progression: {
        vi: 'Thực tập → Thử việc → Chính thức',
        en: 'Intern → Probation → Full-time',
      },
      stack: ['TypeScript', 'Next.js 15', 'React 19', 'Vue / Nuxt', 'Node.js / Express', 'MySQL', 'Socket.IO', 'Playwright'],
      groups: [
        {
          businessFlow: true,
          title: {
            vi: 'Nền tảng B2B Doanh nghiệp (Vua Thợ Business Customize — 3 repos: API, B2B Portal, Ops CMS)',
            en: 'Enterprise B2B Platform (Vua Thợ Business Customize — 3 repos: API, B2B Portal, Ops CMS)',
          },
          items: [
            {
              vi: 'Xây dựng cổng quản trị đối tác và chi nhánh cho đợt triển khai thử tại Hoa Sen Home. Tích hợp xử lý đơn, yêu cầu làm lại, quyết toán và lưu hóa đơn trên S3 riêng.',
              en: 'Built the partner and branch portal for the Hoa Sen Home pilot, connecting job management, rework requests, settlement and private S3 invoice storage.',
            },
            {
              vi: 'Chuẩn hóa kiến trúc production: sinh TypeScript types tự động từ OpenAPI contract cho 2 portal, Socket.IO realtime, rate limiting theo tài khoản/hệ thống, Prometheus metrics (/internal/metrics), collector gom lỗi frontend theo fingerprint và dashboard đo Web Vitals (p50/p75/p90).',
              en: 'Established production-grade foundations: OpenAPI-driven TypeScript codegen across both portals, Socket.IO realtime, per-account and deployment rate limiting, Prometheus metrics (/internal/metrics), fingerprinted frontend error collection, and a Web Vitals (p50/p75/p90) UX telemetry dashboard.',
            },
            {
              vi: 'Xây dựng pipeline kiểm chứng tự động (verify-pilot.sh) chạy test trên MySQL cách ly và Playwright E2E (mô phỏng 36 đối tác, 168 chi nhánh, 930 dịch vụ, 203 phiên bản hợp đồng).',
              en: 'Built an automated release-verification pipeline (verify-pilot.sh) running isolated MySQL tests and Playwright E2E suites across 36 simulated partners, 168 branches, 930 services, and 203 contract versions.',
            },
          ],
        },
        {
          title: {
            vi: 'Hệ sinh thái Thương mại điện tử VT Mall (3 repos: API, CMS, Storefront)',
            en: 'VT Mall E-commerce Ecosystem (3 repos: API, CMS, Storefront)',
          },
          items: [
            {
              vi: 'Technical SEO & Tăng trưởng Organic: Chuẩn hóa SEO toàn sàn cho ~4.500 sản phẩm & 425 danh mục: canonical & 301 redirect cho URL bộ lọc (bảo toàn ads tracking params), Product/Variant Offer JSON-LD Schema, XML Sitemap động, kiểm soát crawl budget và SEO order attribution.',
              en: 'Technical SEO & Organic Growth: Standardized site-wide SEO across ~4,500 products and 425 categories: canonical & 301 redirects for filter URLs (preserving ads tracking parameters), Product/Variant Offer JSON-LD Schema, dynamic XML sitemaps, crawl-budget controls, and SEO order attribution.',
            },
            {
              vi: 'CRM Calling & Sales Attribution: Xây dựng workspace gọi điện nội bộ ngay trên CMS (inbound/outbound phone drawer, điều phối trực tổng đài đa tab, lưu ghi âm & lịch sử gọi lại) và tự động gắn đơn hàng về đúng nhân viên tư vấn gần nhất.',
              en: 'CRM Calling & Sales Attribution: Built an in-CMS calling workspace (inbound/outbound phone drawer, cross-tab inbound duty coordination, call-back & recording archive) with automated order attribution to the latest eligible staff call.',
            },
            {
              vi: 'Pricing, Flash Sale & Storefront: Giá khuyến mãi theo SKU/biến thể, sắp xếp Flash Sale kéo-thả, nhập/sửa hàng loạt giá & MOQ bằng Excel; tối ưu Storefront bằng parallel API requests, prerender, lazy-load và live preview từ CMS.',
              en: 'Pricing, Flash Sale & Storefront: Developed per-SKU/variant campaign pricing, drag-and-drop Flash Sale ordering, Excel bulk-editing for prices and MOQs; optimized Storefront UX via parallel API requests, prerendering, lazy-loading, and CMS-to-storefront live previews.',
            },
          ],
        },
        {
          title: {
            vi: 'B2B ERP & Mobile WebView Mini-Apps (business-erp-fe, vuatho-awards-2026-fe, taiapptrungwave)',
            en: 'B2B ERP & Mobile WebView Mini-Apps (business-erp-fe, vuatho-awards-2026-fe, taiapptrungwave)',
          },
          items: [
            {
              vi: 'Phát triển B2B ERP (Next.js 15, React 19, Zustand, WebSocket) cho quản lý đơn hàng realtime, hóa đơn, ví giao dịch và phân quyền nhân sự (RBAC).',
              en: 'Built the B2B ERP frontend (Next.js 15, React 19, Zustand, WebSocket) for real-time order & worker booking management, invoicing, wallet transactions, and role-based access control (RBAC).',
            },
            {
              vi: 'Xây dựng các WebView Mini-App chiến dịch & gamification nhúng trực tiếp trong app Vua Thợ; xử lý safe-area inset iOS/Android, chặn pinch-zoom, native back-button bridge (canPop) và tự động đồng bộ lại dữ liệu khi reconnect.',
              en: 'Delivered interactive campaign & gamification WebView Mini-Apps embedded in the Vua Thợ mobile app; solved native WebView edge cases including iOS/Android safe-area insets, pinch-zoom blocking, native back-button bridging (canPop), and auto-refetch on reconnect.',
            },
          ],
        },
      ],
    },
    {
      id: 'igeo',
      company: 'IGEO Technology JSC',
      role: {
        vi: 'Full-stack Developer (Web GIS)',
        en: 'Full-stack Developer (Web GIS)',
      },
      period: {
        vi: '03/2024 – 07/2024',
        en: 'Mar 2024 – Jul 2024',
      },
      stack: ['React', 'Node.js', 'PostgreSQL', 'Web GIS', 'HTML / CSS'],
      groups: [
        {
          title: {
            vi: 'Số hóa bản đồ & Vận hành Web GIS End-to-End',
            en: 'Physical-to-Digital GIS Digitization & End-to-End Delivery',
          },
          items: [
            {
              vi: 'Chuyển đổi bản đồ giấy/vật lý thành các lớp dữ liệu không gian số (GIS layers) chuẩn hóa, giúp người dùng tra cứu và tương tác trực tuyến thay cho tài liệu giấy.',
              en: 'Converted physical paper maps into standardized, interactive digital GIS layers, enabling online spatial lookup and exploration.',
            },
            {
              vi: 'Tự đảm nhiệm toàn bộ vòng đời ứng dụng Web GIS ngay từ giai đoạn mới vào nghề — từ giao diện hiển thị/tương tác bản đồ (React), xây dựng API & cơ sở dữ liệu (Node.js, PostgreSQL) đến cấu hình và deploy vận hành thực tế.',
              en: 'Independently owned the full Web GIS lifecycle from day one — building the interactive map UI (React), backend APIs & database (Node.js, PostgreSQL), and deploying the application to production.',
            },
          ],
        },
      ],
    },
  ] as ExperienceItem[],
  projects: [
    {
      id: 'giong-pr-500',
      title: {
        vi: 'Gióng — Rust Async Runtime (io_uring)',
        en: 'Gióng — Rust Async Runtime (io_uring)',
      },
      badge: {
        vi: 'Mã nguồn mở · PR #500 Merged',
        en: 'Open Source · PR #500 Merged',
      },
      period: { vi: '11/2026', en: 'Nov 2026' },
      repoUrl: 'https://github.com/giong-run/Giong/pull/500',
      repoLabel: 'giong-run/Giong#500',
      stack: ['Rust', 'io_uring', 'Gzip Level 1', 'AMD64 & ARM64', 'Benchmarking'],
      summary: {
        vi: 'Thiết kế và triển khai cơ chế nén gzip tốc độ cao (opt-in) cho các phản hồi HTTP dung lượng nhỏ (≤16 KiB), giữ nguyên mặc định pure-Rust và được maintainers kiểm duyệt merge vào lõi.',
        en: 'Implemented opt-in fast gzip (level 1) for HTTP responses up to 16 KiB — merged by maintainers while preserving the pure-Rust default.',
      },
      highlights: [
        {
          vi: 'So sánh hai bộ nén trên cùng mẫu HTML 5.000 byte. Trên AMD64, thời gian CPU trung vị giảm từ 17 µs xuống 7 µs.',
          en: 'Cut median CPU compression time from 17 µs to 7 µs (~59%, ~2.4× faster) on a synthetic 5,000-byte HTML sample on AMD64.',
        },
        {
          vi: 'Xác minh byte-for-byte round trips chính xác tuyệt đối trên cả kiến trúc AMD64 và ARM64.',
          en: 'Verified byte-for-byte round-trip correctness across both AMD64 and ARM64 server architectures.',
        },
      ],
      featured: true,
      hasBenchmark: true,
    },
    {
      id: 'director-studio',
      title: {
        vi: 'Director Studio — Nền tảng sản xuất video với AI Agent',
        en: 'Director Studio — AI Agent Video Production Platform',
      },
      badge: {
        vi: 'AI Systems · Human-in-the-Loop',
        en: 'AI Systems · Human-in-the-Loop',
      },
      repoUrl: 'https://github.com/concacotdua/director-studio',
      repoLabel: 'concacotdua/director-studio',
      stack: ['Rust', 'React', 'Tokio', 'SQLite', 'MCP', 'FFmpeg'],
      summary: {
        vi: 'Rust engine dùng chung cho web API và AI Agent theo mô hình human-in-the-loop, cho phép người dùng duyệt phương án của agent trước khi render video.',
        en: 'Shared Rust engine for web APIs and AI Agents with human-in-the-loop approval before starting video renders.',
      },
      highlights: [
        {
          vi: 'Stream tiến độ tác vụ realtime từ SQLite ra trình duyệt với độ trễ thấp.',
          en: 'Streamed real-time job progress from SQLite to the browser with low latency.',
        },
        {
          vi: 'Điều phối quyền truy cập GPU giữa nhiều tiến trình render chạy nền.',
          en: 'Coordinated GPU access safely across concurrent background render processes.',
        },
      ],
      featured: true,
    },
    {
      id: 'tre-framework',
      title: {
        vi: 'Tre Framework — Full-stack TSX trên Gióng Runtime',
        en: 'Tre Framework — Full-stack TSX on Gióng Runtime',
      },
      badge: {
        vi: 'Systems · HTML-First Framework',
        en: 'Systems · HTML-First Framework',
      },
      repoUrl: 'https://github.com/concacotdua/tre-framework',
      repoLabel: 'concacotdua/tre-framework',
      stack: ['Rust', 'PostgreSQL', 'TypeScript', 'TSX', 'Streaming HTML'],
      summary: {
        vi: 'Framework HTML-first biên dịch route TSX và stream HTML trực tiếp từ Rust với cơ chế quản lý deadline database đồng nhất theo từng request.',
        en: 'HTML-first framework compiling TSX routes and streaming HTML directly from Rust with unified per-request DB deadlines.',
      },
      highlights: [
        {
          vi: 'Đồng bộ DB timeout theo từng HTTP request để tránh truy vấn treo.',
          en: 'Unified per-request DB deadlines to prevent hanging queries under load.',
        },
        {
          vi: 'Viết test kiểm soát lỗi ghi trùng khi transaction commit sát ngưỡng timeout.',
          en: 'Tested duplicate-write edge cases when commits land near the timeout boundary.',
        },
      ],
    },
    {
      id: 'second-brain',
      title: {
        vi: 'Second Brain — Hybrid Search Engine',
        en: 'Second Brain — Hybrid Search Engine',
      },
      badge: {
        vi: 'Search · Vector + Full-Text',
        en: 'Search · Vector + Full-Text',
      },
      repoUrl: 'https://github.com/concacotdua/second-brain-api',
      repoLabel: 'concacotdua/second-brain-api',
      stack: ['React', 'Bun', 'Elysia', 'PostgreSQL', 'pgvector'],
      summary: {
        vi: 'Kết hợp tìm kiếm từ khóa full-text và vector ranking trong PostgreSQL, có cơ chế fallback mượt mà khi dịch vụ embedding gián đoạn.',
        en: 'Combined PostgreSQL full-text keyword and vector rankings with graceful keyword fallback when embedding services are unavailable.',
      },
      highlights: [
        {
          vi: 'Hợp nhất điểm số xếp hạng giữa từ khóa chính xác và ngữ nghĩa vector.',
          en: 'Hybrid ranking fusing exact keyword relevance with semantic vector similarity.',
        },
        {
          vi: 'Graceful degradation tự động chuyển về keyword search khi mất kết nối embedding.',
          en: 'Graceful degradation automatically falling back to keyword search during embedding outages.',
        },
      ],
    },
  ] as ProjectItem[],
  skills: [
    {
      id: 'frontend',
      category: { vi: 'Frontend, SEO & WebView', en: 'Frontend, SEO & WebView' },
      rows: [
        { vi: 'Giao diện', en: 'Interface', tools: 'TypeScript · React 19 · Next.js 15 (App Router) · Vue · Nuxt' },
        { vi: 'Trạng thái', en: 'State', tools: 'Zustand · TanStack Query' },
        { vi: 'Đồ họa', en: 'Rendering', tools: 'Tailwind CSS · Three.js · WebGL' },
        { vi: 'SEO kỹ thuật', en: 'Technical SEO', tools: 'Schema · Sitemap · Canonical · 301' },
      ],
    },
    {
      id: 'backend',
      category: { vi: 'Backend & dữ liệu', en: 'Backend & Data' },
      rows: [
        { vi: 'Runtime', en: 'Runtime', tools: 'Node.js · Express · Rust (Tokio, Axum) · io_uring' },
        { vi: 'Giao tiếp', en: 'Interfaces', tools: 'Socket.IO · OpenAPI Codegen' },
        { vi: 'Lưu trữ', en: 'Storage', tools: 'MySQL · PostgreSQL · pgvector · SQLite · Private S3' },
      ],
    },
    {
      id: 'ops-ai',
      category: { vi: 'QA, vận hành & hệ thống AI', en: 'QA, Ops & AI Systems' },
      rows: [
        { vi: 'Kiểm thử', en: 'Testing', tools: 'Playwright E2E · Web Vitals (p50/p75/p90)' },
        { vi: 'Vận hành', en: 'Operations', tools: 'Docker · Prometheus Metrics' },
        { vi: 'AI & media', en: 'AI & media', tools: 'Model Context Protocol (MCP) · FFmpeg' },
        { vi: 'Web GIS', en: 'Web GIS', tools: 'Leaflet · GeoServer' },
      ],
    },
  ] as SkillGroup[],
  education: {
    school: {
      vi: 'Trường Đại học Tài nguyên và Môi trường TP.HCM',
      en: 'Ho Chi Minh City University of Natural Resources and Environment',
    },
    period: {
      vi: '09/2019 – 04/2024',
      en: 'Sep 2019 – Apr 2024',
    },
    degree: {
      vi: 'Kỹ sư Hệ thống thông tin',
      en: "Engineer's Degree in Information Systems",
    },
    thesis: {
      vi: 'Đồ án tốt nghiệp: Lập bản đồ biến động đất đai TP. Thủ Đức (Leaflet, PHP, GeoServer).',
      en: 'Graduation project: Land-use change mapping in Thủ Đức City (Leaflet, PHP, GeoServer).',
    },
  },
};
