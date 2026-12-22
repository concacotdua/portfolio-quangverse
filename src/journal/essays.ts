import type { Post } from './index';
type Sections = [string, string, string][];
const repo = 'https://github.com/concacotdua/portfolio-quangverse/blob/b844a19/';
export const essays: Record<
  Post['slug'],
  { vi: Sections; en: Sections; refs: [string, string][] }
> = {
  'giong-fast-gzip': {
    vi: [
      [
        'Một ranh giới chỉ cách nhau một byte',
        'Giả sử hai phản hồi HTTP đều cần gzip mức 1. Phản hồi đầu có 16.384 byte. Phản hồi sau có 16.385 byte. Khi bật fast-gzip, phản hồi đầu có thể nén trong một lần gọi. Phản hồi sau vẫn đi qua bộ nén Rust có thể nhường lượt xử lý.',
        'Đó là quyết định quan trọng nhất trong bản vá tôi gửi cho Gióng. Một lần gọi liền mạch giúp giảm chi phí cho dữ liệu nhỏ, nhưng trong lúc gọi, worker không thể tạm dừng giữa chừng để chạy tác vụ khác. Tôi muốn giới hạn lượng dữ liệu mà nó phải xử lý theo cách này.',
      ],
      [
        'Điều kiện trước khi đổi bộ nén',
        'Tôi đặt bộ nén libdeflater ở từng worker để tái sử dụng. Đường nhanh chỉ áp dụng khi đã bật tính năng, chọn mức 1 và phần thân phản hồi đã nằm trong bộ đệm với kích thước tối đa 16 KiB. Các trường hợp còn lại giữ miniz_oxide.',
        'Tôi coi 16 KiB là giới hạn của thiết kế này. Muốn nâng lên 32 KiB, tôi sẽ đo thêm thời gian chờ của các yêu cầu khác trên cùng worker, nhất là khi phản hồi lớn xen giữa nhiều phản hồi nhỏ. Chỉ đo tốc độ nén chưa đủ để chọn ngưỡng mới.',
      ],
      [
        'Bài kiểm thử bắt đầu bằng việc hủy',
        'Khi dùng lại trạng thái của worker, tôi quan tâm đến yêu cầu kế tiếp. Tôi cho một tác vụ nén lớn chạy đến lúc nhường lượt rồi hủy nó. Sau đó tôi nén lần lượt dữ liệu nhỏ và lớn, giải nén và so từng byte với đầu vào trên AMD64 và ARM64.',
        'Hai bộ nén có thể tạo ra các chuỗi gzip khác nhau cho cùng nội dung. So sánh trực tiếp hai chuỗi nén sẽ loại nhầm kết quả hợp lệ. Điều người nhận cần là khôi phục đúng dữ liệu ban đầu.',
      ],
      [
        'Đọc kết quả theo đúng phạm vi',
        'Trong phép đo chỉ tính phần nén trên AMD64, mẫu HTML tổng hợp 5.000 byte cho thời gian CPU trung vị từ 17 xuống 7 µs. Con số đó không cho biết một người dùng sẽ nhận trang nhanh hơn bao nhiêu.',
        'Tôi gửi thay đổi ở PR #429. Nhóm duy trì giữ commit của tôi trong PR #500 và bổ sung cả việc dùng lại bộ đệm đầu ra. Trong phép đo toàn dịch vụ của họ, một worker chạy vòng kín với JSON 8.347 byte dùng 34,47 rồi 23,62 µs CPU mỗi yêu cầu. Khác dữ liệu, khác phạm vi đo và khác cả phiên bản mã. Tôi luôn ghi đủ ba yếu tố ấy cạnh kết quả.',
      ],
    ],
    en: [
      [
        'One byte changes the execution path',
        'Consider two buffered HTTP responses using level 1 gzip. One has 16,384 bytes and the other has 16,385. With fast-gzip enabled, the first can be compressed in one call. The second still goes through a Rust compressor that can yield to other work.',
        'That boundary was the key decision in my Gióng patch. One uninterrupted call cuts overhead for small inputs. While it runs, the worker cannot pause halfway through to schedule another task. I wanted a bound on the amount of input it handles that way.',
      ],
      [
        'Three conditions for switching compressors',
        'I reused a libdeflater compressor on each worker. The fast path requires an explicit feature flag, level 1 and a buffered body of at most 16 KiB. Other requests retain miniz_oxide.',
        'I treat 16 KiB as a design limit. Before raising it to 32 KiB, I would measure how long neighboring requests wait on the same worker, especially with a mix of large and small bodies. Compression speed alone cannot settle that question.',
      ],
      [
        'Start the regression test by cancelling work',
        'With reusable worker state, the next request deserves a test. I ran a large compression until it yielded, dropped the future, then compressed a small body and a large one. I checked the decompressed bytes against the originals on AMD64 and ARM64.',
        'Two encoders can produce different valid gzip streams for identical input. Comparing the compressed streams directly would reject valid results. The receiver needs to recover the original bytes.',
      ],
      [
        'Keep the denominator in the headline',
        'On AMD64, the compression-only benchmark for a synthetic 5,000-byte HTML sample went from 17 to 7 µs of median CPU time. That measurement cannot tell a visitor how much sooner a page will arrive.',
        'I submitted PR #429. The maintainers retained my commit in #500 and added output buffer reuse. Their whole-service test with one closed-loop worker and 8,347 bytes of JSON went from 34.47 to 23.62 µs of server CPU per request. The input, scope and revision all changed. I keep those three details next to the result.',
      ],
    ],
    refs: [
      ['Gióng · PR #429', 'https://github.com/giong-run/Giong/pull/429'],
      ['Gióng · PR #500', 'https://github.com/giong-run/Giong/pull/500'],
      ['Gióng · Benchmark', '/giong/'],
    ],
  },
  'reversible-scroll': {
    vi: [
      [
        'Dừng ở giữa lần trao vật phẩm',
        'Thử cuộn đến lúc Mini Quang đưa món hàng cho rái cá. Dừng lại khi vật phẩm đang ở giữa hai nhân vật, cuộn thêm một đoạn rồi quay về. Nếu tay đã khép mà hộp vẫn đang bay, hai chuyển động có thể đang dùng hai đồng hồ khác nhau.',
        'Tôi đặt ra một phép thử đơn giản. Với cùng bố cục và cùng vị trí cuộn, máy ảnh, xương nhân vật và vật phẩm phải trở về cùng trạng thái dù người xem đi từ phía nào.',
      ],
      [
        'Đổi vị trí trang thành thời gian của clip',
        'Tôi đo mốc từng phần bằng offsetTop dọc theo chuỗi offsetParent. Hiệu ứng đưa thẻ nội dung vào màn hình có thể dịch chuyển nó bằng CSS. Nếu dùng vị trí đang hiển thị của thẻ làm mốc, chính hiệu ứng đó sẽ làm thay đổi tiến độ.',
        'Giả sử một đoạn bắt đầu ở 1.200 px và kết thúc ở 2.000 px. Tại 1.600 px, tiến độ là 0,5. Trong đoạn đầu, tôi dùng 15% đầu để cất chip và phần từ 15% đến 31% để lấy bản đồ. Tại 23%, clip lấy bản đồ ở đúng giữa. Chuyển động đã được làm mềm trong Blender nên tôi lấy mẫu tuyến tính ở bước này.',
      ],
      [
        'Cùng nhịp với Lenis',
        'Ở đầu mỗi khung hình, bộ lập lịch ghi lại danh sách công việc đang chờ, cập nhật Lenis rồi mới chạy các công việc đó. Tác vụ vừa đăng ký trong khung hình sẽ chờ lượt sau. Nhờ vậy, các phần cùng đọc một vị trí cuộn đã cập nhật.',
        'Tôi lấy vị trí xương nhận vật phẩm trong hệ tọa độ thế giới rồi chuyển về hệ tọa độ của đối tượng cha. Nếu bỏ bước chuyển này, quỹ đạo có thể trông đúng ở một góc máy nhưng lệch khi đổi bố cục.',
      ],
      [
        'Kiểm tra trạng thái trước khi kiểm tra hình ảnh',
        'Bài kiểm thử ghi lại ma trận của máy ảnh và các đối tượng đang hiện, kèm đỉnh của dải chuyển động khi có. Sau đó nó lấy mẫu theo chiều ngược và đối chiếu 510 cặp trạng thái ở hai bố cục.',
        'Kiểm thử này thay phần tải texture bằng dữ liệu giả. Nó bắt được sai lệch tư thế nhưng không phát hiện chất liệu bị mất. Vì vậy tôi chạy thêm lượt cuộn trên trình duyệt, kiểm tra việc tải mô hình và đổi kích thước màn hình.',
      ],
    ],
    en: [
      [
        'Pause in the middle of a handoff',
        'Scroll until Mini Quang passes the parcel to the otter. Stop with the parcel between them, move forward and come back. A closed paw with the box still in flight is a good clue that two clocks are controlling one gesture.',
        'I wanted a testable property. For the same layout and scroll position, the camera, bones and object should return to the same state from either direction.',
      ],
      [
        'Turn a page coordinate into clip time',
        'I measure each section by accumulating offsetTop through its offsetParent chain. A card can slide into view with a CSS transform. Using its current visual position as the anchor would let the entrance animation change the progress it is meant to follow.',
        'Imagine a section from 1,200 to 2,000 pixels. At 1,600 pixels its progress is 0.5. In the first section, I spend the first 15% putting the chip away and the interval from 15% to 31% drawing the map. At 23% the draw clip is halfway through. Blender already eases the gesture, so I sample this interval linearly.',
      ],
      [
        'One frame with Lenis',
        'At the start of a frame, the scheduler snapshots the pending jobs, advances Lenis and then runs those jobs. Anything registered during that frame waits for the next one. Consumers see the same updated scroll position.',
        'I read the receiving bone in world coordinates and convert the result into the local coordinates of the object’s parent. Skipping this conversion can make a path look right in one framing and miss when the layout changes.',
      ],
      [
        'Check state before pixels',
        'The test records camera and visible object matrices along with the ribbon vertices when it is visible. It samples in reverse and checks 510 pairs of states across two layouts.',
        'The test stubs texture loading. It can catch a misplaced wrist but miss a broken material. I follow it with a browser sweep that exercises actual model loading and viewport changes.',
      ],
    ],
    refs: [
      ['journey.ts', repo + 'src/components/three/journey.ts'],
      ['frame.ts', repo + 'src/hooks/frame.ts'],
      ['check-journey.ts', repo + 'design/check-journey.ts'],
      ['scroll-check.mjs', repo + 'scripts/scroll-check.mjs'],
    ],
  },
  'public-github-feed': {
    vi: [
      [
        'Một tiêu đề cũng có thể kể quá nhiều',
        'Tôi muốn người đọc thấy dự án nào vừa thay đổi và PR nào đã được gộp. Để trả lời hai câu đó, giao diện chỉ cần tên kho mã, thời điểm, ngôn ngữ chính hoặc số PR. Tiêu đề, nội dung commit và tên nhánh đều thừa.',
        'Tôi bắt đầu từ các trường cần vẽ rồi mới viết hàm truy vấn. Nếu gửi nguyên phản hồi GitHub xuống trình duyệt và chỉ ẩn vài dòng bằng CSS, người xem vẫn đọc được chúng trong bảng Network.',
      ],
      [
        'Kết quả tìm kiếm là một gợi ý',
        'Máy chủ gọi những địa chỉ GitHub cố định, không chuyển tiếp cookie hay token từ trình duyệt. Tôi kiểm tra cả cờ private và trường visibility. Nếu thiếu thông tin cần thiết, kho mã đó bị loại.',
        'Tìm kiếm PR có thêm một rủi ro. Một kết quả cũ có thể còn tồn tại sau khi chủ kho đổi quyền hiển thị. Tôi đối chiếu kho đích với danh sách đã xác minh hoặc gọi lại API thông tin kho. Không xác nhận được thì bỏ qua PR.',
      ],
      [
        'Thử làm lộ một dữ liệu giả',
        'Trong bài kiểm thử, tôi cho kết quả tìm kiếm chứa một PR thuộc kho đã chuyển sang riêng tư. Phản hồi giả còn có địa chỉ email và tiêu đề đánh dấu. Tôi kiểm tra toàn bộ JSON cuối cùng, kể cả các trường mà giao diện chưa dùng.',
        'Tôi cũng cho API trả lỗi 403 kèm nội dung giả. Kết quả mong đợi là trạng thái không có dữ liệu để hiển thị. Giao diện cần phân biệt lỗi với danh sách trống vì một lần truy vấn hỏng không nói gì về hoạt động của tác giả.',
      ],
      [
        'Cái giá của bộ nhớ đệm',
        'Trang chỉ gọi API khi người đọc đến gần bảng hoạt động. Máy chủ giữ kết quả khoảng mười phút để hạn chế số lần gọi GitHub. Kho vừa đổi từ công khai sang riêng tư có thể còn tên trong bản đã lưu cho đến lần làm mới, cộng thêm độ trễ của nguồn.',
        'Vì vậy tôi chỉ dùng bảng này cho thông tin đã được công khai. Nếu một dự án cần thu hồi quyền xem tức thì, tôi sẽ không dùng cùng cơ chế lưu đệm chia sẻ.',
      ],
    ],
    en: [
      [
        'Even a title can say too much',
        'I wanted readers to see which projects changed and which pull requests landed. For those questions the interface needs a repository name, a timestamp and either a language or a PR number. Branches, commit text and titles can stay upstream.',
        'I wrote down the fields I needed to draw before writing a query. Sending a raw GitHub response to the browser and hiding a few lines with CSS would leave them readable in the Network panel.',
      ],
      [
        'A search hit is a hint',
        'The server calls fixed GitHub endpoints without forwarding browser cookies or tokens. I check both the private flag and the visibility field. Missing evidence of public access excludes the repository.',
        'PR search adds another wrinkle. A result may outlive a repository visibility change. I check its destination against the verified list or fetch the repository metadata again. When that check fails, I omit the PR.',
      ],
      [
        'Try to leak a fake record',
        'My fixture returns a search hit pointing to a repository that has become private. The responses also contain a marked email and title. I assert against the entire serialized result, including fields the interface does not currently display.',
        'I also return HTTP 403 with a fake response body. The expected result is an unavailable state. A failed request tells us nothing about the author’s activity, so the interface distinguishes it from an empty list.',
      ],
      [
        'What the cache costs',
        'The page requests data only when the reader approaches the activity panel. The server retains a snapshot for about ten minutes to limit calls to GitHub. A previously public name can remain in that snapshot until refresh, plus upstream delays.',
        'I use this feed only for information already published. If a project required immediate revocation, I would avoid this shared cache design.',
      ],
    ],
    refs: [
      ['github-public.mjs', repo + 'scripts/github-public.mjs'],
      ['github-public.test.mjs', repo + 'scripts/github-public.test.mjs'],
      ['GitHub · Quangverse', '/#github'],
    ],
  },
};
