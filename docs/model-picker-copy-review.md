# Model picker copy review

Reuse existing model, group, reasoning, Fast, loading and unavailable labels.
MP-01 through MP-06 were approved on 2026-12-10. The subsequent screenshot
request replaces the visible status copy with an availability strip, removes
MP-02 and shortens the three metric labels as shown below. The values and
windows come from the existing server group detection.

| Placeholder | English | Simplified Chinese |
| --- | --- | --- |
| MP-01 | Recent availability | 最近可用性 |
| MP-03 | First token | 首字 |
| MP-04 | Output speed | 输出速度 |
| MP-05 | Cache rate | 缓存率 |
| MP-06 | No recent data | 暂无近期数据 |

Unknown numeric values use an em dash. MP-01 labels the strip for assistive
technology. Each block exposes its server observation time and percentage
on hover. Existing error/loading labels and MP-06 are tooltip-only. The strip
uses slim 12px bars for the latest 60 server minute buckets, with green for 100%, red for 0%,
orange for partial success and gray for no samples. Metric windows appear on
hover: server-configured cache window and one hour for speed/first token.
