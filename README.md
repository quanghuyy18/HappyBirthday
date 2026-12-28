# Happy Birthday 🍵

Mở PowerShell trong thư mục chứa Birthday.sln. Nếu dùng ZIP, giải nén vào Documents\workspace một lần, vì gói đã có thư mục Happy Birthday.

## Sửa thiệp

Trong Web/wwwroot/index.html tìm SỬA LỜI CHÚC TẠI ĐÂY, sửa chữ trong h2 và p, Ctrl+S rồi Ctrl+F5. Chỉ HTML quyết định thiệp hiển thị. NoiDungSinhNhat.json vẫn cấu hình tên, tuổi và quà. Giữ các trường thiệp cũ để tương thích API.

Khi publish, tự sao lưu và chuyển tệp JSON riêng vì tệp này được loại khỏi Git. Đặt BirthdayContent thành đường dẫn tuyệt đối tới tệp trong thư mục bền vững ngoài wwwroot, cho tiến trình quyền đọc và ghi bản dự phòng. Cấu hình BirthdayDb tới SQLite bền vững. Không chia sẻ tệp cấu hình hay bản dự phòng vì có quà.

## Chạy tại máy

Khuyến nghị .NET 10 LTS SDK với MSBuild 18 trở lên (net10.0 và EF Core 10). Máy phát triển có SDK 9.0.313 nên có cấu hình tương thích net9.0 và EF Core 9.0.23 để chạy thử cục bộ. Nên nâng cấp lên LTS trước khi đưa vào sử dụng trên mạng. Không cần Node để chạy web.

    dotnet restore
    dotnet build
    .\Start.ps1

Nhập mật khẩu riêng, ngẫu nhiên, ít nhất 16 ký tự khi được nhắc. Enter để khóa quản trị. Mật khẩu chỉ áp dụng cho tiến trình hiện tại. Nếu máy chặn script, có thể chạy các dòng sau trong PowerShell.

    $s = Read-Host 'Mat khau quan tri' -AsSecureString
    $env:BirthdayPassword = [System.Net.NetworkCredential]::new('', $s).Password
    dotnet run --project Web --urls http://127.0.0.1:5188
    Remove-Item Env:BirthdayPassword

- Vào http://127.0.0.1:5188/admin.html để đăng nhập, xem điều ước. Cập nhật hộp thư để đọc điều ước. Cookie Strict có thời hạn 30 phút, khởi động lại sẽ vô hiệu hóa phiên cũ.
- Mở http://127.0.0.1:5188/ hoặc tải lại để nhận thay đổi. Không mở trực tiếp index.html. Ctrl+C để dừng.
- Mặc định chỉ nghe trên máy này. Điện thoại cần một địa chỉ HTTPS có chứng chỉ được thiết bị tin cậy để dùng micro. Chưa thiết lập tên miền hoặc triển khai. Khi vận hành cần HTTPS, hạn chế host, bảo vệ máy chủ và cấu hình IP proxy tin cậy nếu có proxy.

## Dữ liệu và kiến trúc

Domain định nghĩa Party, Wish. Application chứa PartyService, kiểm tra đầu vào và giao diện IStore. Infrastructure dùng EF Core. Web ghép các dịch vụ, phục vụ HTML, SVG, CSS, JS và API cùng nguồn.

SQLite tự tạo bằng EnsureCreated trong %LOCALAPPDATA%\BirthdayMatcha\party.db ở lần đầu chạy. Có thể đặt BirthdayDb thành đường dẫn tuyệt đối đến tệp mới trong thư mục riêng đã tồn tại. Không đặt DB bên trong wwwroot. Dừng máy chủ trước khi sao lưu DB và các tệp phụ. Seed tại Domain/Party.cs chỉ áp dụng khi bảng trống. Nội dung hiển thị ưu tiên tệp JSON. EnsureCreated không nâng cấp schema cũ.

Nếu chuyển SQL Server, thêm Microsoft.EntityFrameworkCore.SqlServer cùng phiên bản EF vào Infrastructure, thay UseSqlite bằng UseSqlServer(builder.Configuration.GetConnectionString("Birthday")), truyền ConnectionStrings__Birthday qua kho bí mật hoặc môi trường. Dùng DB trống riêng với quyền tạo bảng. Việc di chuyển dữ liệu cần thực hiện riêng. Nên chuyển sang migrations trước khi triển khai lâu dài.

## API

Các lệnh ghi cần header X-Party bằng 1 và JSON khi có nội dung. Không bật CORS. Không đưa mật khẩu vào mã nguồn.

- GET /api/room trả name, age, cards. POST /api/gift nhận box từ 1 đến 3, lưu lựa chọn đầu tiên cho bữa tiệc và trả 204, không trả tên quà. Trình duyệt nhớ hộp đã chọn trong localStorage.
- POST /api/wishes nhận text tối đa 800 ký tự. Không có GET công khai. POST /api/login nhận text là mật khẩu. Mỗi tuyến giới hạn 5 lần/phút/IP.
- GET /api/admin/ trả wishes sau đăng nhập. POST /api/admin/logout kết thúc phiên.

## Âm thanh và kiểm thử

Nhạc piano tổng hợp Web Audio giữ từ bản demo. Để thay, đặt tệp tự sáng tác hoặc được phép dùng trong Web/wwwroot, dùng Audio('/piano.mp3') lặp trong startMusic, gọi pause trong stopMusic và thay setMusicVolume cho phù hợp. Giữ lần phát đầu khi trình duyệt cho phép. Đồ họa SVG nằm trong index.html.

Sau khi ước xong, trình duyệt có thể hỏi quyền. Máy đo mức âm trong 400 ms đầu, sau đó hãy thổi. Không lưu hoặc gửi âm thanh. Tắt nến bằng chạm nếu cần. Micro dừng khi hoàn tất, chuyển nền hoặc sau khoảng 20 giây phân tích.

Kiểm thử tự động trên Windows có Edge và Node 22 sau khi build Debug, dùng cổng 51837, mật khẩu ngẫu nhiên và DB thử trong .tests.

    npm install --prefix .tests playwright-core --no-audit --no-fund
    node check.cjs

Kiểm tra thủ công thêm trên điện thoại trong cả phòng yên tĩnh và có tiếng nền. Thử từ chối quyền, thổi nhẹ sau khi cấp quyền, tắt nhạc, vuốt hai phía, cuộn thiệp, lưu điều ước, khởi động lại máy chủ và xem lại trong admin. Kiểm tra chọn bất kỳ hộp nào sẽ khóa cả ba cho đến khi chơi lại.
## Nguồn piano sau khi thổi nến

Mildred J. Hill, Good-Morning to All, Song Stories for the Kindergarten (1893), trang 3, phạm vi công cộng. [Bản in đối chiếu](https://commons.wikimedia.org/wiki/File:GoodMorningToAll_1893_song.jpg). Giai điệu nhịp 3/4 giữ nốt lấy đà đơn của bản in, phần đệm rải nhẹ và tiếng piano tổng hợp trực tiếp bằng Web Audio. Không tải bản thu ngoài.
