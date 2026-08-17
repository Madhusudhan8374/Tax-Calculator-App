document.addEventListener("DOMContentLoaded", () => {
  const form = document.getElementById("taxForm");
  const resultDiv = document.getElementById("result");
  const ctxBar = document.getElementById("taxChart").getContext("2d");
  const ctxPie = document.getElementById("pieChart").getContext("2d");
  const toggleBtn = document.getElementById("toggleTheme");
  const exportBtn = document.getElementById("exportPDF");
  const historyTable = document.querySelector("#historyTable tbody");

  let chartBar, chartPie;

  // Dark Mode with memory
  if (localStorage.getItem("theme") === "dark") document.body.classList.add("dark");
  toggleBtn.onclick = () => {
    document.body.classList.toggle("dark");
    localStorage.setItem("theme", document.body.classList.contains("dark") ? "dark" : "light");
  };

  form.onsubmit = e => {
    e.preventDefault();
    let income = parseFloat(document.getElementById("income").value);
    let regime = document.querySelector("input[name='regime']:checked").value;
    let tax = 0, breakdown = "";

    // Old Regime slabs
    if (regime === "old") {
      if (income > 300000) { let s = Math.min(income-300000,300000)*0.05; tax+=s; breakdown+=`5%: ₹${s.toFixed(2)}<br>`; }
      if (income > 600000) { let s = Math.min(income-600000,300000)*0.10; tax+=s; breakdown+=`10%: ₹${s.toFixed(2)}<br>`; }
      if (income > 900000) { let s = Math.min(income-900000,300000)*0.15; tax+=s; breakdown+=`15%: ₹${s.toFixed(2)}<br>`; }
      if (income > 1200000){ let s = Math.min(income-1200000,300000)*0.20; tax+=s; breakdown+=`20%: ₹${s.toFixed(2)}<br>`; }
      if (income > 1500000){ let s = (income-1500000)*0.30; tax+=s; breakdown+=`30%: ₹${s.toFixed(2)}<br>`; }
    }
    // New Regime slabs
    else {
      if (income > 250000) { let s = Math.min(income-250000,250000)*0.05; tax+=s; breakdown+=`5% (New): ₹${s.toFixed(2)}<br>`; }
      if (income > 500000) { let s = Math.min(income-500000,250000)*0.10; tax+=s; breakdown+=`10% (New): ₹${s.toFixed(2)}<br>`; }
      if (income > 750000) { let s = Math.min(income-750000,250000)*0.15; tax+=s; breakdown+=`15% (New): ₹${s.toFixed(2)}<br>`; }
      if (income > 1000000){ let s = Math.min(income-1000000,250000)*0.20; tax+=s; breakdown+=`20% (New): ₹${s.toFixed(2)}<br>`; }
      if (income > 1250000){ let s = Math.min(income-1250000,250000)*0.25; tax+=s; breakdown+=`25% (New): ₹${s.toFixed(2)}<br>`; }
      if (income > 1500000){ let s = (income-1500000)*0.30; tax+=s; breakdown+=`30% (New): ₹${s.toFixed(2)}<br>`; }
    }

    let netIncome = income - tax;
    resultDiv.innerHTML = `<strong>Total Tax:</strong> ₹${tax.toFixed(2)}<br>
      <strong>Net Income:</strong> ₹${netIncome.toFixed(2)}<br><br>
      <strong>Breakdown:</strong><br>${breakdown}`;

    if (income > 500000 && income < 1000000) resultDiv.innerHTML += `<br>💡 ELSS/PPF can save tax.`;
    if (income >= 1000000) resultDiv.innerHTML += `<br>💡 Consider NPS for deductions.`;

    // Bar Chart
    if (chartBar) chartBar.destroy();
    chartBar = new Chart(ctxBar,{type:'bar',data:{labels:['Gross','Tax','Net'],
      datasets:[{data:[income,tax,netIncome],backgroundColor:['#1E90FF','#FF4500','#32CD32']}]},
      options:{plugins:{legend:{display:false},title:{display:true,text:'Income vs Tax vs Net'}}}});

    // Pie Chart
    if (chartPie) chartPie.destroy();
    chartPie = new Chart(ctxPie,{type:'pie',data:{labels:['Tax','Net'],
      datasets:[{data:[tax,netIncome],backgroundColor:['#FF4500','#32CD32']}]},
      options:{plugins:{title:{display:true,text:'Tax vs Net Distribution'}}}});

    // History
    historyTable.innerHTML += `<tr><td>₹${income}</td><td>₹${tax.toFixed(2)}</td><td>₹${netIncome.toFixed(2)}</td></tr>`;

    // PDF Export
    exportBtn.onclick = () => {
      const { jsPDF } = window.jspdf;
      const doc = new jsPDF();
      doc.text("Income Tax Report",20,20);
      doc.text(`Gross: ₹${income}`,20,40);
      doc.text(`Tax: ₹${tax.toFixed(2)}`,20,50);
      doc.text(`Net: ₹${netIncome.toFixed(2)}`,20,60);
      doc.text("Breakdown:",20,80);
      breakdown.replace(/<br>/g,"\n").split("\n").forEach((line,i)=>{if(line.trim())doc.text(line,20,90+i*10);});
      doc.save("Tax_Report.pdf");
    };
  };
});


