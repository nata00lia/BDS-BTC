let balance = 0;
let txs = [];

function addFunds() {
  let a = prompt("Enter amount to add:");

  if (a === null || a.trim() === "") return;

  let n = Number(a);

  if (!Number.isFinite(n) || n <= 0) {
    alert("Enter a valid amount.");
    return;
  }

  balance += n;

  document.getElementById("bal").innerText =
    "$" + balance.toLocaleString("en-US", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    });

  document.getElementById("assetBal").innerText =
    "Balance: $" + balance.toLocaleString("en-US", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    });
}

function openSend() {
  document.getElementById("modal").style.display = "flex";
  nextStep(1);
}

function closeSend() {
  document.getElementById("modal").style.display = "none";
}

function nextStep(s) {
  document.querySelectorAll(".step").forEach(el =>
    el.classList.remove("active")
  );

  document.getElementById("step" + s).classList.add("active");
}

function confirmSend() {
  let coin = document.getElementById("coin").value;
  let addr = document.getElementById("addr").value.trim();
  let amt = Number(document.getElementById("amt").value);
  let speed = document.getElementById("speed").value;

  if (!addr) {
    alert("Enter a Bitcoin wallet address.");
    return;
  }

  if (!Number.isFinite(amt) || amt <= 0) {
    alert("Enter a valid amount.");
    return;
  }

  if (amt > balance) {
    alert("Insufficient balance.");
    return;
  }

  balance -= amt;

  let id = "BDS-" +
    Math.random().toString(36).substring(2, 11).toUpperCase();

  let transaction = {
    coin,
    addr,
    amt,
    speed,
    id,
    time: new Date().toLocaleString()
  };

  txs.unshift(transaction);

  document.getElementById("bal").innerText =
    "$" + balance.toLocaleString("en-US", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    });

  document.getElementById("assetBal").innerText =
    "Balance: $" + balance.toLocaleString("en-US", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    });

  // Payment receipt
  document.getElementById("receipt").innerHTML = `
    <div style="
      background:#000;
      color:#fff;
      text-align:center;
      padding:50px 20px;
      border-radius:20px;
      font-family:Arial;
    ">

      <div style="
        font-weight:900;
        font-size:20px;
        letter-spacing:3px;
        margin-bottom:40px;
      ">BDS</div>

      <div style="
        width:14px;
        height:14px;
        background:#3b82f6;
        border-radius:50%;
        margin:0 auto 25px auto;
      "></div>

      <div style="
        font-size:18px;
        color:#ccc;
        margin-bottom:6px;
      ">You paid</div>

      <div style="
        font-size:13px;
        color:#888;
        word-break:break-all;
        margin:0 20px 25px 20px;
      ">${escapeHTML(addr)}</div>

      <div style="
        font-size:42px;
        font-weight:800;
        margin-bottom:12px;
      ">$${amt.toLocaleString("en-US", {
        minimumFractionDigits:2,
        maximumFractionDigits:2
      })}</div>

      <div style="
        font-size:12px;
        color:#555;
        margin-bottom:8px;
      ">${escapeHTML(coin)} • ${escapeHTML(speed)}</div>

      <div style="
        font-size:10px;
        color:#444;
        margin-top:30px;
      ">${id} • ${transaction.time}</div>

    </div>
  `;

  // Transaction history
  let html = "";

  txs.forEach(t => {
    html += `
      <div class="tx">
        <div>
          <b>${escapeHTML(t.coin)}</b>
          $${t.amt.toLocaleString("en-US", {
            minimumFractionDigits:2,
            maximumFractionDigits:2
          })}
          → ${escapeHTML(t.addr.slice(0,20))}...

          <div class="muted">
            ${escapeHTML(t.time)} - ${escapeHTML(t.speed)}
          </div>
        </div>

        <div class="tag">COMPLETED</div>
      </div>
    `;
  });

  document.getElementById("txList").innerHTML = html;

  nextStep(5);
}

function escapeHTML(value) {
  return String(value).replace(/[&<>"']/g, char => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;"
  })[char]);
}