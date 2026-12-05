// Sổ kiểm toán ghi lại sự kiện. Không chặn đường đi của request.
STAGES.push((f) => { f.audited = f.evts * 0.85; });
