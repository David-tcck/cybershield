// Sự kiện công bố ra NATS. GIẢ ĐỊNH: 1.4 sự kiện mỗi đơn vị việc.
STAGES.push((f) => { f.evts = f.work * 1.4; });
