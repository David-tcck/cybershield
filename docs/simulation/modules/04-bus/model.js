// Tầng mô hình: trần ghi của cụm Kafka → chia vào partition theo khóa.
// Kafka giữ message trên đĩa: worker chậm thì LAG tăng (alert trễ), không mất dữ liệu. Chỉ khi vượt trần ghi của cụm thì Alloy mới phải bỏ log.
Object.assign(P, { brokers: 3, parts: 12, subkey: false });
const BROKER_CAP = 50000;     // dòng log/giây mỗi broker (giả định thiết kế, chưa đo)

RESETS.push(() => { S.rawQ = new Float64Array(P.parts); });

STAGES.push(function stageBus(f) {
  f.capKafka = P.brokers * BROKER_CAP;
  f.kafkaFull = f.rest > f.capKafka;
  const valid = Math.min(f.rest, f.capKafka);
  f.drop += f.rest - valid;                                      // Alloy bỏ phần Kafka không nhận kịp
  f.rest = f.acc = valid;
  const hot = P.subkey ? 0 : f.hotShare;                         // khóa tenant + IP trải tenant ồn ào ra nhiều partition
  const each = valid * (1 - hot) / P.parts;
  f.hotPart = each + valid * hot;                                // lưu lượng vào partition nóng nhất
  for (let i = 0; i < P.parts; i++) S.rawQ[i] += (each + (i === 0 ? valid * hot : 0)) * f.dt;
});
