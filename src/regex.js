onmessage = ({ data: [s, p, f] }) => {
  try {
    let r = new RegExp(p, f);
    postMessage((s.match(r) || []).join("\n") || "Tidak ada hasil");
  } catch {
    postMessage("Pola atau flags tidak valid");
  }
};
