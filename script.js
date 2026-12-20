// --- SAVE FOREVER ---
let txs = JSON.parse(localStorage.getItem('bds_history')) || [];
let balance = parseFloat(localStorage.getItem('bds_balance')) || 0;

function saveAll() {
  localStorage.setItem('bds_history', JSON.stringify(txs));
  localStorage.setItem('bds_balance', balance.toString());
  updateBalanceUI();
}

function updateBalanceUI() {
  document.getElementById('bal').innerText = '$' + balance.toFixed(2);
}

// --- MODAL STEPS ---
function openSend() {
  document.getElementById('modal').style.display = 'block';
  nextStep(1);
}
function closeSend() {
  document.getElementById('modal').style.display = 'none';
}
function nextStep(n) {
  document.querySelectorAll('.step').forEach(s => s.classList.remove('active'));
  document.getElementById('step' + n).classList.add('active');
}
function addFunds() {
  let amt = prompt('How much to add?');
  if (amt) { balance += parseFloat(amt); saveAll(); }
}

// --- SEND ---
function confirmSend() {
  let coin = document.getElementById('coin').value;
  let addr = document.getElementById('addr').value;
  let amt = document.getElementById('amt').value;
  let speed = document.getElementById('speed').value;

  if (!addr || !amt) { alert('Put address and amount'); return; }

  let newTx = {
    id: Date.now().toString(),
    coin: coin,
    addr: addr,
    amt: amt,
    speed: speed,
    status: 'Complete', // default na Complete, you fit change am later
    date: new Date().toLocaleString()
  };

  txs.unshift(newTx);
  saveAll();
  renderTx();

  document.getElementById('receipt').innerHTML = `
    <h3>Sent ${coin}</h3>
    <p>Amount: ${amt} ${coin}</p>
    <p>To: ${addr}</p>
    <p>Status: <b>${newTx.status}</b></p>
  `;
  nextStep(5);
}

// --- HISTORY WITH EDITABLE STATUS + DELETE ---
function renderTx() {
  let list = document.getElementById('txList');
  if (txs.length === 0) {
    list.innerHTML = '<span class="muted">No transactions yet.</span>';
    return;
  }
  list.innerHTML = '';
  txs.forEach(tx => {
    list.innerHTML += `
      <div class="card" style="margin-top:10px;">
        <div class="row"><b>Sent ${tx.coin}</b><b>${tx.amt} ${tx.coin}</b></div>
        <div class="muted" style="word-break:break-all;">To: ${tx.addr}</div>
        <div class="muted">${tx.date} | ${tx.speed}</div>

        <label class="muted">Status - Tap to change:</label>
        <select onchange="changeStatus('${tx.id}', this.value)" style="width:100%; margin-top:5px; padding:8px; border-radius:8px;">
          <option value="Complete" ${tx.status==='Complete'?'selected':''}>Complete</option>
          <option value="Pending" ${tx.status==='Pending'?'selected':''}>Pending</option>
          <option value="Declined" ${tx.status==='Declined'?'selected':''}>Declined</option>
        </select>

        <div style="margin-top:8px;">Status: <b>${tx.status}</b></div>
        <button class="btn2" onclick="deleteTx('${tx.id}')" style="margin-top:10px; width:100%;">Delete This Transaction</button>
      </div>
    `;
  });
}

function changeStatus(id, newStatus) {
  txs = txs.map(tx => tx.id === id ? {...tx, status: newStatus} : tx);
  saveAll();
  renderTx();
}

function deleteTx(id) {
  if (confirm('Delete this transaction?')) {
    txs = txs.filter(tx => tx.id !== id);
    saveAll();
    renderTx();
  }
}

function clearAllTx() {
  if (confirm('Delete ALL history forever?')) {
    txs = [];
    saveAll();
    renderTx();
  }
}

// Load on start
updateBalanceUI();
renderTx();