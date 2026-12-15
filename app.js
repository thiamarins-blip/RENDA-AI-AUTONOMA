(() => {
  const ids = ["revenue", "hours", "km", "fuel", "food", "tolls", "other"];
  const fields = Object.fromEntries(ids.map(id => [id, document.getElementById(id)]));
  const brl = value => new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" }).format(value);
  const number = id => {
    const value = Number(fields[id].value);
    return Number.isFinite(value) && value > 0 ? value : 0;
  };
  const save = () => {
    const data = Object.fromEntries(ids.map(id => [id, fields[id].value]));
    try { localStorage.setItem("rota-no-lucro-v1", JSON.stringify(data)); } catch (_) {}
  };
  const load = () => {
    try {
      const data = JSON.parse(localStorage.getItem("rota-no-lucro-v1") || "{}");
      ids.forEach(id => { if (typeof data[id] === "string") fields[id].value = data[id]; });
    } catch (_) {}
  };
  const calculate = () => {
    const revenue = number("revenue");
    const costs = number("fuel") + number("food") + number("tolls") + number("other");
    const profit = revenue - costs;
    const hours = number("hours");
    const km = number("km");
    document.getElementById("profit").textContent = brl(profit);
    document.getElementById("profit").classList.toggle("negative", profit < 0);
    document.getElementById("out-revenue").textContent = brl(revenue);
    document.getElementById("out-costs").textContent = brl(costs);
    document.getElementById("out-hour").textContent = hours ? brl(profit / hours) : "Não informado";
    document.getElementById("out-km").textContent = km ? brl(profit / km) : "Não informado";
    document.getElementById("result-message").textContent = profit >= 0
      ? "Este é o resultado depois dos custos que você informou. Lembre-se de considerar também a manutenção e o desgaste do veículo."
      : "Atenção: os custos informados passaram da receita. Confira os valores e avalie se essa operação compensou.";
    document.getElementById("results").hidden = false;
    save();
  };
  ids.forEach(id => fields[id].addEventListener("input", save));
  document.getElementById("calculate-button").addEventListener("click", calculate);
  document.getElementById("clear-button").addEventListener("click", () => {
    ids.forEach(id => { fields[id].value = ""; });
    try { localStorage.removeItem("rota-no-lucro-v1"); } catch (_) {}
    document.getElementById("results").hidden = true;
  });
  document.getElementById("share-button").addEventListener("click", async () => {
    const text = [
      "Meu resumo no Rota no Lucro",
      "Receita: " + document.getElementById("out-revenue").textContent,
      "Custos: " + document.getElementById("out-costs").textContent,
      "Lucro estimado: " + document.getElementById("profit").textContent
    ].join("\n");
    if (navigator.share) {
      try { await navigator.share({ title: "Meu resultado — Rota no Lucro", text }); } catch (_) {}
    } else if (navigator.clipboard && navigator.clipboard.writeText) {
      try {
        await navigator.clipboard.writeText(text);
        document.getElementById("share-button").textContent = "Resumo copiado!";
        setTimeout(() => { document.getElementById("share-button").textContent = "Compartilhar resumo"; }, 1800);
      } catch (_) { window.prompt("Copie seu resumo:", text); }
    } else {
      window.prompt("Copie seu resumo:", text);
    }
  });
  load();
})();