# Thư viện câu đố hình ảnh

Nội dung game được chia thành hai thư mục:

```text
src/content/games/
  images/
    1.png
    2.webp
    3.jpg
  keywords/
    1.json
    2.json
    3.json
```

Tên file là ID dùng để ghép ảnh với keyword. Ví dụ `images/2.webp` sẽ được ghép với `keywords/2.json`.

Ảnh hỗ trợ các đuôi:

- `.png`
- `.jpg`
- `.jpeg`
- `.webp`
- `.avif`
- `.gif`

Mỗi ID chỉ được có một ảnh. Không đặt đồng thời `1.png` và `1.webp`.

Schema của mỗi file JSON:

```json
{
  "real_keywords": ["từ đúng 1", "từ đúng 2"],
  "noise_keywords": ["từ nhiễu 1", "từ nhiễu 2"]
}
```

Không đặt một từ đồng thời trong cả hai danh sách. Web tự trộn từ và lấy số đáp án cần chọn từ số phần tử trong `real_keywords`.

Khi build, web tự tìm tất cả file JSON hợp lệ và chọn ngẫu nhiên một câu đố cho mỗi lượt mới. Khi có ít nhất hai câu đố, web không chọn lại ngay câu vừa chơi.

## Prompt va anh mau

Prompt mac dinh nam trong:

```text
src/content/prompts/prompts.json
src/content/prompts/images/<prompt-id>/preview/
src/content/prompts/images/<prompt-id>/reference/
```

- `preview/`: anh hien thi cho nguoi dung o man chon prompt.
- `reference/`: anh gui kem prompt toi Nano Banana.

Vi du prompt co id `portal-zero` thi dat anh nhu sau:

```text
src/content/prompts/images/portal-zero/preview/1.png
src/content/prompts/images/portal-zero/reference/1.png
```

Nhung file nay nam trong repo nen co the commit va push len GitHub.
