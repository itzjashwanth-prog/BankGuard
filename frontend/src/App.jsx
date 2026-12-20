
import { useEffect, useState } from "react";
import "./App.css";

const API = "http://localhost:5000/api";

function App() {
  const [user, setUser] = useState(
    JSON.parse(localStorage.getItem("user") || "null")
  );
  const [token, setToken] = useState(localStorage.getItem("token") || "");
  const [isRegister, setIsRegister] = useState(false);
  const [form, setForm] = useState({
    name: "", email: "", password: ""
  });
  const [recipientAccount, setRecipientAccount] = useState("");
  const [amount, setAmount] = useState("");
  const [transactions, setTransactions] = useState([]);
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  const headers = {
    "Content-Type": "application/json",
    Authorization: `Bearer ${token}`
  };

  const loadTransactions = async () => {
    if (!token) return;
    try {
      const response = await fetch(`${API}/transactions`, { headers });
      if (response.ok) setTransactions(await response.json());
    } catch {
      setMessage("Unable to load transactions.");
    }
  };

  useEffect(() => {
    if (token) loadTransactions();
  }, [token]);

  const handleAuth = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage("");

    try {
      const endpoint = isRegister ? "register" : "login";
      const response = await fetch(`${API}/auth/${endpoint}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form)
      });

      const data = await response.json();
      if (!response.ok) throw new Error(data.message || "Request failed");

      localStorage.setItem("token", data.token);
      localStorage.setItem("user", JSON.stringify(data.user));
      setToken(data.token);
      setUser(data.user);
      setMessage(data.message);
    } catch (error) {
      setMessage(error.message);
    } finally {
      setLoading(false);
    }
  };

  const handleTransfer = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage("");

    try {
      const response = await fetch(`${API}/transactions/transfer`, {
        method: "POST",
        headers,
        body: JSON.stringify({
          recipientAccount,
          amount: Number(amount)
        })
      });

      const data = await response.json();
      if (!response.ok) throw new Error(data.message);

      setMessage(data.message);
      setRecipientAccount("");
      setAmount("");
      await loadTransactions();

      // Refresh the sender's balance from the database.
      const refreshed = await fetch(`${API}/transactions`, { headers });
      if (refreshed.ok) setTransactions(await refreshed.json());
    } catch (error) {
      setMessage(error.message || "Transfer failed");
    } finally {
      setLoading(false);
    }
  };

  const logout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    setToken("");
    setUser(null);
    setTransactions([]);
    setMessage("");
  };

  if (!token || !user) {
    return (
      <main className="auth-page">
        <section className="auth-card">
          <div className="brand">◈ BankGuard</div>
          <p className="eyebrow">SMART BANKING SECURITY</p>
          <h1>{isRegister ? "Create your account" : "Welcome back"}</h1>
          <p className="muted">
            Secure transfers. Smarter transaction monitoring.
          </p>

          <form onSubmit={handleAuth}>
            {isRegister && (
              <label>
                Full name
                <input required value={form.name}
                  onChange={e => setForm({...form, name: e.target.value})}
                  placeholder="Your name" />
              </label>
            )}
            <label>
              Email address
              <input required type="email" value={form.email}
                onChange={e => setForm({...form, email: e.target.value})}
                placeholder="you@example.com" />
            </label>
            <label>
              Password
              <input required type="password" minLength="8"
                value={form.password}
                onChange={e => setForm({...form, password: e.target.value})}
                placeholder="At least 8 characters" />
            </label>
            <button disabled={loading}>
              {loading ? "Please wait..." : isRegister ? "Create account" : "Sign in"}
            </button>
          </form>

          {message && <p className="notice">{message}</p>}
          <p className="switch">
            {isRegister ? "Already registered?" : "New to BankGuard?"}
            <button className="link-button" onClick={() => {
              setIsRegister(!isRegister);
              setMessage("");
            }}>
              {isRegister ? " Sign in" : " Create account"}
            </button>
          </p>
        </section>
      </main>
    );
  }

  return (
    <main className="dashboard">
      <header className="topbar">
        <div className="brand">◈ BankGuard</div>
        <div className="top-actions">
          <span>{user.name}</span>
          <button className="logout" onClick={logout}>Log out</button>
        </div>
      </header>

      <section className="welcome">
        <p className="eyebrow">YOUR BANKING OVERVIEW</p>
        <h1>Hello, {user.name} 👋</h1>
        <p className="muted">Here's what's happening with your account.</p>
      </section>

      <section className="balance-card">
        <p>ACCOUNT NUMBER</p>
        <h3>{user.accountNumber}</h3>
        <p className="balance-label">Demo account balance</p>
        <h1>₹{Number(user.balance).toLocaleString("en-IN")}</h1>
        <small>Simulated balance · Not real money</small>
      </section>

      {message && <div className="notice">{message}</div>}

      <section className="content-grid">
        <div className="panel">
          <p className="eyebrow">MONEY TRANSFER</p>
          <h2>Send money</h2>
          <form onSubmit={handleTransfer}>
            <label>
              Recipient account number
              <input required value={recipientAccount}
                onChange={e => setRecipientAccount(e.target.value)}
                placeholder="Enter recipient account number" />
            </label>
            <label>
              Amount (₹)
              <input required type="number" min="1" max="1000000"
                value={amount}
                onChange={e => setAmount(e.target.value)}
                placeholder="Enter amount" />
            </label>
            <button disabled={loading}>
              {loading ? "Processing..." : "Transfer securely"}
            </button>
          </form>
        </div>

        <div className="panel security-panel">
          <p className="eyebrow">SECURITY MONITOR</p>
          <h2>Fraud detection</h2>
          <div className="security-icon">✓</div>
          <h3>Real-time monitoring</h3>
          <p className="muted">
            BankGuard monitors repeated transfers to the same recipient.
          </p>
          <p className="security-rule">
            More than 3 successful transfers within 3 minutes triggers a
            suspicious activity flag.
          </p>
        </div>
      </section>

      <section className="panel history">
        <div className="history-heading">
          <div>
            <p className="eyebrow">ACCOUNT ACTIVITY</p>
            <h2>Recent transactions</h2>
          </div>
          <button className="refresh" onClick={loadTransactions}>Refresh</button>
        </div>

        {transactions.length === 0 ? (
          <p className="muted">No transactions yet.</p>
        ) : (
          transactions.map(tx => {
            const sent = tx.sender?._id === user.id;
            return (
              <div className="transaction" key={tx._id}>
                <div>
                  <strong>{sent ? "Transfer sent" : "Transfer received"}</strong>
                  <p className="muted">
                    {new Date(tx.createdAt).toLocaleString()}
                  </p>
                  {tx.flagged && (
                    <span className="flag">⚠ Suspicious activity flagged</span>
                  )}
                </div>
                <strong className={sent ? "debit" : "credit"}>
                  {sent ? "−" : "+"}₹{Number(tx.amount).toLocaleString("en-IN")}
                </strong>
              </div>
            );
          })
        )}
      </section>
      <footer>BankGuard · Secure simulated banking environment</footer>
    </main>
  );
}

export default App;
