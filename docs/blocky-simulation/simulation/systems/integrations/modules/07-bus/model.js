// Sự kiện công bố ra NATS. GIẢ ĐỊNH: 0.6 sự kiện mỗi đơn vị việc.
STAGES.push((f) => { f.evts = f.work * 0.6; });
