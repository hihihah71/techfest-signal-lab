# Prompt content

Prompt mac dinh cua web nam trong folder nay de co the commit len GitHub.

```text
src/content/prompts/
  prompts.json
  images/
    signal-rider/
      preview/
        1.png
      reference/
        1.png
        2.webp
```

Trong `prompts.json`, moi prompt can co `id`, `title`, `description`, `minScore`, `prompt`.

Anh preview:
- Dat trong `images/<prompt-id>/preview/`.
- Chi hien thi cho nguoi dung o man chon prompt.
- Khong gui cho AI.

Anh reference:
- Dat trong `images/<prompt-id>/reference/`.
- Duoc gui kem chan dung nguoi choi toi Nano Banana.
- Nen de toi da 13 anh moi prompt, vi chan dung nguoi choi la anh input dau tien.

Web tu tim anh theo `id` cua prompt, nen folder phai trung voi `id`.
