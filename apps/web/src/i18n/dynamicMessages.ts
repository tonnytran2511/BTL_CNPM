import { english } from "./english";

const messages: ReadonlyArray<readonly [RegExp, string]> = [
  [
    /^Sức chứa tối đa cấu hình cho Hub là (\d+)\.$/,
    "The configured maximum hub capacity is $1.",
  ],
  [/^Thời lượng tối đa (\d+) phút\.$/, "Maximum duration: $1 min."],
  [
    /^Giảm nhu cầu hoặc số bước; giới hạn tải mô hình (\d+) yêu cầu\.$/,
    "Reduce demand or the number of steps to stay within the model limit of $1 requests.",
  ],
  [
    /^Thời lượng phải chia hết cho bước thời gian; tối đa (\d+) bước\.$/,
    "The duration must be divisible by the time step. Maximum: $1 steps.",
  ],
  [
    /^Nhu cầu kịch bản phải ≥ ban đầu và không vượt ([\d.]+) yêu cầu\/bước\.$/,
    "Scenario demand must be at least baseline demand and no more than $1 requests per step.",
  ],
  [
    /^Còn (\d+) yêu cầu chưa phục vụ; snapshot chưa có Hub khác đủ điều kiện để đề xuất chuyển hướng\. Cần xem xét năng lực và nhu cầu\.$/,
    "$1 requests remain unserved. The snapshot shows no eligible alternative hub. Review capacity and demand.",
  ],
  [
    /^Xóa Hub (.+)\? Chỉ xóa được Hub chưa có dữ liệu liên quan\.$/s,
    "Delete hub $1? Only hubs without associated data can be deleted.",
  ],
];

export function translateDynamicMessage(source: string): string {
  const recommendation =
    /^Kịch bản còn (\d+) yêu cầu chưa được phục vụ\. Snapshot ghi nhận tối đa (\d+) tài nguyên có thể xem xét với Hub (.+); chưa tính thời gian di chuyển hoặc giữ tài nguyên\.$/s.exec(
      source,
    );
  if (recommendation) {
    const [, requests, resources, hubName] = recommendation;
    return `The scenario has ${requests} unserved requests. The snapshot shows up to ${resources} resources to consider at ${english.get(hubName) ?? hubName}. The model excludes travel time and resource reservations.`;
  }
  for (const [pattern, translated] of messages) {
    if (pattern.test(source)) return source.replace(pattern, translated);
  }
  return source;
}
