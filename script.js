let txs = JSON.parse(localStorage.getItem('bds_history')) || [];
let balance = parseFloat(localStorage.getItem('bds_balance')) || 0;

// 1 BTC = $115,000 - change this price if you want
let BTC_PRICE = 115000;

function saveAll() {
  localStorage.setItem('bds_history', JSON.stringify(txs));
  localStorage.setItem('bds_balance', balance.toString());
  document.getElementById('bal').innerText = '$' + balance.toFixed(2);
  // FIX: BTC amount from USD balance
  let btcAmount = balance / BTC_PRICE;
  document.getElementById('assetBal').innerText = 'BTC ' + btcAmount.toFixed(5) + ' | USDT 0.0';
}

function openSend() { document.getElementById('modal').style.display = 'block'; nextStep(1); }
function closeSend() { document.getElementById('modal').style.display = 'none'; }
function nextStep(n) { document.querySelectorAll('.step').forEach(s => s.classList.remove('active')); document.getElementById('step' + n).classList.add('active'); }
function addFunds() { let amt = prompt('How much to add?'); if (amt) { balance += parseFloat(amt); saveAll(); } }

function confirmSend() {
  let coin = document.getElementById('coin').value;
  let addr = document.getElementById('addr').value;
  let amt = document.getElementById('amt').value;
  let speed = document.getElementById('speed').value;
  if (!addr || !amt) { alert('Put address and amount'); return; }
  let newTx = { id: Date.now().toString(), coin: coin, addr: addr, amt: amt, speed: speed, status: 'Complete', date: new Date().toLocaleString() };
  txs.unshift(newTx);
  saveAll();
  renderTx();
  document.getElementById('receipt').innerHTML = `
    <div class="receipt-box">
      <div class="bds-top">BDS</div><div class="receipt-dot"></div>
      <div class="you-paid">You paid</div>
      <div class="receipt-addr">${addr}</div>
      <div class="receipt-amount">$${parseFloat(amt).toLocaleString('en-US', {minimumFractionDigits: 2})}</div>
      <div class="receipt-meta">${coin} • ${speed}</div>
      <div class="receipt-id">BDS-${Math.random().toString(36).slice(2,9).toUpperCase()} • ${new Date().toLocaleString()}</div>
    </div>`;
  nextStep(5);
}

// FIX: Show first + last of wallet like bc1q...a3f9
function shortAddr(addr) {
  if (!addr || addr.length < 10) return addr;
  return addr.slice(0, 5) + '...' + addr.slice(-4);
}

function renderTx() {
  let list = document.getElementById('txList');
  if (txs.length === 0) { list.innerHTML = '<span class="muted">No transactions yet.</span>'; return; }
  list.innerHTML = '';
  txs.forEach(tx => {
    list.innerHTML += `
      <div class="tx" onclick="openTxDetails('${tx.id}')">
        <div class="row"><b>Sent ${tx.coin}</b><b>$${parseFloat(tx.amt).toLocaleString()}</b></div>
        <div class="muted">To: ${shortAddr(tx.addr)}</div>
        <div class="muted">${tx.date} • ${tx.speed}</div>
        <div class="tag ${tx.status}">${tx.status}</div>
      </div>`;
  });
}

function openTxDetails(id) {
  let tx = txs.find(t => t.id === id);
  if (!tx) return;
  document.getElementById('txModal').style.display = 'block';
  document.getElementById('txDetails').innerHTML = `
    <div class="receipt-box">
      <div class="bds-top">BDS</div><div class="receipt-dot"></div>
      <div class="you-paid">You paid</div>
      <div class="receipt-addr">${tx.addr}</div>
      <div class="receipt-amount">$${parseFloat(tx.amt).toLocaleString('en-US', {minimumFractionDigits: 2})}</div>
      <div class="receipt-meta">${tx.coin} • ${tx.speed}</div>
      <div class="receipt-id">${tx.date}</div>
    </div>
    <label>Status - Change here</label>
    <select class="tx-status-select" onchange="changeStatus('${tx.id}', this.value); openTxDetails('${tx.id}')">
      <option value="Complete" ${tx.status==='Complete'?'selected':''}>Complete</option>
      <option value="Pending" ${tx.status==='Pending'?'selected':''}>Pending</option>
      <option value="Declined" ${tx.status==='Declined'?'selected':''}>Declined</option>
    </select>
    <button class="delete-tx-btn" onclick="deleteTx('${tx.id}'); closeTxDetails()">Delete This Transaction</button>`;
}
function closeTxDetails() { document.getElementById('txModal').style.display = 'none'; }
function changeStatus(id, newStatus) { txs = txs.map(tx => tx.id === id ? {...tx, status: newStatus} : tx); saveAll(); renderTx(); }
function deleteTx(id) { if (confirm('Delete this transaction?')) { txs = txs.filter(tx => tx.id !== id); saveAll(); renderTx(); } }
function clearAllTx() { if (confirm('Delete ALL history forever?')) { txs = []; saveAll(); renderTx(); } }

saveAll();
renderTx();