# Deploy Happy Birthday lên Railway

Railway chạy được ASP.NET Core. Gắn volume bền vững để các điều ước và lựa chọn quà trong SQLite vẫn còn sau khi ứng dụng khởi động lại hoặc deploy lại.

## 1. Tạo dịch vụ từ GitHub

1. Đăng nhập Railway và tạo project mới.
2. Chọn **Deploy from GitHub repo**, kết nối GitHub nếu được hỏi, rồi chọn `quanghuyy18/HappyBirthday` và nhánh `main`.
3. Railway tự nhận `Dockerfile` ở thư mục gốc và build dịch vụ.

## 2. Bật lưu dữ liệu bền vững

Trong phần **Volumes** của service, tạo volume và mount vào:

```text
/data
```

Trong **Variables**, đặt:

```text
BirthdayDb=/data/party.db
```

Volume phải được gắn vào đúng service chạy ứng dụng. Nếu không có volume, dữ liệu SQLite có thể mất khi container được thay thế.

## 3. Đặt mật khẩu admin

Trong **Variables**, thêm `BirthdayPassword` với mật khẩu riêng dài ít nhất 16 ký tự. Tạo mật khẩu ngẫu nhiên và chỉ nhập trực tiếp trong Railway; không đưa mật khẩu vào GitHub, file source hoặc chat.

Sau deploy, trang quản trị ở `https://<domain-Railway>/admin.html`. Chỉ dùng mật khẩu đó tại trang này. Điều ước chỉ được liệt kê sau khi đăng nhập admin; API không cung cấp danh sách công khai.

## 4. Thêm nội dung/quà riêng tư (nếu cần)

Không commit `NoiDungSinhNhat.json` vì file có thể chứa món quà bí mật. Nếu muốn dùng file riêng trên Railway, đặt file đó trong volume tại `/data/NoiDungSinhNhat.json`, rồi thêm biến:

```text
BirthdayContent=/data/NoiDungSinhNhat.json
```

Giữ file này trong vùng lưu trữ riêng, không đưa vào repo công khai. Nếu chưa cấu hình file, ứng dụng dùng dữ liệu mẫu trong source/SQLite.

## 5. Lấy link website

Trong phần **Networking** của service, chọn tạo public domain. Chờ trạng thái deploy thành công rồi mở domain đó. Trang chính là `/`; admin là `/admin.html`.

Mỗi điều ước gửi sau deploy được lưu trong SQLite trên volume và Quang có thể đọc ở trang admin. Database trên máy Windows không được tự chuyển lên Railway; deploy mới bắt đầu với database trống trên volume.
