# Bằng chứng rà soát T27 (Claude, 07/12/2026, chỉ đọc)

Không có file nào của repo bị sửa, push hay mở PR. Mọi lần chạy diễn ra trong container Linux của Claude, trên bản clone public của https://github.com/tonnytran2511/BTL_CNPM.

## Môi trường

Linux 6.18 x86_64, 4 CPU, Node v22.23.5, npm 10.9.9. Chạy dưới user `tester` không phải root, vì embedded-postgres từ chối chạy bằng root.

## Commit / tree

| Bộ log                         | HEAD                                                                | tree                                     | parents                      |
| ------------------------------ | ------------------------------------------------------------------- | ---------------------------------------- | ---------------------------- |
| `t27-727129b/`                 | 727129b2bf78d81ed5029263188da42fad4c3d41                            | 120083ca0c3690e1852a7be601c02540723548dc | 3478f56                      |
| `merged-main-0033d21+727129b/` | 4173c2cc9b6f085f34d7fa2ecfca1f2c70049edd (merge cục bộ, không push) | b7593e36155752c890fc0e26ad8894f4c63041a2 | 0033d21cb7aa…, 727129b2bf78… |

Hash của merge commit phụ thuộc tên và thời gian người tạo merge. Hãy so sánh bằng **tree hash**, vì tree hash là tất định.

## Tái lập

```bash
git clone https://github.com/tonnytran2511/BTL_CNPM.git && cd BTL_CNPM
git checkout -B review-merge 0033d21 && git merge --no-edit 727129b
git rev-parse HEAD^{tree}        # phải ra b7593e36155752c890fc0e26ad8894f4c63041a2
# chạy dưới user không phải root:
bash scripts/repro.sh "$PWD" /path/to/out   # (script trong thư mục scripts/ của gói này)
```

`repro.sh` chạy lần lượt: `npm ci`, `npm run setup:env`, `npm run format:check`, `npm test`, `node --test tests/*.test.mjs` (không giới hạn concurrency). Sau đó đếm thư mục `/tmp/emobility-*` và tiến trình postgres còn sót lại. Exit code của từng bước nằm trong `00-summary.txt`.

## Kết quả (exit code)

- 727129b: ci 0, setup 0, format 0, `npm test` 0 (API 140/140, web 62/62), chạy không giới hạn 0 (140/140). Không còn thư mục hay tiến trình sót lại.
- main+727129b: ci 0, setup 0, format 0, `npm test` 0 (API 142/142, web 63/63), chạy không giới hạn 0 (142/142). Không còn thư mục hay tiến trình sót lại.

## Checksum evidence

File `06-evidence-checksums.txt` được tạo bởi `scripts/checksums.sh <repo> 727129b`. Cả 11 hash trong `validation.json` đều khớp với nội dung blob Git sau khi đổi sang CRLF, và không khớp với blob LF lưu trong Git (blob không có byte CR nào). Nghĩa là nội dung không bị thay đổi, chỉ khác ký tự xuống dòng. Không cần và không nên thay evidence gốc.

## Ví dụ IT-36 fail

- `07-it36-decoy.patch`: thêm 6 dòng **chỉ trong bản scratch** (không đưa vào repo). Bản vá tạo một Hub active có id `00000000-0000-4000-8000-000000000000` và một xe đủ điều kiện, ngay trước lần chạy simulation của IT-36.
- `07-it36-decoy-run.log`: lệnh `node --test tests/foundation.test.mjs` cho exit 1. Assertion `advice.sourceHubId === source` (dòng 315 gốc, tức 321 sau khi vá) fail: expected `00000000-0000-4000-8000-fc6289c28610`, actual `00000000-0000-4000-8000-000000000000`.

## Giới hạn

Không chạy trên Windows hay macOS. Mỗi cấu hình chỉ chạy 1 lần, nên chưa đủ để kết luận không còn flaky. Không xem được CI hay PR trên GitHub vì repo chưa được gắn vào phiên này.
