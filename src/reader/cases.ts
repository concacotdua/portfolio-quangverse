import type { Lang } from '../data/profile';
import type { Study } from './routes';

type Node = [string, string];
export interface Case {
  headline: string;
  outcome: string;
  narrative: string[];
  inputs: Node[];
  hub: Node;
  outputs: Node[];
}
export function getCase(key: Study, lang: Lang): Case {
  const t = (vi: string, en: string) => (lang === 'vi' ? vi : en);
  switch (key) {
    case 'vuatho':
      return {
        headline: t('Từ giao việc đến đối soát', 'From job assignment to settlement'),
        outcome: t(
          'Kiểm thử mô phỏng · 36 đối tác · 168 chi nhánh',
          '36 simulated partners · 168 simulated branches',
        ),
        narrative: [
          t(
            'Chi nhánh cần theo dõi công việc, yêu cầu làm lại và đối chiếu hóa đơn với đội vận hành.',
            'Branches need to track work, request rework and reconcile invoices with operations.',
          ),
          t(
            'Hai giao diện phát triển riêng nhưng phải hiểu cùng một trạng thái công việc. Chứng từ cần được giữ riêng tư.',
            'Two independently developed interfaces must agree on job status while keeping invoices private.',
          ),
          t(
            'Tôi xây cổng đối tác, sinh kiểu TypeScript cho cả hai giao diện từ OpenAPI và kết nối cập nhật trực tiếp qua Socket.IO.',
            'I built the partner portal, generated TypeScript types for both interfaces from OpenAPI and wired live updates through Socket.IO.',
          ),
          t(
            'Sinh mã giúp phát hiện thay đổi kiểu sớm. Bộ kiểm thử vẫn phải đi qua nghiệp vụ thật vì kiểu dữ liệu không kiểm tra được quy tắc đối soát.',
            'Code generation catches type changes early. Settlement rules still need workflow tests because types alone cannot verify them.',
          ),
          t(
            'Tôi tự động hóa kiểm tra trước phát hành bằng MySQL cô lập và Playwright với 36 đối tác, 168 chi nhánh, 930 dịch vụ và 203 phiên bản hợp đồng mô phỏng.',
            'I automated release checks with isolated MySQL tests and Playwright covering 36 partners, 168 branches, 930 services and 203 contract versions in a simulated dataset.',
          ),
        ],
        inputs: [
          [
            'Portal',
            t(
              'Đối tác theo dõi việc và gửi yêu cầu làm lại.',
              'Partners track jobs and request rework.',
            ),
          ],
          [
            'Ops CMS',
            t(
              'Đội vận hành xử lý công việc và đối soát.',
              'Operations staff manage jobs and settlements.',
            ),
          ],
        ],
        hub: [
          'API',
          t(
            'OpenAPI định nghĩa hợp đồng dùng chung. Socket.IO chuyển thay đổi trạng thái đến giao diện.',
            'OpenAPI defines the shared contract. Socket.IO delivers status updates to the interfaces.',
          ),
        ],
        outputs: [
          [
            'MySQL',
            t(
              'Kiểm thử tích hợp dùng cơ sở dữ liệu tách biệt.',
              'Integration tests run against an isolated database.',
            ),
          ],
          [
            'Private S3',
            t(
              'Hóa đơn được lưu riêng, tách khỏi dữ liệu nghiệp vụ.',
              'Private invoice files live separately from business records.',
            ),
          ],
          [
            'Prometheus',
            t(
              'Thu thập chỉ số dịch vụ phục vụ giám sát vận hành.',
              'Service metrics support operational monitoring.',
            ),
          ],
        ],
      };
    case 'igeo':
      return {
        headline: t('Từ bản đồ giấy đến tra cứu trực tuyến', 'From paper maps to spatial search'),
        outcome: t('Số hóa · API · Triển khai', 'Digitization · API · Deployment'),
        narrative: [
          t(
            'Muốn tìm một khu vực, người dùng phải lần theo bản đồ giấy. Mục tiêu là cho phép tra cứu ngay trên web.',
            'Looking up an area meant consulting a paper map. The goal was to make spatial information searchable online.',
          ),
          t(
            'Một ảnh quét giữ được hình ảnh bản đồ nhưng không cho phép truy vấn riêng từng đối tượng.',
            'A scanned image preserves the appearance of a map but cannot answer queries about individual features.',
          ),
          t(
            'Tôi chuyển dữ liệu bản đồ giấy thành các lớp GIS chuẩn hóa, xây API Node.js và giao diện bản đồ bằng React.',
            'I converted paper map data into standardized GIS layers, built a Node.js API and developed the map interface in React.',
          ),
          t(
            'Chuẩn hóa các lớp cần thêm công sức ban đầu. Đổi lại, dữ liệu có thể phục vụ cả hiển thị lẫn tra cứu.',
            'Structuring layers takes more work up front but lets the same data support both visualization and search.',
          ),
          t(
            'Tôi triển khai ứng dụng từ cơ sở dữ liệu PostgreSQL đến giao diện web, đưa việc tra cứu không gian lên trình duyệt.',
            'I deployed the application from PostgreSQL through the web interface, bringing spatial lookup to the browser.',
          ),
        ],
        inputs: [
          [
            'Web GIS',
            t(
              'Người dùng chọn khu vực trên bản đồ React.',
              'Users explore an area in the React map.',
            ),
          ],
        ],
        hub: [
          'Node.js',
          t(
            'API kết nối thao tác trên web với dữ liệu không gian đã số hóa.',
            'The API connects map interactions to digitized spatial data.',
          ),
        ],
        outputs: [
          [
            'PostgreSQL',
            t(
              'Dữ liệu được tổ chức để tra cứu theo lớp bản đồ.',
              'Map data is organized for layer-based queries.',
            ),
          ],
        ],
      };
    case 'giong':
      return {
        headline: t('Giảm thời gian CPU khi nén phản hồi nhỏ', 'Less CPU time for small responses'),
        outcome: '17 µs → 7 µs · AMD64 · HTML 5 KB',
        narrative: [
          t(
            'Với phản hồi HTTP nhỏ, thời gian CPU dành cho gzip có thể lớn so với lượng dữ liệu cần nén.',
            'For small HTTP responses, gzip can take substantial CPU time relative to the payload.',
          ),
          t(
            'Thay đổi phải giữ nguyên đường nén Rust mặc định và bảo toàn từng byte sau giải nén.',
            'The default Rust implementation had to remain intact and decompressed bytes had to match the input.',
          ),
          t(
            'Tôi thêm tùy chọn gzip mức 1 cho phản hồi tối đa 16 KiB. Người sử dụng runtime chủ động bật tùy chọn này.',
            'I implemented opt-in level 1 gzip for responses up to 16 KiB. Runtime users explicitly enable the path.',
          ),
          t(
            'Mức nén thấp có thể tạo phản hồi lớn hơn. Cần đo cả số byte truyền và chi phí CPU với dữ liệu của từng dịch vụ.',
            'Lower compression can increase payload size. Each service should measure transfer size alongside CPU cost.',
          ),
          t(
            'Với mẫu HTML tổng hợp 5.000 byte trên AMD64, thời gian CPU trung vị giảm từ 17 xuống 7 µs. Tôi kiểm tra dữ liệu sau giải nén trên AMD64 và ARM64. PR #500 đã được tích hợp.',
            'Median CPU time fell from 17 to 7 µs for a synthetic 5,000-byte HTML sample on AMD64. I verified round trips on AMD64 and ARM64. The maintainers merged PR #500.',
          ),
        ],
        inputs: [
          [
            'HTTP',
            t(
              'Phản hồi cần nén đi qua bước lựa chọn bộ nén.',
              'Responses requiring gzip enter the selection step.',
            ),
          ],
        ],
        hub: [
          '≤ 16 KiB?',
          t(
            'Đường nhanh cần cả hai điều kiện về kích thước và cấu hình bật.',
            'Both the size limit and explicit opt-in must be satisfied.',
          ),
        ],
        outputs: [
          [
            'Fast gzip',
            t(
              'Gzip mức 1 ưu tiên thời gian CPU cho phản hồi nhỏ.',
              'Level 1 prioritizes CPU time for small payloads.',
            ),
          ],
          [
            'Rust',
            t(
              'Giữ cách nén mặc định khi không đủ điều kiện.',
              'Other responses retain default compression.',
            ),
          ],
        ],
      };
  }
}
